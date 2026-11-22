/**
 * CONT2: tela de Contatos — busca, canal, ordem, abas, tabela/cartões, painel e ações.
 * BLOQ1: bloquear / desbloquear. LGPD: exportar / anonimizar (gestor+).
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Ban,
  Download,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Search,
  ShieldOff,
  UserX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { IconeCanal, SeloOrigemNome } from "@/components/luxtia/Conversas";
import { dataHora, type ContextoGateway } from "@/components/luxtia/Gateway";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { peloMenos, telefoneParaPapel } from "@/lib/acesso/papeis";
import {
  AVISO_BLOQUEAR_CLIENTE,
  LIMITE_MOTIVO_BLOQUEIO,
  podeBloquearCliente,
} from "@/lib/contato-bloquear";
import {
  alterarNomeContato,
  anonimizarContato,
  bloquearContato,
  desbloquearContato,
  exportarContato,
  listarContatos,
  listarContatosBloqueados,
} from "@/lib/gateway-contatos.functions";
import type { ContatoPainel } from "@/lib/gateway/conversas";
import { MOTIVO_NOME, validarNomeCadastro } from "@/lib/gateway/conversas";
import {
  CANAIS_FILTRO,
  type CanalFiltroContatos,
  corAvatarContato,
  ORDENS_CONTATOS,
  type OrdemContatos,
  resumoCabecalhoContatos,
  tempoRelativoContato,
} from "@/lib/gateway/contatos";

type Aba = "todos" | "bloqueados";
const LIMITE = 50;

export function Contatos({ ctx }: { ctx: ContextoGateway }) {
  const [aba, setAba] = useState<Aba>("todos");
  const [busca, setBusca] = useState("");
  const [buscaFinal, setBuscaFinal] = useState("");
  const [canal, setCanal] = useState<CanalFiltroContatos>("");
  const [ordem, setOrdem] = useState<OrdemContatos>("recentes");
  const [deslocamento, setDeslocamento] = useState(0);
  const [acumulados, setAcumulados] = useState<ContatoPainel[]>([]);
  const [selecionado, setSelecionado] = useState<ContatoPainel | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const cache = useQueryClient();
  const listar = useServerFn(listarContatos);
  const bloqueadosFn = useServerFn(listarContatosBloqueados);
  const podeBloquear = podeBloquearCliente(ctx.papel);
  const podeLgpd = peloMenos(ctx.papel, "gestor");

  useEffect(() => {
    const t = window.setTimeout(() => setBuscaFinal(busca.trim()), 300);
    return () => window.clearTimeout(t);
  }, [busca]);

  useEffect(() => {
    setDeslocamento(0);
    setAcumulados([]);
  }, [buscaFinal, canal, ordem, aba, ctx.empresa]);

  useEffect(() => {
    const id = window.setInterval(() => setAgora(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const pagina = useQuery({
    queryKey: ["contatos", ctx.empresa, buscaFinal, canal, ordem, deslocamento],
    queryFn: () =>
      listar({
        data: {
          empresa: ctx.empresa,
          busca: buscaFinal || undefined,
          ordem,
          canal: canal || undefined,
          limite: LIMITE,
          deslocamento,
        },
      }),
    enabled: aba === "todos" && Boolean(ctx.empresa),
  });

  useEffect(() => {
    if (aba !== "todos" || !pagina.data) return;
    setAcumulados((prev) =>
      deslocamento === 0 ? pagina.data.itens : [...prev, ...pagina.data.itens],
    );
  }, [pagina.data, deslocamento, aba]);

  const totais = useQuery({
    queryKey: ["contatos-totais", ctx.empresa],
    queryFn: () =>
      listar({ data: { empresa: ctx.empresa, limite: 1, deslocamento: 0, ordem: "recentes" } }),
    enabled: Boolean(ctx.empresa),
    staleTime: 30_000,
  });

  const bloqueados = useQuery({
    queryKey: ["contatos-bloqueados", ctx.empresa],
    queryFn: () => bloqueadosFn({ data: { empresa: ctx.empresa } }),
    enabled: aba === "bloqueados" && Boolean(ctx.empresa),
  });

  const itens = aba === "todos" ? acumulados : (bloqueados.data?.itens ?? []);
  const total = totais.data?.total ?? pagina.data?.total ?? itens.length;
  const nBloqueados = totais.data?.bloqueados ?? pagina.data?.bloqueados ?? 0;
  const proximo = aba === "todos" ? (pagina.data?.proximo ?? null) : null;
  const carregando =
    aba === "todos"
      ? pagina.isLoading || (deslocamento === 0 && pagina.isFetching)
      : bloqueados.isLoading;
  const carregandoMais = aba === "todos" && deslocamento > 0 && pagina.isFetching;
  const erro =
    aba === "todos"
      ? pagina.error instanceof Error
        ? pagina.error.message
        : null
      : bloqueados.error instanceof Error
        ? bloqueados.error.message
        : null;

  const invalidar = async () => {
    await cache.invalidateQueries({ queryKey: ["contatos", ctx.empresa] });
    await cache.invalidateQueries({ queryKey: ["contatos-totais", ctx.empresa] });
    await cache.invalidateQueries({ queryKey: ["contatos-bloqueados", ctx.empresa] });
  };

  const atualizarLocal = (c: ContatoPainel) => {
    setAcumulados((prev) => prev.map((x) => (x.id === c.id ? { ...x, ...c } : x)));
    setSelecionado((s) => (s?.id === c.id ? { ...s, ...c } : s));
  };

  const acoes = { ctx, podeBloquear, podeLgpd, onAtualizar: atualizarLocal, onInvalidar: invalidar };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="shrink-0 border-b border-base-200 bg-card px-4 py-3">
        <h2 className="font-display text-2xl text-purple-800">Contatos</h2>
        <p className="mt-0.5 text-sm text-ink-500">{resumoCabecalhoContatos(total, nBloqueados)}</p>
      </header>

      <div className="flex shrink-0 flex-col gap-2 border-b border-base-200 bg-card px-4 py-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-500"
            aria-hidden
          />
          <Input
            value={busca}
            maxLength={200}
            placeholder="Buscar nome ou telefone"
            aria-label="Buscar contatos"
            className="h-8 bg-base-50 pl-8"
            onChange={(e) => setBusca(e.target.value)}
          />
          {busca ? (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-500"
              aria-label="Limpar busca"
              onClick={() => setBusca("")}
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </div>

        {aba === "todos" ? (
          <>
            <Select
              value={canal || "todos"}
              onValueChange={(v) => setCanal(v === "todos" ? "" : (v as CanalFiltroContatos))}
            >
              <SelectTrigger className="h-8 w-auto min-w-[9rem]" aria-label="Filtrar por canal">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CANAIS_FILTRO.map((c) => (
                  <SelectItem key={c.valor || "todos"} value={c.valor || "todos"}>
                    {c.rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={ordem} onValueChange={(v) => setOrdem(v as OrdemContatos)}>
              <SelectTrigger className="h-8 w-auto min-w-[9rem]" aria-label="Ordenar">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ORDENS_CONTATOS.map((o) => (
                  <SelectItem key={o.valor} value={o.valor}>
                    {o.rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        ) : null}

        <div role="tablist" aria-label="Lista de contatos" className="flex gap-1 sm:ml-auto">
          {(
            [
              ["todos", "Todos"],
              ["bloqueados", `Bloqueados (${nBloqueados})`],
            ] as const
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              role="tab"
              aria-selected={aba === valor}
              className={`rounded px-2.5 py-1 text-sm transition-colors ${
                aba === valor
                  ? "bg-purple-100 font-semibold text-purple-800"
                  : "text-ink-500 hover:text-ink-900"
              }`}
              onClick={() => setAba(valor)}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {carregando ? (
          <Esqueleto />
        ) : erro ? (
          <p role="alert" className="p-6 text-sm text-destructive">
            {erro}
          </p>
        ) : itens.length === 0 ? (
          <Vazio
            aba={aba}
            busca={buscaFinal}
            limpar={() => {
              setBusca("");
              setBuscaFinal("");
            }}
          />
        ) : (
          <>
            <table className="hidden w-full min-w-[40rem] text-left text-sm lg:table">
              <thead className="sticky top-0 z-[1] border-b border-base-200 bg-base-50 text-xs text-ink-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Contato</th>
                  <th className="px-3 py-2 font-medium">Telefone</th>
                  <th className="px-3 py-2 font-medium">Canal</th>
                  <th className="px-3 py-2 font-medium tabular-nums">Conversas</th>
                  <th className="px-3 py-2 font-medium">Última</th>
                  <th className="px-3 py-2 font-medium">Situação</th>
                  <th className="w-10 px-2 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-base-200">
                {itens.map((c) => (
                  <LinhaDesktop
                    key={c.id}
                    c={c}
                    ctx={ctx}
                    agora={agora}
                    onAbrir={() => setSelecionado(c)}
                    acoes={acoes}
                  />
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-base-200 lg:hidden">
              {itens.map((c) => (
                <LinhaMobile
                  key={c.id}
                  c={c}
                  ctx={ctx}
                  agora={agora}
                  onAbrir={() => setSelecionado(c)}
                  acoes={acoes}
                />
              ))}
            </ul>
          </>
        )}

        {aba === "todos" && itens.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-base-200 px-4 py-3">
            <p className="text-xs text-ink-500">
              Mostrando {itens.length} de {pagina.data?.total ?? total}
            </p>
            {proximo != null ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={carregandoMais}
                onClick={() => setDeslocamento(proximo)}
              >
                {carregandoMais ? "Carregando…" : "Carregar mais"}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <PainelContato
        contato={selecionado}
        ctx={ctx}
        agora={agora}
        fechar={() => setSelecionado(null)}
        acoes={acoes}
      />
    </div>
  );
}

type AcoesProps = {
  ctx: ContextoGateway;
  podeBloquear: boolean;
  podeLgpd: boolean;
  onAtualizar: (c: ContatoPainel) => void;
  onInvalidar: () => Promise<void>;
};

function Vazio({ aba, busca, limpar }: { aba: Aba; busca: string; limpar: () => void }) {
  if (aba === "bloqueados") {
    return <p className="p-8 text-center text-sm text-ink-500">Nenhum cliente bloqueado.</p>;
  }
  if (busca) {
    return (
      <div className="space-y-3 p-8 text-center">
        <p className="text-sm text-ink-700">Nenhum contato com &apos;{busca}&apos;</p>
        <Button type="button" size="sm" variant="outline" onClick={limpar}>
          Limpar busca
        </Button>
      </div>
    );
  }
  return <p className="p-8 text-center text-sm text-ink-500">Nenhum contato encontrado.</p>;
}

function Esqueleto() {
  return (
    <div className="space-y-0 divide-y divide-base-200" aria-hidden>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <div className="size-9 animate-pulse rounded-full bg-base-200" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-3 w-40 animate-pulse rounded bg-base-200" />
            <div className="h-2.5 w-28 animate-pulse rounded bg-base-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Avatar({ id, nome }: { id: string; nome: string }) {
  const letras = nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span
      className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-medium ${corAvatarContato(id)}`}
    >
      {letras || "·"}
    </span>
  );
}

function SeloBloqueado() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded border border-destructive/30 bg-destructive/10 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-destructive">
      <Ban className="size-2.5" aria-hidden />
      Bloqueado
    </span>
  );
}

function LinhaDesktop({
  c,
  ctx,
  agora,
  onAbrir,
  acoes,
}: {
  c: ContatoPainel;
  ctx: ContextoGateway;
  agora: number;
  onAbrir: () => void;
  acoes: AcoesProps;
}) {
  const nome = c.nome_exibicao || "Sem nome";
  const fone = telefoneParaPapel(ctx.papel, c.telefone_formatado || c.telefone) || "—";
  return (
    <tr className="cursor-pointer hover:bg-purple-50/40" onClick={onAbrir}>
      <td className="px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar id={c.id} nome={nome} />
          <div className="min-w-0">
            <p className="truncate font-medium text-ink-900">{nome}</p>
            <div className="text-[10px] text-ink-500">
              <SeloOrigemNome origem={c.nome_origem} />
            </div>
          </div>
        </div>
      </td>
      <td className="px-3 py-2.5 tabular-nums text-ink-700">{fone}</td>
      <td className="px-3 py-2.5 text-ink-700">
        {c.canal_tipo ? <IconeCanal tipo={c.canal_tipo} /> : "—"}
      </td>
      <td className="px-3 py-2.5 tabular-nums text-ink-700">{c.conversas ?? 0}</td>
      <td className="px-3 py-2.5 text-ink-700">
        <span title={c.ultima_conversa_em ? dataHora(c.ultima_conversa_em) : undefined}>
          {tempoRelativoContato(c.ultima_conversa_em, agora)}
        </span>
      </td>
      <td className="px-3 py-2.5">{c.bloqueado ? <SeloBloqueado /> : null}</td>
      <td className="px-2 py-2.5" onClick={(e) => e.stopPropagation()}>
        <MenuAcoes contato={c} {...acoes} />
      </td>
    </tr>
  );
}

function LinhaMobile({
  c,
  ctx,
  agora,
  onAbrir,
  acoes,
}: {
  c: ContatoPainel;
  ctx: ContextoGateway;
  agora: number;
  onAbrir: () => void;
  acoes: AcoesProps;
}) {
  const nome = c.nome_exibicao || "Sem nome";
  const fone = telefoneParaPapel(ctx.papel, c.telefone_formatado || c.telefone) || "—";
  return (
    <li className="flex items-start gap-2.5 px-4 py-3">
      <button type="button" className="flex min-w-0 flex-1 items-start gap-2.5 text-left" onClick={onAbrir}>
        <Avatar id={c.id} nome={nome} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 font-medium text-ink-900">
            <span className="truncate">{nome}</span>
            {c.bloqueado ? <SeloBloqueado /> : null}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-500">
            <span className="tabular-nums">{fone}</span>
            {c.canal_tipo ? <IconeCanal tipo={c.canal_tipo} /> : null}
            <span className="tabular-nums">{c.conversas ?? 0} conv.</span>
            <span title={c.ultima_conversa_em ? dataHora(c.ultima_conversa_em) : undefined}>
              {tempoRelativoContato(c.ultima_conversa_em, agora)}
            </span>
          </p>
        </div>
      </button>
      <MenuAcoes contato={c} {...acoes} />
    </li>
  );
}

function MenuAcoes({
  contato,
  ctx,
  podeBloquear,
  podeLgpd,
  onAtualizar,
  onInvalidar,
}: { contato: ContatoPainel } & AcoesProps) {
  const [editar, setEditar] = useState(false);
  const [bloquearDlg, setBloquearDlg] = useState(false);
  const [anon, setAnon] = useState(false);
  const exportar = useServerFn(exportarContato);
  const desbloquear = useServerFn(desbloquearContato);

  const mutExport = useMutation({
    mutationFn: () => exportar({ data: { empresa: ctx.empresa, contato: contato.id } }),
    onSuccess: (dados) => {
      const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `contato-${contato.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exportação baixada.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const mutDesbloquear = useMutation({
    mutationFn: () => desbloquear({ data: { empresa: ctx.empresa, contato: contato.id } }),
    onSuccess: async (c) => {
      toast.success("Cliente desbloqueado.");
      onAtualizar(c);
      await onInvalidar();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            aria-label={`Ações de ${contato.nome_exibicao || "contato"}`}
          >
            <MoreHorizontal className="size-4" aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {contato.ultima_conversa_id ? (
            <DropdownMenuItem asChild>
              <Link to="/ia/conversas" search={{ conversa: contato.ultima_conversa_id }}>
                <MessageSquare className="size-4" aria-hidden />
                Abrir conversa
              </Link>
            </DropdownMenuItem>
          ) : null}
          {!contato.anonimizado_em ? (
            <DropdownMenuItem onSelect={() => setEditar(true)}>
              <Pencil className="size-4" aria-hidden />
              Editar nome
            </DropdownMenuItem>
          ) : null}
          {podeBloquear ? (
            contato.bloqueado ? (
              <DropdownMenuItem
                disabled={mutDesbloquear.isPending}
                onSelect={() => {
                  if (window.confirm("Desbloquear este cliente?")) mutDesbloquear.mutate();
                }}
              >
                <ShieldOff className="size-4" aria-hidden />
                Desbloquear
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onSelect={() => setBloquearDlg(true)}>
                <Ban className="size-4" aria-hidden />
                Bloquear
              </DropdownMenuItem>
            )
          ) : null}
          {podeLgpd ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={mutExport.isPending} onSelect={() => mutExport.mutate()}>
                <Download className="size-4" aria-hidden />
                Exportar dados
              </DropdownMenuItem>
              {!contato.anonimizado_em ? (
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => setAnon(true)}
                >
                  <UserX className="size-4" aria-hidden />
                  Anonimizar
                </DropdownMenuItem>
              ) : null}
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <DialogEditarNome
        aberto={editar}
        ctx={ctx}
        contato={contato}
        fechar={() => setEditar(false)}
        onSalvo={(c) => {
          onAtualizar(c);
          void onInvalidar();
        }}
      />
      <DialogBloquear
        aberto={bloquearDlg}
        ctx={ctx}
        contato={contato}
        fechar={() => setBloquearDlg(false)}
        onOk={(c) => {
          onAtualizar(c);
          void onInvalidar();
        }}
      />
      <DialogAnonimizar
        aberto={anon}
        ctx={ctx}
        contato={contato}
        fechar={() => setAnon(false)}
        onOk={() => void onInvalidar()}
      />
    </>
  );
}

function PainelContato({
  contato,
  ctx,
  agora,
  fechar,
  acoes,
}: {
  contato: ContatoPainel | null;
  ctx: ContextoGateway;
  agora: number;
  fechar: () => void;
  acoes: AcoesProps;
}) {
  if (!contato) return null;
  const nome = contato.nome_exibicao || "Sem nome";
  const fone = telefoneParaPapel(ctx.papel, contato.telefone_formatado || contato.telefone) || "—";
  const nomes = contato.nomes;
  return (
    <Sheet open={Boolean(contato)} onOpenChange={(a) => !a && fechar()}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b border-base-200 pb-3 text-left">
          <div className="flex items-start gap-3">
            <Avatar id={contato.id} nome={nome} />
            <div className="min-w-0">
              <SheetTitle className="truncate">{nome}</SheetTitle>
              <SheetDescription className="flex flex-wrap items-center gap-2">
                <SeloOrigemNome origem={contato.nome_origem} />
                {contato.bloqueado ? <SeloBloqueado /> : null}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>
        <div className="space-y-4 py-4 text-sm">
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            <dt className="text-ink-500">Telefone</dt>
            <dd className="tabular-nums text-ink-900">{fone}</dd>
            <dt className="text-ink-500">Cadastro</dt>
            <dd className="text-ink-900">{nomes?.cadastro || "—"}</dd>
            <dt className="text-ink-500">Informado</dt>
            <dd className="text-ink-900">{nomes?.informado || "—"}</dd>
            <dt className="text-ink-500">Perfil</dt>
            <dd className="text-ink-900">{nomes?.perfil || "—"}</dd>
            <dt className="text-ink-500">Conversas</dt>
            <dd className="tabular-nums text-ink-900">{contato.conversas ?? 0}</dd>
            <dt className="text-ink-500">Última</dt>
            <dd className="text-ink-900" title={contato.ultima_conversa_em ? dataHora(contato.ultima_conversa_em) : undefined}>
              {tempoRelativoContato(contato.ultima_conversa_em, agora)}
            </dd>
            {contato.canal_tipo ? (
              <>
                <dt className="text-ink-500">Canal</dt>
                <dd>
                  <IconeCanal tipo={contato.canal_tipo} />
                </dd>
              </>
            ) : null}
          </dl>
          {contato.bloqueado ? (
            <section className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-destructive">
                Bloqueio
              </h3>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                <dt className="text-ink-500">Desde</dt>
                <dd>{dataHora(contato.bloqueado_em)}</dd>
                <dt className="text-ink-500">Por</dt>
                <dd>{contato.bloqueado_por || "—"}</dd>
                {contato.bloqueio_motivo ? (
                  <>
                    <dt className="text-ink-500">Motivo</dt>
                    <dd>{contato.bloqueio_motivo}</dd>
                  </>
                ) : null}
                <dt className="text-ink-500">Barradas</dt>
                <dd className="tabular-nums">{contato.mensagens_bloqueadas ?? 0}</dd>
              </dl>
            </section>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {contato.ultima_conversa_id ? (
              <Button asChild size="sm">
                <Link to="/ia/conversas" search={{ conversa: contato.ultima_conversa_id }}>
                  Abrir conversa
                </Link>
              </Button>
            ) : null}
            <MenuAcoes contato={contato} {...acoes} />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DialogEditarNome({
  aberto,
  ctx,
  contato,
  fechar,
  onSalvo,
}: {
  aberto: boolean;
  ctx: ContextoGateway;
  contato: ContatoPainel;
  fechar: () => void;
  onSalvo: (c: ContatoPainel) => void;
}) {
  const fn = useServerFn(alterarNomeContato);
  const [nome, setNome] = useState(contato.nomes?.cadastro ?? "");
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    if (aberto) {
      setNome(contato.nomes?.cadastro ?? "");
      setErro(null);
    }
  }, [aberto, contato]);
  const mut = useMutation({
    mutationFn: (valor: string | null) =>
      fn({ data: { empresa: ctx.empresa, contato: contato.id, nome: valor } }),
    onSuccess: (c) => {
      toast.success("Nome atualizado.");
      onSalvo(c);
      fechar();
    },
    onError: (e: Error) => setErro(e.message),
  });
  return (
    <AlertDialog open={aberto} onOpenChange={(a) => !a && !mut.isPending && fechar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Editar nome de cadastro</AlertDialogTitle>
          <AlertDialogDescription>
            Vale acima do nome informado e do perfil. Deixe vazio para remover.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = validarNomeCadastro(nome);
            if (!v.ok) {
              setErro(MOTIVO_NOME[v.motivo] ?? "Nome inválido.");
              return;
            }
            setErro(null);
            mut.mutate(v.nome);
          }}
        >
          <Label htmlFor="cont2-nome">Nome</Label>
          <Input
            id="cont2-nome"
            value={nome}
            maxLength={60}
            autoFocus
            onChange={(e) => {
              setNome(e.target.value);
              setErro(null);
            }}
          />
          {erro ? (
            <p role="alert" className="text-sm text-destructive">
              {erro}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mut.isPending}>Cancelar</AlertDialogCancel>
            <Button type="submit" disabled={mut.isPending}>
              {mut.isPending ? "Salvando…" : "Salvar"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DialogBloquear({
  aberto,
  ctx,
  contato,
  fechar,
  onOk,
}: {
  aberto: boolean;
  ctx: ContextoGateway;
  contato: ContatoPainel;
  fechar: () => void;
  onOk: (c: ContatoPainel) => void;
}) {
  const fn = useServerFn(bloquearContato);
  const [motivo, setMotivo] = useState("");
  useEffect(() => {
    if (aberto) setMotivo("");
  }, [aberto]);
  const mut = useMutation({
    mutationFn: () =>
      fn({
        data: {
          empresa: ctx.empresa,
          contato: contato.id,
          ...(motivo.trim() ? { motivo: motivo.trim() } : {}),
        },
      }),
    onSuccess: (c) => {
      toast.success("Cliente bloqueado.");
      onOk(c);
      fechar();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <AlertDialog open={aberto} onOpenChange={(a) => !a && !mut.isPending && fechar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Bloquear este cliente?</AlertDialogTitle>
          <AlertDialogDescription>{AVISO_BLOQUEAR_CLIENTE}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="cont2-motivo">Motivo (opcional)</Label>
          <Textarea
            id="cont2-motivo"
            value={motivo}
            maxLength={LIMITE_MOTIVO_BLOQUEIO}
            rows={2}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mut.isPending}>Cancelar</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={mut.isPending}
            onClick={() => mut.mutate()}
          >
            {mut.isPending ? "Bloqueando…" : "Bloquear"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DialogAnonimizar({
  aberto,
  ctx,
  contato,
  fechar,
  onOk,
}: {
  aberto: boolean;
  ctx: ContextoGateway;
  contato: ContatoPainel;
  fechar: () => void;
  onOk: () => void;
}) {
  const fn = useServerFn(anonimizarContato);
  const [confirmacao, setConfirmacao] = useState("");
  useEffect(() => {
    if (aberto) setConfirmacao("");
  }, [aberto]);
  const mut = useMutation({
    mutationFn: () =>
      fn({
        data: { empresa: ctx.empresa, contato: contato.id, confirmacao: confirmacao.trim() },
      }),
    onSuccess: () => {
      toast.success("Contato anonimizado.");
      onOk();
      fechar();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <AlertDialog open={aberto} onOpenChange={(a) => !a && !mut.isPending && fechar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Anonimizar este contato?</AlertDialogTitle>
          <AlertDialogDescription>
            Remove dados pessoais (LGPD). Digite o telefone ou o e-mail do contato para confirmar.
            Não dá para desfazer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="cont2-anon">Confirmação</Label>
          <Input
            id="cont2-anon"
            value={confirmacao}
            autoComplete="off"
            onChange={(e) => setConfirmacao(e.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mut.isPending}>Cancelar</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={mut.isPending || !confirmacao.trim()}
            onClick={() => mut.mutate()}
          >
            {mut.isPending ? "Anonimizando…" : "Anonimizar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
