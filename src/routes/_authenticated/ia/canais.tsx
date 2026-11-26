import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Pencil, Plus, RotateCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Etiqueta,
  PaginaGateway,
  RotuloCampo,
  SegredoUmaVez,
  Vazio,
  dataHora,
  type ContextoGateway,
} from "@/components/luxtia/Gateway";
import { Cartao, EstadoVazio } from "@/components/luxtia/Superficie";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { peloMenos } from "@/lib/acesso/papeis";
import {
  avisoTrocaAgenteCanal,
  dadosPatchCanal,
  textoRespondeCanal,
} from "@/lib/canal-editar";
import {
  confirmacaoExcluirCanalConfere,
  DICA_CANAL_ATIVO,
  excluirCanalDesabilitado,
  podeExibirExcluirCanal,
  TEXTO_CONFIRMACAO_EXCLUIR_CANAL,
  toastExcluirCanal,
} from "@/lib/canal-excluir";
import { listarAgentes } from "@/lib/gateway-agentes.functions";
import {
  alterarCanal,
  excluirCanal,
  listarCanais,
  refazerWebhookCanal,
  rotacionarSegredoCanal,
  textoWebhookUazapi,
} from "@/lib/gateway-canais.functions";
import { conferirCanalMeta } from "@/lib/gateway-meta.functions";
import {
  avisoSituacaoMeta,
  formatarNumeroMeta,
  rotuloQualidadeMeta,
  textoConectadoMeta,
  type ConferenciaMetaCanal,
} from "@/lib/meta";
import { NovoCanal } from "@/components/luxtia/NovoCanal";
import type { CanalGateway, WebhookUazapi } from "@/lib/gateway/tipos";
import { CAMPO_CANAL, PUBLICO_CANAL, TIPO_CANAL } from "@/lib/gateway/vocabulario";

export const Route = createFileRoute("/_authenticated/ia/canais")({
  head: () => ({ meta: [{ title: "Canais | Luxbrain" }] }),
  component: () => (
    <PaginaGateway
      titulo="Canais"
      descricao="Por onde as mensagens chegam aos agentes. A URL do webhook leva um segredo e aparece uma única vez."
      telaVisao="canais"
      papeis={["plataforma", "gestor"]}
    >
      {(ctx) => <Canais key={ctx.empresa ?? "empresa"} ctx={ctx} />}
    </PaginaGateway>
  ),
});

function Canais({ ctx }: { ctx: ContextoGateway }) {
  const queryClient = useQueryClient();
  const listar = useServerFn(listarCanais);
  const listarAg = useServerFn(listarAgentes);
  const alterar = useServerFn(alterarCanal);
  const rotacionar = useServerFn(rotacionarSegredoCanal);
  const apagar = useServerFn(excluirCanal);
  const plataforma = podeExibirExcluirCanal(ctx.papel);
  const podeCriar = peloMenos(ctx.papel, "gestor");
  const [criando, setCriando] = useState(false);
  const [editando, setEditando] = useState<CanalGateway | null>(null);
  const [excluindo, setExcluindo] = useState<CanalGateway | null>(null);
  const [nomeConfirmacao, setNomeConfirmacao] = useState("");
  // URL com segredo: só em memória, até o usuário fechar o aviso (não vale para meta).
  const [segredo, setSegredo] = useState<{
    titulo: string;
    url: string;
    uazapi?: WebhookUazapi;
  } | null>(null);
  const [uazapiPorCanal, setUazapiPorCanal] = useState<Record<string, WebhookUazapi>>({});
  const [metaPorCanal, setMetaPorCanal] = useState<Record<string, ConferenciaMetaCanal>>({});
  const conferirMetaFn = useServerFn(conferirCanalMeta);

  const canais = useQuery({
    queryKey: ["gateway", "canais", ctx.empresa],
    queryFn: () => listar({ data: { empresa: ctx.empresa } }),
  });
  const agentes = useQuery({
    queryKey: ["gateway", "agentes", ctx.empresa],
    queryFn: () => listarAg({ data: { empresa: ctx.empresa } }),
  });
  const nomeAgente = (id: string | null) =>
    agentes.data?.itens.find((a) => a.id === id)?.nome ?? id ?? "—";

  const recarregar = () =>
    queryClient.invalidateQueries({ queryKey: ["gateway", "canais", ctx.empresa] });

  const ativar = useMutation({
    mutationFn: (c: CanalGateway) =>
      alterar({ data: { empresa: ctx.empresa, canal: c.id, dados: { ativo: !c.ativo } } }),
    onSuccess: (c) => {
      toast.success(c.ativo ? "Canal ativado." : "Canal desativado.");
      void recarregar();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const editar = useMutation({
    mutationFn: (args: { canal: string; dados: { nome?: string; agente_id?: string } }) =>
      alterar({ data: { empresa: ctx.empresa, canal: args.canal, dados: args.dados } }),
    onSuccess: () => {
      toast.success("Canal atualizado.");
      setEditando(null);
      void recarregar();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rotacao = useMutation({
    mutationFn: (c: CanalGateway) => rotacionar({ data: { empresa: ctx.empresa, canal: c.id } }),
    onSuccess: (r) => {
      setSegredo({
        titulo: "Nova URL do webhook",
        url: r.webhook_url,
        ...(r.webhook_uazapi ? { uazapi: r.webhook_uazapi } : {}),
      });
      if (r.webhook_uazapi) setUazapiPorCanal((m) => ({ ...m, [r.id]: r.webhook_uazapi! }));
      void recarregar();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const refazerWebhook = useServerFn(refazerWebhookCanal);
  const webhook = useMutation({
    mutationFn: (c: CanalGateway) =>
      refazerWebhook({ data: { empresa: ctx.empresa, canal: c.id } }),
    onSuccess: (r) => {
      setUazapiPorCanal((m) => ({ ...m, [r.id]: r.webhook_uazapi }));
      toast.success(
        r.webhook_uazapi.registrado
          ? "Webhook cadastrado na uazapi."
          : (textoWebhookUazapi(r.webhook_uazapi) ?? "Não foi possível cadastrar o webhook."),
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const exclusao = useMutation({
    mutationFn: (c: CanalGateway) =>
      apagar({
        data: { empresa: ctx.empresa, canal: c.id, confirmacao: nomeConfirmacao.trim() },
      }),
    onSuccess: (r) => {
      if ("ok" in r && r.ok === false) {
        toast.error(r.mensagem);
        if (r.motivo === "nao_encontrado") {
          setExcluindo(null);
          setNomeConfirmacao("");
          void recarregar();
        }
        return;
      }
      toast.success(toastExcluirCanal(r));
      setExcluindo(null);
      setNomeConfirmacao("");
      void recarregar();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const conferirMeta = useMutation({
    mutationFn: async (c: CanalGateway) => {
      const r = await conferirMetaFn({ data: { empresa: ctx.empresa, canal: c.id } });
      if (r && "ok" in r && r.ok === false) throw new Error(r.mensagem);
      return r as ConferenciaMetaCanal;
    },
    onSuccess: (r) => {
      setMetaPorCanal((m) => ({ ...m, [r.canal_id]: r }));
      if (r.situacao === "conectado") {
        toast.success(
          textoConectadoMeta({
            numero: r.numero ?? null,
            nome_verificado: r.nome_verificado ?? null,
            qualidade: r.qualidade ?? null,
          }) ?? "Conectado.",
        );
      } else if (!r.app_configurado) {
        toast.error("A plataforma ainda não configurou o app da Meta.");
      } else {
        toast.error(avisoSituacaoMeta(r.situacao) ?? "Não conectado.");
      }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const itens = canais.data?.itens ?? [];

  return (
    <>
      {podeCriar ? (
        <div className="mt-6 flex justify-end">
          <Button onClick={() => setCriando(true)}>
            <Plus className="size-4" aria-hidden /> Novo canal
          </Button>
        </div>
      ) : null}

      <Cartao className="mt-4">
        {canais.isLoading ? (
          <p className="px-5 py-8 text-ink-500">Carregando…</p>
        ) : canais.error ? (
          <EstadoVazio titulo="Não foi possível carregar" texto={(canais.error as Error).message} />
        ) : itens.length === 0 ? (
          <Vazio
            titulo="Nenhum canal ainda"
            texto={
              podeCriar
                ? "Crie um canal WhatsApp oficial (Meta), Uazapi ou API para testes."
                : "Peça à administração para conectar o WhatsApp ou um canal de testes."
            }
            {...(podeCriar
              ? {
                  acao: (
                    <Button onClick={() => setCriando(true)}>
                      <Plus className="size-4" aria-hidden /> Criar canal
                    </Button>
                  ),
                }
              : {})}
          />
        ) : (
          <ul>
            {itens.map((c) => {
              const metaInfo = metaPorCanal[c.id];
              const avisoMeta = metaInfo ? avisoSituacaoMeta(metaInfo.situacao) : null;
              return (
              <li
                key={c.id}
                className="flex flex-col gap-4 border-b border-base-200 px-5 py-4 last:border-0 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink-900">{c.nome}</p>
                    <Etiqueta tom="roxo">{TIPO_CANAL[c.tipo] ?? c.tipo}</Etiqueta>
                    <Etiqueta tom={c.ativo ? "sucesso" : "neutro"}>
                      {c.ativo ? "Ativo" : "Inativo"}
                    </Etiqueta>
                    {c.publico === "interno" ? (
                      <Etiqueta>{PUBLICO_CANAL["interno"]}</Etiqueta>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-ink-500">
                    {textoRespondeCanal(nomeAgente(c.agente_id))} ·{" "}
                    <span className="font-mono">{c.id}</span>
                    {c.ultimo_evento_em ? ` · última mensagem ${dataHora(c.ultimo_evento_em)}` : ""}
                  </p>
                  {c.tipo === "meta" ? (
                    <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-ink-500">
                      <span>
                        Credenciais{" "}
                        {c.credenciais_configurado ? (
                          <span className="text-success">
                            configuradas <CheckCircle2 className="inline size-3.5" aria-label="✓" />
                          </span>
                        ) : (
                          "não configuradas"
                        )}
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-ink-500">
                      <span>
                        Segredo do webhook{" "}
                        {c.webhook_secret_configurado ? (
                          <span className="text-success">
                            configurado <CheckCircle2 className="inline size-3.5" aria-label="✓" />
                          </span>
                        ) : (
                          "ausente"
                        )}
                      </span>
                      {c.tipo !== "api" ? (
                        <span>
                          Credenciais{" "}
                          {c.credenciais_configurado ? (
                            <span className="text-success">
                              configuradas{" "}
                              <CheckCircle2 className="inline size-3.5" aria-label="✓" />
                            </span>
                          ) : (
                            "não configuradas"
                          )}
                        </span>
                      ) : null}
                    </p>
                  )}
                  {c.tipo === "uazapi"
                    ? (() => {
                        const w = uazapiPorCanal[c.id] ?? c.webhook_uazapi;
                        const texto = textoWebhookUazapi(w);
                        return texto ? (
                          <p
                            className={`mt-1 text-xs ${w?.registrado ? "text-success" : "text-ink-500"}`}
                          >
                            {texto}
                          </p>
                        ) : null;
                      })()
                    : null}
                  {c.tipo === "meta" && metaInfo ? (
                    <div className="mt-1 space-y-0.5 text-xs">
                      {metaInfo.situacao === "conectado" ? (
                        <p className="text-success">
                          {textoConectadoMeta({
                            numero: metaInfo.numero ?? null,
                            nome_verificado: metaInfo.nome_verificado ?? null,
                            qualidade: metaInfo.qualidade ?? null,
                          })}
                        </p>
                      ) : (
                        <p className="text-destructive" role="alert">
                          {!metaInfo.app_configurado
                            ? "A plataforma ainda não configurou o app da Meta"
                            : avisoMeta}
                        </p>
                      )}
                      {metaInfo.situacao === "conectado" && metaInfo.numero ? (
                        <p className="text-ink-500">
                          {formatarNumeroMeta(metaInfo.numero)}
                          {metaInfo.nome_verificado
                            ? ` · ${metaInfo.nome_verificado}`
                            : ""}
                          {rotuloQualidadeMeta(metaInfo.qualidade)
                            ? ` · ${rotuloQualidadeMeta(metaInfo.qualidade)}`
                            : ""}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {podeCriar ? (
                    <label className="flex items-center gap-2 text-sm text-ink-700">
                      <Switch
                        checked={c.ativo}
                        disabled={ativar.isPending}
                        onCheckedChange={() => ativar.mutate(c)}
                        aria-label={c.ativo ? "Desativar canal" : "Ativar canal"}
                      />
                      {c.ativo ? "Ativo" : "Inativo"}
                    </label>
                  ) : null}
                  {podeCriar ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditando(c)}
                      aria-label={`Editar canal ${c.nome}`}
                    >
                      <Pencil className="size-4" aria-hidden /> Editar
                    </Button>
                  ) : null}
                  {c.tipo === "meta" && podeCriar ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={conferirMeta.isPending}
                      onClick={() => conferirMeta.mutate(c)}
                    >
                      Conferir agora
                    </Button>
                  ) : null}
                  {plataforma && c.tipo === "uazapi" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={webhook.isPending}
                      onClick={() => webhook.mutate(c)}
                    >
                      Refazer webhook
                    </Button>
                  ) : null}
                  {plataforma && c.tipo !== "meta" ? (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" disabled={rotacao.isPending}>
                          <RotateCw className="size-4" aria-hidden /> Rotacionar segredo
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Rotacionar o segredo de {c.nome}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            A URL atual para de funcionar assim que a nova for gerada: chamadas com
                            o segredo antigo recebem 401. Atualize a URL no provedor logo em
                            seguida.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => rotacao.mutate(c)}>
                            Gerar nova URL
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : null}
                  {plataforma ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      disabled={excluirCanalDesabilitado(c.ativo) || exclusao.isPending}
                      title={excluirCanalDesabilitado(c.ativo) ? DICA_CANAL_ATIVO : undefined}
                      aria-label={
                        excluirCanalDesabilitado(c.ativo)
                          ? `${DICA_CANAL_ATIVO}: ${c.nome}`
                          : `Excluir canal ${c.nome}`
                      }
                      onClick={() => {
                        setNomeConfirmacao("");
                        setExcluindo(c);
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden /> Excluir canal
                    </Button>
                  ) : null}
                </div>
              </li>
              );
            })}
          </ul>
        )}
      </Cartao>

      {podeCriar && editando ? (
        <EditarCanal
          canal={editando}
          agentes={agentes.data?.itens ?? []}
          salvando={editar.isPending}
          onFechar={() => setEditando(null)}
          onSalvar={(dados) => editar.mutate({ canal: editando.id, dados })}
        />
      ) : null}

      {podeCriar ? (
        <NovoCanal
          ctx={ctx}
          aberto={criando}
          agentes={agentes.data?.itens ?? []}
          soMeta={!plataforma}
          onFechar={() => setCriando(false)}
          onCriado={(canal) => {
            if (canal.tipo !== "meta" && canal.webhook_url) {
              setSegredo({
                titulo: "URL do webhook do novo canal",
                url: canal.webhook_url,
                ...(canal.webhook_uazapi ? { uazapi: canal.webhook_uazapi } : {}),
              });
            }
            if (canal.meta) {
              setMetaPorCanal((m) => ({
                ...m,
                [canal.id]: {
                  canal_id: canal.id,
                  phone_number_id: null,
                  situacao: "conectado",
                  numero: canal.meta?.numero ?? null,
                  nome_verificado: canal.meta?.nome_verificado ?? null,
                  qualidade: canal.meta?.qualidade ?? null,
                  app_configurado: true,
                },
              }));
            }
            void recarregar();
          }}
        />
      ) : null}

      <SegredoUmaVez
        titulo={segredo?.titulo ?? ""}
        descricao={
          textoWebhookUazapi(segredo?.uazapi) ??
          "Cadastre esta URL no provedor do canal. Ela contém o segredo que autentica as mensagens recebidas."
        }
        valor={segredo?.url ?? null}
        onFechar={() => setSegredo(null)}
      />

      <AlertDialog
        open={Boolean(excluindo)}
        onOpenChange={(a) => {
          if (exclusao.isPending) return;
          if (!a) {
            setExcluindo(null);
            setNomeConfirmacao("");
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir o canal {excluindo?.nome}?</AlertDialogTitle>
            <AlertDialogDescription>{TEXTO_CONFIRMACAO_EXCLUIR_CANAL}</AlertDialogDescription>
          </AlertDialogHeader>
          <label className="block text-sm text-ink-900">
            Digite o nome do canal para confirmar
            <Input
              className="mt-1"
              autoComplete="off"
              aria-label="Digite o nome do canal para confirmar"
              value={nomeConfirmacao}
              onChange={(e) => setNomeConfirmacao(e.target.value)}
            />
          </label>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={exclusao.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={
                exclusao.isPending ||
                !excluindo ||
                !confirmacaoExcluirCanalConfere(nomeConfirmacao, excluindo.nome)
              }
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                if (excluindo) exclusao.mutate(excluindo);
              }}
            >
              {exclusao.isPending ? "Excluindo…" : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** CANAL-EDITAR: nome + agente; sem tipo nem credenciais. */
function EditarCanal({
  canal,
  agentes,
  salvando,
  onFechar,
  onSalvar,
}: {
  canal: CanalGateway;
  agentes: { id: string; nome: string }[];
  salvando: boolean;
  onFechar: () => void;
  onSalvar: (dados: { nome?: string; agente_id?: string }) => void;
}) {
  const [nome, setNome] = useState(canal.nome);
  const [agenteId, setAgenteId] = useState(canal.agente_id ?? "");

  useEffect(() => {
    setNome(canal.nome);
    setAgenteId(canal.agente_id ?? "");
  }, [canal.id, canal.nome, canal.agente_id]);

  const nomeNovoAgente = agentes.find((a) => a.id === agenteId)?.nome ?? "";
  const aviso =
    agenteId && agenteId !== (canal.agente_id ?? "")
      ? avisoTrocaAgenteCanal(canal.ativo, nomeNovoAgente)
      : null;

  return (
    <Dialog
      open
      onOpenChange={(a) => {
        if (!a && !salvando) onFechar();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar canal</DialogTitle>
          <DialogDescription>
            Altere o nome ou o agente que responde. O tipo do canal não muda.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            const n = nome.trim();
            if (n.length < 1 || n.length > 200) {
              toast.error("Informe um nome de 1 a 200 caracteres.");
              return;
            }
            if (!agenteId) {
              toast.error("Escolha o agente que responde.");
              return;
            }
            const dados = dadosPatchCanal({
              nomeAtual: canal.nome,
              agenteAtual: canal.agente_id,
              nome: n,
              agente_id: agenteId,
            });
            if (!dados) {
              onFechar();
              return;
            }
            onSalvar(dados);
          }}
        >
          <div className="space-y-2">
            <RotuloCampo htmlFor="ed-cn-nome" campo={CAMPO_CANAL.nome} />
            <Input
              id="ed-cn-nome"
              value={nome}
              required
              minLength={1}
              maxLength={200}
              disabled={salvando}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <RotuloCampo htmlFor="ed-cn-agente" campo={CAMPO_CANAL.agente} />
            <Select value={agenteId} onValueChange={setAgenteId} disabled={salvando}>
              <SelectTrigger id="ed-cn-agente">
                <SelectValue placeholder="Escolha o agente" />
              </SelectTrigger>
              <SelectContent>
                {agentes.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {aviso ? (
            <p className="text-sm text-ink-700" role="status">
              {aviso}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={salvando} onClick={onFechar}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando}>
              {salvando ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
