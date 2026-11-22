/**
 * ROT1: cartão Menu fixo na aba Comportamento.
 * ATD-CAB: interruptor "Mostrar a unidade no começo das mensagens do atendente".
 */
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Ajuda, type ContextoGateway } from "@/components/luxtia/Gateway";
import { Cartao } from "@/components/luxtia/Superficie";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { peloMenos } from "@/lib/acesso/papeis";
import { gestao } from "@/lib/gateway-gestao.functions";
import { lerRoteiro, removerRoteiro, salvarRoteiro } from "@/lib/gateway-roteiro.functions";
import type { Unidade } from "@/lib/gateway/gestao";
import {
  ID_MENU,
  type AcaoOpcaoRoteiro,
  type OpcaoRoteiro,
  type Roteiro,
  type TextoLivreRoteiro,
  ROTULO_ACAO,
  ROTULO_TEXTO_LIVRE,
  roteiroInicial,
} from "@/lib/gateway/roteiro";

export function MenuFixo({ ctx, agenteId }: { ctx: ContextoGateway; agenteId: string }) {
  const queryClient = useQueryClient();
  const podeVer = peloMenos(ctx.papel, "supervisor");
  const podeEditar = peloMenos(ctx.papel, "gestor");
  const ler = useServerFn(lerRoteiro);
  const salvar = useServerFn(salvarRoteiro);
  const remover = useServerFn(removerRoteiro);
  const gestaoFn = useServerFn(gestao);

  const chave = ["gateway", "roteiro", ctx.empresa, agenteId];
  const consulta = useQuery({
    queryKey: chave,
    queryFn: () => ler({ data: { empresa: ctx.empresa, agente: agenteId } }),
    enabled: podeVer && Boolean(ctx.empresa),
  });

  const unidades = useQuery({
    queryKey: ["gateway", "unidades-roteiro", ctx.empresa],
    queryFn: async () => {
      const r = await gestaoFn({ data: { empresa: ctx.empresa, acao: "listar" } });
      if (!r || typeof r !== "object" || !("ok" in r) || !r.ok) return [] as Unidade[];
      const dados = r.dados as { itens?: Unidade[] };
      return Array.isArray(dados.itens) ? dados.itens : [];
    },
    enabled: podeVer && Boolean(ctx.empresa),
  });

  const [rascunho, setRascunho] = useState<Roteiro | null>(null);
  const [menuAberto, setMenuAberto] = useState<string>("principal");

  useEffect(() => {
    if (consulta.data === undefined) return;
    const r = consulta.data.roteiro;
    setRascunho(r ? structuredClone(r) : null);
    if (r) setMenuAberto(r.inicio in r.menus ? r.inicio : Object.keys(r.menus)[0] ?? "principal");
  }, [consulta.data]);

  const sujo = useMemo(() => {
    if (!consulta.data) return false;
    return JSON.stringify(rascunho) !== JSON.stringify(consulta.data.roteiro);
  }, [consulta.data, rascunho]);

  const gravar = useMutation({
    mutationFn: (roteiro: Roteiro) =>
      salvar({
        data: {
          empresa: ctx.empresa,
          agente: agenteId,
          roteiro: roteiro as unknown as Record<string, unknown>,
        },
      }),
    onSuccess: async () => {
      toast.success("Menu fixo salvo.");
      await queryClient.invalidateQueries({ queryKey: chave });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const apagar = useMutation({
    mutationFn: () => remover({ data: { empresa: ctx.empresa, agente: agenteId } }),
    onSuccess: async () => {
      toast.success("Menu fixo removido.");
      setRascunho(null);
      await queryClient.invalidateQueries({ queryKey: chave });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!podeVer) return null;

  const listaUnidades = (unidades.data ?? []).filter((u) => u.codigo);

  return (
    <Cartao className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium text-ink-900">Menu fixo</h2>
          <Ajuda>
            O gateway responde os menus com o texto exato. A IA só entra no texto livre, se você
            configurar assim. Contrato: ROT1 / ATD-CAB.
          </Ajuda>
        </div>
        {rascunho && podeEditar ? (
          <div className="flex flex-wrap gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="outline" size="sm" disabled={apagar.isPending}>
                  Remover
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remover o menu fixo?</AlertDialogTitle>
                  <AlertDialogDescription>
                    As conversas voltam a ser respondidas só pela IA. O cabeçalho da unidade nas
                    mensagens do atendente também deixa de valer.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => apagar.mutate()}>Remover</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              type="button"
              size="sm"
              disabled={!sujo || gravar.isPending}
              onClick={() => rascunho && gravar.mutate(rascunho)}
            >
              {gravar.isPending ? "Salvando…" : "Salvar menu fixo"}
            </Button>
          </div>
        ) : null}
      </div>

      {consulta.isLoading ? (
        <p className="mt-4 text-sm text-ink-500">Carregando…</p>
      ) : consulta.isError ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {(consulta.error as Error).message}
        </p>
      ) : !rascunho ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-ink-700">
            Nenhum menu fixo neste agente. Sem ele, tudo segue para a IA.
          </p>
          {podeEditar ? (
            <Button
              type="button"
              onClick={() => {
                const r = roteiroInicial();
                setRascunho(r);
                setMenuAberto(r.inicio);
              }}
            >
              Criar menu fixo
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-base-200 bg-base-50 px-4 py-3">
            <div>
              <Label htmlFor="roteiro-ativo">Menu fixo ligado</Label>
              <Ajuda>Desligado: as mensagens vão para a IA, como sem roteiro.</Ajuda>
            </div>
            <Switch
              id="roteiro-ativo"
              checked={rascunho.ativo}
              disabled={!podeEditar}
              onCheckedChange={(v) => setRascunho({ ...rascunho, ativo: v })}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-base-200 bg-base-50 px-4 py-3">
            <div>
              <Label htmlFor="roteiro-cabecalho">
                Mostrar a unidade no começo das mensagens do atendente
              </Label>
              <Ajuda>
                Ex.: *Delivery Consolação:* antes do texto. Só vale com o menu fixo ligado e quando
                o cliente já escolheu uma unidade.
              </Ajuda>
            </div>
            <Switch
              id="roteiro-cabecalho"
              checked={rascunho.cabecalho_atendente}
              disabled={!podeEditar}
              onCheckedChange={(v) => setRascunho({ ...rascunho, cabecalho_atendente: v })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="roteiro-inicio">Menu inicial</Label>
              <Select
                value={rascunho.inicio}
                disabled={!podeEditar}
                onValueChange={(v) => setRascunho({ ...rascunho, inicio: v })}
              >
                <SelectTrigger id="roteiro-inicio">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(rascunho.menus).map((id) => (
                    <SelectItem key={id} value={id}>
                      {id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="roteiro-livre">Texto fora do menu</Label>
              <Select
                value={rascunho.texto_livre}
                disabled={!podeEditar}
                onValueChange={(v) =>
                  setRascunho({ ...rascunho, texto_livre: v as TextoLivreRoteiro })
                }
              >
                <SelectTrigger id="roteiro-livre">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(ROTULO_TEXTO_LIVRE) as TextoLivreRoteiro[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {ROTULO_TEXTO_LIVRE[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Label className="mr-1">Menus</Label>
              {Object.keys(rascunho.menus).map((id) => (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  variant={menuAberto === id ? "default" : "outline"}
                  onClick={() => setMenuAberto(id)}
                >
                  {id}
                </Button>
              ))}
              {podeEditar ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    const base = "menu";
                    let n = 2;
                    let id = base;
                    while (rascunho.menus[id]) {
                      id = `${base}_${n}`;
                      n += 1;
                    }
                    setRascunho({
                      ...rascunho,
                      menus: {
                        ...rascunho.menus,
                        [id]: {
                          texto: "",
                          opcoes: [{ rotulo: "Opção 1", acao: "menu", vai: rascunho.inicio }],
                        },
                      },
                    });
                    setMenuAberto(id);
                  }}
                >
                  <Plus className="size-3.5" aria-hidden />
                  Menu
                </Button>
              ) : null}
            </div>

            {menuAberto && rascunho.menus[menuAberto] ? (
              <EditorMenu
                id={menuAberto}
                menu={rascunho.menus[menuAberto]}
                idsMenus={Object.keys(rascunho.menus)}
                unidades={listaUnidades}
                podeEditar={podeEditar}
                podeApagar={Object.keys(rascunho.menus).length > 1 && menuAberto !== rascunho.inicio}
                onChange={(menu) =>
                  setRascunho({
                    ...rascunho,
                    menus: { ...rascunho.menus, [menuAberto]: menu },
                  })
                }
                onRename={(novoId) => {
                  if (!ID_MENU.test(novoId) || rascunho.menus[novoId]) {
                    toast.error("Id inválido ou já usado (a-z, 0-9, _, até 40).");
                    return;
                  }
                  const menus = { ...rascunho.menus };
                  menus[novoId] = menus[menuAberto]!;
                  delete menus[menuAberto];
                  for (const m of Object.values(menus)) {
                    for (const o of m.opcoes) {
                      if (o.vai === menuAberto) o.vai = novoId;
                    }
                  }
                  setRascunho({
                    ...rascunho,
                    menus,
                    inicio: rascunho.inicio === menuAberto ? novoId : rascunho.inicio,
                  });
                  setMenuAberto(novoId);
                }}
                onRemove={() => {
                  const menus = { ...rascunho.menus };
                  delete menus[menuAberto];
                  for (const m of Object.values(menus)) {
                    for (const o of m.opcoes) {
                      if (o.vai === menuAberto) o.vai = rascunho.inicio;
                    }
                  }
                  const prox = Object.keys(menus)[0] ?? rascunho.inicio;
                  setRascunho({ ...rascunho, menus, inicio: prox });
                  setMenuAberto(prox);
                }}
              />
            ) : null}
          </div>
        </div>
      )}
    </Cartao>
  );
}

function EditorMenu({
  id,
  menu,
  idsMenus,
  unidades,
  podeEditar,
  podeApagar,
  onChange,
  onRename,
  onRemove,
}: {
  id: string;
  menu: { texto: string; opcoes: OpcaoRoteiro[] };
  idsMenus: string[];
  unidades: Unidade[];
  podeEditar: boolean;
  podeApagar: boolean;
  onChange: (m: { texto: string; opcoes: OpcaoRoteiro[] }) => void;
  onRename: (id: string) => void;
  onRemove: () => void;
}) {
  const [idEdit, setIdEdit] = useState(id);
  useEffect(() => setIdEdit(id), [id]);

  return (
    <div className="space-y-3 rounded-lg border border-base-200 bg-card p-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-[8rem] flex-1 space-y-1.5">
          <Label htmlFor={`menu-id-${id}`}>Identificador</Label>
          <Input
            id={`menu-id-${id}`}
            value={idEdit}
            disabled={!podeEditar}
            maxLength={40}
            onChange={(e) => setIdEdit(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
            onBlur={() => {
              if (idEdit && idEdit !== id) onRename(idEdit);
              else setIdEdit(id);
            }}
          />
        </div>
        {podeEditar && podeApagar ? (
          <Button type="button" variant="ghost" size="icon" aria-label="Apagar menu" onClick={onRemove}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`menu-texto-${id}`}>Texto do menu</Label>
        <Textarea
          id={`menu-texto-${id}`}
          value={menu.texto}
          disabled={!podeEditar}
          rows={3}
          maxLength={1000}
          onChange={(e) => onChange({ ...menu, texto: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Opções</Label>
          {podeEditar && menu.opcoes.length < 9 ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() =>
                onChange({
                  ...menu,
                  opcoes: [
                    ...menu.opcoes,
                    {
                      rotulo: `Opção ${menu.opcoes.length + 1}`,
                      acao: "menu",
                      vai: idsMenus[0] ?? id,
                    },
                  ],
                })
              }
            >
              <Plus className="size-3.5" aria-hidden />
              Opção
            </Button>
          ) : null}
        </div>
        {menu.opcoes.map((o, i) => (
          <div key={i} className="space-y-2 rounded-md border border-base-200 bg-base-50 p-2.5">
            <div className="flex flex-wrap gap-2">
              <Input
                className="min-w-[10rem] flex-1"
                value={o.rotulo}
                disabled={!podeEditar}
                maxLength={60}
                aria-label={`Rótulo da opção ${i + 1}`}
                onChange={(e) => {
                  const opcoes = [...menu.opcoes];
                  opcoes[i] = { ...o, rotulo: e.target.value };
                  onChange({ ...menu, opcoes });
                }}
              />
              {podeEditar && menu.opcoes.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Apagar opção ${i + 1}`}
                  onClick={() =>
                    onChange({ ...menu, opcoes: menu.opcoes.filter((_, j) => j !== i) })
                  }
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              ) : null}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Select
                value={o.acao}
                disabled={!podeEditar}
                onValueChange={(v) => {
                  const acao = v as AcaoOpcaoRoteiro;
                  const opcoes = [...menu.opcoes];
                  opcoes[i] = {
                    ...o,
                    acao,
                    vai: acao === "menu" ? o.vai || idsMenus[0] || id : o.vai,
                    texto: acao === "menu" ? o.texto : o.texto || "…",
                  };
                  onChange({ ...menu, opcoes });
                }}
              >
                <SelectTrigger aria-label={`Ação da opção ${i + 1}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(ROTULO_ACAO) as AcaoOpcaoRoteiro[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {ROTULO_ACAO[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={o.vai || idsMenus[0] || id}
                disabled={!podeEditar || (o.acao !== "menu" && o.acao !== "transferir")}
                onValueChange={(v) => {
                  const opcoes = [...menu.opcoes];
                  opcoes[i] = { ...o, vai: v };
                  onChange({ ...menu, opcoes });
                }}
              >
                <SelectTrigger aria-label={`Menu destino da opção ${i + 1}`}>
                  <SelectValue placeholder="Menu destino" />
                </SelectTrigger>
                <SelectContent>
                  {idsMenus.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {o.acao !== "menu" ? (
              <Textarea
                value={o.texto ?? ""}
                disabled={!podeEditar}
                rows={2}
                maxLength={1000}
                aria-label={`Texto da opção ${i + 1}`}
                placeholder="Texto enviado ao cliente"
                onChange={(e) => {
                  const opcoes = [...menu.opcoes];
                  opcoes[i] = { ...o, texto: e.target.value };
                  onChange({ ...menu, opcoes });
                }}
              />
            ) : (
              <Textarea
                value={o.texto ?? ""}
                disabled={!podeEditar}
                rows={2}
                maxLength={1000}
                aria-label={`Texto antes do próximo menu ${i + 1}`}
                placeholder="Texto opcional antes do próximo menu"
                onChange={(e) => {
                  const opcoes = [...menu.opcoes];
                  opcoes[i] = { ...o, texto: e.target.value || null };
                  onChange({ ...menu, opcoes });
                }}
              />
            )}
            <Select
              value={o.unidade || "__nenhuma__"}
              disabled={!podeEditar}
              onValueChange={(v) => {
                const opcoes = [...menu.opcoes];
                opcoes[i] = { ...o, unidade: v === "__nenhuma__" ? null : v };
                onChange({ ...menu, opcoes });
              }}
            >
              <SelectTrigger aria-label={`Unidade da opção ${i + 1}`}>
                <SelectValue placeholder="Unidade (opcional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__nenhuma__">Sem unidade</SelectItem>
                {unidades.map((u) => (
                  <SelectItem key={u.codigo!} value={u.codigo!}>
                    {u.nome} ({u.codigo})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
    </div>
  );
}
