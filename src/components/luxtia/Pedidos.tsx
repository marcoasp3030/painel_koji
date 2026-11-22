import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BellOff,
  Bike,
  Clock,
  LayoutGrid,
  List,
  MapPin,
  MessageCircle,
  Printer,
  Search,
  SlidersHorizontal,
  Store,
  Undo2,
  X,
} from "lucide-react";
import { peloMenos } from "@/lib/acesso/papeis";
import { avisos } from "@/lib/gateway-avisos.functions";
import { pedidos } from "@/lib/gateway-pedidos.functions";
import {
  podeDesfazer,
  COLUNAS_PEDIDO,
  ORIGENS_PEDIDO,
  ROTULO_FILTRO_ORIGEM,
  ROTULO_STATUS,
  acoesPedido,
  nomeClientePedido,
  proximoPasso,
  reais,
  textoPagamento,
  rotuloCanalPedido,
  rotuloOrigemPedido,
  tempoDesde,
  textoAviso,
  textoSeloPrimeiroPedido,
  whatsappPedido,
  type ContagemPedidos,
  type OrigemPedido,
  type PedidoDetalhe,
  type PedidoLista,
  type StatusPedido,
} from "@/lib/gateway/pedidos";
import { FUSO_PAINEL, periodoNoFuso, type Unidade } from "@/lib/gateway/gestao";
import { dataHora, type ContextoGateway } from "./Gateway";
import { useGestao } from "./gestao-base";
import { textoCanal, urgenciaEspera, type UrgenciaEspera } from "@/lib/gateway/conversas";
import { IconeCanal, SeloOrigemNome } from "./Conversas";
import { BotaoExcluirPedido } from "./ExcluirPedido";
import { Button } from "@/components/ui/button";
import { ImpressaoPedidos } from "./ImpressaoPedidos";
import { EVENTO_PEDIDO_VOLTOU } from "./ContadorPedidos";
import { imprimirPedido, lerPrefImpressao, linhasDasOpcoes } from "@/lib/impressao-pedido";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import {
  contagemMudouSinais,
  DESTAQUE_PEDIDO_MS,
  devePausarAtualizacaoLista,
  EVENTO_PEDIDO_NOVO,
  houvePedidoNovo,
  INTERVALO_LISTA_MS,
  mesclarPrimeiraPagina,
  sinaisDaContagem,
  TITULO_NOVO_PEDIDO,
  type SinaisContagem,
} from "@/lib/pedidos-atualizacao";
import { definirSomPedido, somPedidoLigado } from "@/lib/pedidos-som";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Filtros = {
  status: StatusPedido[];
  /** Vazio = todas as origens; padrão da tela = só reais. */
  origem: OrigemPedido[];
  unidade: string;
  modalidade: "" | "delivery" | "retirada";
  desde: string;
  ate: string;
  busca: string;
  /** PRIM1: lista só pedidos com primeiro_pedido. */
  soPrimeiro: boolean;
};

const VAZIO: Filtros = {
  status: [],
  // Todas as origens. O padrão "só reais" escondia o quadro inteiro enquanto a
  // empresa está em piloto (nenhum pedido nasce como real) e os anteriores
  // ficaram marcados como teste.
  origem: [],
  unidade: "",
  modalidade: "",
  desde: "",
  ate: "",
  busca: "",
  soPrimeiro: false,
};

type IdColuna = (typeof COLUNAS_PEDIDO)[number]["id"];

/** Rótulo curto para caber no cabeçalho da coluna. */
const ROTULO_COLUNA: Record<IdColuna, string> = {
  aguardando: "Aguardando loja",
  confirmado: "Confirmados",
  preparo: "Em preparo",
  saida: "Prontos / saíram",
  concluido: "Concluídos",
};

/** Mesma escala de espera da fila de Conversas. */
const BARRA_ESPERA: Record<UrgenciaEspera, string> = {
  normal: "shadow-[inset_3px_0_0_0_var(--gold-300)]",
  atencao: "shadow-[inset_3px_0_0_0_var(--gold-500)]",
  critica: "shadow-[inset_3px_0_0_0_var(--destructive)]",
};
const TOM_ESPERA: Record<UrgenciaEspera, string> = {
  normal: "text-gold-700",
  atencao: "text-gold-700",
  critica: "text-destructive",
};

/** Cor de cada status; só aparência, a regra continua no gateway. */
const TOM_STATUS: Record<StatusPedido, { ponto: string; selo: string }> = {
  aguardando_loja: { ponto: "bg-gold-500", selo: "bg-gold-300/30 text-gold-700" },
  confirmado: { ponto: "bg-purple-500", selo: "bg-purple-50 text-purple-700" },
  em_preparo: { ponto: "bg-purple-700", selo: "bg-purple-100 text-purple-800" },
  pronto_retirada: { ponto: "bg-success", selo: "bg-success-soft text-success" },
  saiu_entrega: { ponto: "bg-success", selo: "bg-success-soft text-success" },
  concluido: { ponto: "bg-ink-500", selo: "bg-base-100 text-ink-700" },
  recusado: { ponto: "bg-destructive", selo: "bg-destructive/10 text-destructive" },
  cancelado: { ponto: "bg-destructive", selo: "bg-destructive/10 text-destructive" },
};

const campo =
  "h-10 w-full rounded-lg border border-base-200 bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-purple-300";

export function Pedidos({ ctx, abrir }: { ctx: ContextoGateway; abrir?: string | undefined }) {
  const g = useGestao(ctx);
  const [filtros, setFiltros] = useState<Filtros>(VAZIO);
  const [busca, setBusca] = useState("");
  const [visao, setVisao] = useState<"quadro" | "lista">("quadro");
  const [coluna, setColuna] = useState<IdColuna>("aguardando");
  const campoBusca = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (e.key !== "/" || e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select")) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      e.preventDefault();
      campoBusca.current?.focus();
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);
  // Atalho vindo da conversa (?pedido=…): abre o detalhe direto.
  const [numero, setNumero] = useState<string | null>(abrir ?? null);
  const [agora, setAgora] = useState(Date.now());
  const [usuario, setUsuario] = useState("local");
  const [som, setSom] = useState(false);
  /** Diálogo de status / envio no detalhe: a lista não atualiza para não “pular”. */
  const [congelarLista, setCongelarLista] = useState(false);
  const [destaques, setDestaques] = useState<ReadonlySet<string>>(() => new Set());
  const sinaisVistos = useRef<SinaisContagem | null>(null);
  const tituloBase = useRef<string | null>(null);
  const avisoTitulo = useRef(false);
  /** Contagem mudou com a lista congelada: atualiza assim que o diálogo fecha. */
  const listaPendente = useRef(false);
  const cache = useQueryClient();
  const fnPedidos = useServerFn(pedidos);
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setFiltros((f) => ({ ...f, busca })), 350);
    return () => clearTimeout(t);
  }, [busca]);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      const id = data.session?.user.id ?? "local";
      setUsuario(id);
      setSom(somPedidoLigado(id));
    });
    const syncSom = () => setSom(somPedidoLigado(usuario));
    window.addEventListener("luxbrain:pedidos-som", syncSom);
    return () => window.removeEventListener("luxbrain:pedidos-som", syncSom);
  }, [usuario]);
  const fuso = useQuery({
    queryKey: ["gestao", ctx.empresa, "fuso"],
    queryFn: () =>
      g.ler<{ timezone: string; origem: "empresa" | "padrao" }>({ acao: "fuso_empresa" }),
    staleTime: 60_000,
    // Funcionário não lê o fuso: o quadro não espera repetições e as datas usam Brasília.
    retry: false,
  });
  const unidades = useQuery({
    queryKey: ["gestao", ctx.empresa, "unidades"],
    queryFn: () => g.ler<{ itens: Unidade[] }>({ acao: "listar" }),
    staleTime: 20_000,
  });
  const zona = fuso.data?.timezone ?? FUSO_PAINEL;
  let periodo: { desde?: string; ate?: string; erro?: string } = {};
  if (filtros.desde && filtros.ate && filtros.desde > filtros.ate)
    periodo = { erro: "A data inicial precisa ser anterior ou igual à final." };
  else {
    try {
      periodo = periodoNoFuso(filtros.desde || undefined, filtros.ate || undefined, zona);
    } catch (e) {
      periodo = { erro: e instanceof Error ? e.message : "Confira o período." };
    }
  }
  const consulta = {
    ...(filtros.origem.length ? { origem: filtros.origem } : {}),
    ...(filtros.unidade ? { unidade: filtros.unidade } : {}),
    ...(filtros.modalidade ? { modalidade: filtros.modalidade } : {}),
    ...(periodo.desde ? { desde: periodo.desde } : {}),
    ...(periodo.ate ? { ate: periodo.ate } : {}),
    ...(filtros.busca.trim().length >= 2 ? { busca: filtros.busca.trim() } : {}),
    ...(filtros.soPrimeiro ? { primeiro: true } : {}),
  };
  const pausa = Boolean(periodo.erro) || !fuso.isFetched;
  const chaveEmpresa = ctx.empresa ?? "vinculada";

  // Mesma query do contador do menu: quando muda aguardando/em andamento, atualiza a lista na hora.
  const contagem = useQuery({
    queryKey: ["pedidos", chaveEmpresa, "contagem"],
    staleTime: 0,
    refetchInterval: INTERVALO_LISTA_MS,
    refetchIntervalInBackground: false,
    queryFn: async () => {
      const r = await fnPedidos({ data: { acao: "contagem", empresa: ctx.empresa } });
      if (!r.ok) throw new Error(r.erro.mensagem);
      return r.dados as ContagemPedidos;
    },
  });

  const refetchLista = useCallback(() => {
    void cache.refetchQueries({ queryKey: ["pedidos", chaveEmpresa, "lista"] });
  }, [cache, chaveEmpresa]);

  useEffect(() => {
    if (!contagem.isSuccess || !contagem.data) return;
    const agoraSinais = sinaisDaContagem(contagem.data);
    const antes = sinaisVistos.current;
    sinaisVistos.current = agoraSinais;
    if (!antes || !contagemMudouSinais(antes, agoraSinais)) return;

    if (congelarLista) listaPendente.current = true;
    else refetchLista();
    if (numero) {
      void cache.invalidateQueries({ queryKey: ["pedidos", chaveEmpresa, "detalhe", numero] });
    }

    if (!houvePedidoNovo(antes.aguardando, agoraSinais.aguardando)) return;

    // Som fica no ContadorPedidos (menu), para não tocar duas vezes.

    const delta = agoraSinais.aguardando - antes.aguardando;
    void fnPedidos({
      data: {
        acao: "listar",
        empresa: ctx.empresa,
        status: ["aguardando_loja"],
        limite: Math.min(Math.max(delta, 1), 20),
      },
    }).then((r) => {
      if (!r.ok) return;
      const itens = (r.dados as { itens?: PedidoLista[] }).itens ?? [];
      if (!itens.length) return;
      setDestaques((d) => {
        const prox = new Set(d);
        for (const p of itens) prox.add(p.numero);
        return prox;
      });
      window.setTimeout(() => {
        setDestaques((d) => {
          const prox = new Set(d);
          for (const p of itens) prox.delete(p.numero);
          return prox;
        });
      }, DESTAQUE_PEDIDO_MS);
    });

    if (!tituloBase.current) tituloBase.current = document.title;
    document.title = TITULO_NOVO_PEDIDO;
    avisoTitulo.current = true;
  }, [
    contagem.data,
    contagem.dataUpdatedAt,
    contagem.isSuccess,
    congelarLista,
    cache,
    chaveEmpresa,
    numero,
    fnPedidos,
    ctx.empresa,
    refetchLista,
  ]);

  // Contador do menu já detectou pedido novo (toast/som): força a lista na hora.
  useEffect(() => {
    function aoPedidoNovo(ev: Event) {
      const numeroNovo = (ev as CustomEvent<{ numero?: string | null }>).detail?.numero;
      if (congelarLista) {
        listaPendente.current = true;
      } else {
        refetchLista();
      }
      if (numeroNovo) {
        setDestaques((d) => new Set(d).add(numeroNovo));
        window.setTimeout(() => {
          setDestaques((d) => {
            const prox = new Set(d);
            prox.delete(numeroNovo);
            return prox;
          });
        }, DESTAQUE_PEDIDO_MS);
      }
      if (!tituloBase.current) tituloBase.current = document.title;
      document.title = TITULO_NOVO_PEDIDO;
      avisoTitulo.current = true;
    }
    window.addEventListener(EVENTO_PEDIDO_NOVO, aoPedidoNovo);
    return () => window.removeEventListener(EVENTO_PEDIDO_NOVO, aoPedidoNovo);
  }, [congelarLista, refetchLista]);

  useEffect(() => {
    if (congelarLista || !listaPendente.current) return;
    listaPendente.current = false;
    refetchLista();
  }, [congelarLista, refetchLista]);

  useEffect(() => {
    function restaurarTitulo() {
      if (!avisoTitulo.current) return;
      if (document.visibilityState !== "visible") return;
      document.title = tituloBase.current || document.title.replace(/^\(1\) Novo pedido\s*—?\s*/, "") || "Pedidos | Luxbrain";
      avisoTitulo.current = false;
    }
    document.addEventListener("visibilitychange", restaurarTitulo);
    window.addEventListener("focus", restaurarTitulo);
    window.addEventListener("click", restaurarTitulo);
    return () => {
      document.removeEventListener("visibilitychange", restaurarTitulo);
      window.removeEventListener("focus", restaurarTitulo);
      window.removeEventListener("click", restaurarTitulo);
      if (avisoTitulo.current && tituloBase.current) document.title = tituloBase.current;
    };
  }, []);
  const origemPadrao = filtros.origem.length === 0;
  const ativos =
    (origemPadrao ? 0 : 1) +
    (filtros.unidade ? 1 : 0) +
    (filtros.modalidade ? 1 : 0) +
    (filtros.desde || filtros.ate ? 1 : 0) +
    (filtros.soPrimeiro ? 1 : 0) +
    (visao === "lista" ? filtros.status.length : 0);
  const nomeUnidade = unidades.data?.itens.find((u) => u.codigo === filtros.unidade)?.nome;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-base-200 bg-card px-3 py-2">
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-500"
            aria-hidden
          />
          <Input
            ref={campoBusca}
            value={busca}
            maxLength={100}
            aria-label="Buscar pedido"
            placeholder="Número, nome ou telefone"
            className="h-8 bg-base-50 pl-8 text-sm"
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <Indicadores
          ctx={ctx}
          coluna={coluna}
          onEscolher={(id) => {
            setVisao("quadro");
            setColuna(id);
            window.setTimeout(() =>
              document
                .getElementById(`coluna-${id}`)
                ?.scrollIntoView({ inline: "nearest", block: "nearest" }),
            );
          }}
        />
        <div
          role="group"
          aria-label="Modo de exibição"
          className="flex h-8 rounded-lg border border-base-200 bg-base-50 p-0.5"
        >
          {(
            [
              ["quadro", "Quadro", LayoutGrid],
              ["lista", "Lista", List],
            ] as const
          ).map(([id, rotulo, Icone]) => (
            <button
              key={id}
              type="button"
              aria-pressed={visao === id}
              aria-label={rotulo}
              title={rotulo}
              onClick={() => setVisao(id)}
              className={`flex items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors ${
                visao === id ? "bg-purple-800 text-white" : "text-ink-700 hover:bg-base-100"
              }`}
            >
              <Icone className="size-3.5" aria-hidden />
            </button>
          ))}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1.5 px-2.5">
              <SlidersHorizontal className="size-3.5" aria-hidden />
              Filtros
              {ativos > 0 ? (
                <span className="rounded-full bg-purple-800 px-1.5 text-[10px] font-semibold tabular-nums text-white">
                  {ativos}
                </span>
              ) : null}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[min(32rem,calc(100vw-2rem))] p-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-ink-500">
                Unidade
                <select
                  className={campo}
                  value={filtros.unidade}
                  onChange={(e) => setFiltros({ ...filtros, unidade: e.target.value })}
                >
                  <option value="">Todas as unidades</option>
                  {unidades.data?.itens.flatMap((u) =>
                    u.codigo ? (
                      <option key={u.id} value={u.codigo}>
                        {u.nome}
                      </option>
                    ) : (
                      []
                    ),
                  )}
                </select>
              </label>
              <fieldset className="space-y-1 text-xs font-medium text-ink-500 sm:col-span-2">
                <legend>Origem</legend>
                <div className="flex flex-wrap gap-1.5 pt-1" role="group" aria-label="Origem">
                  <button
                    type="button"
                    aria-pressed={filtros.origem.length === 0}
                    onClick={() => setFiltros({ ...filtros, origem: [] })}
                    className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                      filtros.origem.length === 0
                        ? "border-purple-800 bg-purple-800 text-white"
                        : "border-base-200 text-ink-700 hover:bg-base-100"
                    }`}
                  >
                    Todas
                  </button>
                  {ORIGENS_PEDIDO.map((o) => {
                    const marcado = filtros.origem.includes(o);
                    return (
                      <button
                        key={o}
                        type="button"
                        aria-pressed={marcado}
                        onClick={() =>
                          setFiltros({
                            ...filtros,
                            origem: marcado
                              ? filtros.origem.filter((x) => x !== o)
                              : [...filtros.origem, o],
                          })
                        }
                        className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                          marcado
                            ? "border-purple-800 bg-purple-800 text-white"
                            : "border-base-200 text-ink-700 hover:bg-base-100"
                        }`}
                      >
                        {ROTULO_FILTRO_ORIGEM[o]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label className="space-y-1 text-xs font-medium text-ink-500">
                Entrega ou retirada
                <select
                  className={campo}
                  value={filtros.modalidade}
                  onChange={(e) =>
                    setFiltros({ ...filtros, modalidade: e.target.value as Filtros["modalidade"] })
                  }
                >
                  <option value="">Entrega e retirada</option>
                  <option value="delivery">Entrega</option>
                  <option value="retirada">Retirada</option>
                </select>
              </label>
              <fieldset className="space-y-1 text-xs font-medium text-ink-500 sm:col-span-2">
                <legend>Primeiro pedido</legend>
                <div className="flex flex-wrap gap-1.5 pt-1" role="group" aria-label="Primeiro pedido">
                  <button
                    type="button"
                    aria-pressed={filtros.soPrimeiro}
                    onClick={() => setFiltros({ ...filtros, soPrimeiro: !filtros.soPrimeiro })}
                    className={`inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
                      filtros.soPrimeiro
                        ? "border-purple-800 bg-purple-800 text-white"
                        : "border-base-200 text-ink-700 hover:bg-base-100"
                    }`}
                  >
                    Só 1º pedido
                  </button>
                </div>
              </fieldset>
              <label className="space-y-1 text-xs font-medium text-ink-500">
                De
                <input
                  type="date"
                  className={campo}
                  value={filtros.desde}
                  onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-ink-500">
                Até
                <input
                  type="date"
                  className={campo}
                  value={filtros.ate}
                  onChange={(e) => setFiltros({ ...filtros, ate: e.target.value })}
                />
              </label>
            </div>
            {visao === "lista" ? (
              <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Status">
                {(Object.keys(ROTULO_STATUS) as StatusPedido[]).map((s) => {
                  const marcado = filtros.status.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={marcado}
                      onClick={() =>
                        setFiltros({
                          ...filtros,
                          status: marcado
                            ? filtros.status.filter((x) => x !== s)
                            : [...filtros.status, s],
                        })
                      }
                      className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                        marcado
                          ? "border-purple-800 bg-purple-800 text-white"
                          : "border-base-200 text-ink-700 hover:bg-base-100"
                      }`}
                    >
                      <span className={`size-1.5 rounded-full ${TOM_STATUS[s].ponto}`} />
                      {ROTULO_STATUS[s]}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
              <span>
                {fuso.data?.origem === "empresa"
                  ? `Datas no fuso da empresa (${zona}); o dia final entra.`
                  : "Fuso da empresa indisponível; as datas usam Brasília e o dia final entra."}
              </span>
              {ativos > 0 ? (
                <button
                  type="button"
                  className="font-medium text-purple-800 hover:underline"
                  onClick={() => setFiltros({ ...VAZIO, busca: filtros.busca })}
                >
                  Limpar filtros
                </button>
              ) : null}
            </div>
          </PopoverContent>
        </Popover>
        <Button
          variant="outline"
          size="icon"
          className="size-8"
          aria-pressed={som}
          title={som ? "Som de pedido novo ligado" : "Som de pedido novo desligado"}
          onClick={() => {
            setSom(!som);
            definirSomPedido(usuario, !som);
            toast.message(som ? "Som de pedido novo desligado." : "Som de pedido novo ligado.");
          }}
        >
          {som ? (
            <Bell className="size-3.5 text-purple-800" aria-hidden />
          ) : (
            <BellOff className="size-3.5 text-ink-500" aria-hidden />
          )}
          <span className="sr-only">Som de pedido novo</span>
        </Button>
        <ImpressaoPedidos ctx={ctx} fuso={zona} />
      </div>

      {ativos > 0 ? (
        <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-base-200 bg-card px-3 py-1.5">
          {!origemPadrao ? (
            <Ficha onTirar={() => setFiltros({ ...filtros, origem: [] })}>
              {filtros.origem.length === 0
                ? "Todas as origens"
                : filtros.origem.map((o) => ROTULO_FILTRO_ORIGEM[o]).join(", ")}
            </Ficha>
          ) : null}
          {filtros.unidade ? (
            <Ficha onTirar={() => setFiltros({ ...filtros, unidade: "" })}>
              {nomeUnidade ?? filtros.unidade}
            </Ficha>
          ) : null}
          {filtros.modalidade ? (
            <Ficha onTirar={() => setFiltros({ ...filtros, modalidade: "" })}>
              {filtros.modalidade === "delivery" ? "Entrega" : "Retirada"}
            </Ficha>
          ) : null}
          {filtros.soPrimeiro ? (
            <Ficha onTirar={() => setFiltros({ ...filtros, soPrimeiro: false })}>Só 1º pedido</Ficha>
          ) : null}
          {filtros.desde || filtros.ate ? (
            <Ficha onTirar={() => setFiltros({ ...filtros, desde: "", ate: "" })}>
              {filtros.desde || "…"} a {filtros.ate || "…"}
            </Ficha>
          ) : null}
          {visao === "lista"
            ? filtros.status.map((s) => (
                <Ficha
                  key={s}
                  onTirar={() =>
                    setFiltros({ ...filtros, status: filtros.status.filter((x) => x !== s) })
                  }
                >
                  {ROTULO_STATUS[s]}
                </Ficha>
              ))
            : null}
        </div>
      ) : null}

      {periodo.erro ? (
        <p role="alert" className="shrink-0 px-3 py-1.5 text-sm text-destructive">
          {periodo.erro}
        </p>
      ) : null}

      {visao === "quadro" ? (
        <div className="flex min-h-0 flex-1 gap-2 overflow-x-auto bg-base-100 p-2">
          {COLUNAS_PEDIDO.map((c) => (
            <div
              key={c.id}
              id={`coluna-${c.id}`}
              className={`min-h-0 w-full min-w-0 lg:block lg:w-auto lg:min-w-[13.5rem] lg:flex-1 ${coluna === c.id ? "block" : "hidden"}`}
            >
              <Coluna
                ctx={ctx}
                titulo={ROTULO_COLUNA[c.id]}
                status={[...c.status]}
                consulta={consulta}
                agora={agora}
                pausa={pausa}
                congelar={congelarLista}
                destaques={destaques}
                onAbrir={setNumero}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto bg-base-100 p-2">
          <Lista
            ctx={ctx}
            status={filtros.status}
            consulta={consulta}
            agora={agora}
            pausa={pausa}
            congelar={congelarLista}
            destaques={destaques}
            onAbrir={setNumero}
          />
        </div>
      )}
      <Detalhe
        ctx={ctx}
        fuso={zona}
        numero={numero}
        fechar={() => setNumero(null)}
        onCongelar={setCongelarLista}
      />
    </div>
  );
}

/** Desfaz o último passo do pedido e diz o que aconteceu com o aviso ao cliente. */
function useVoltarPedido(ctx: ContextoGateway) {
  const fn = useServerFn(pedidos);
  const cache = useQueryClient();
  return useCallback(
    async (numero: string, de: string) => {
      if (!podeDesfazer(de)) return;
      const r = await fn({ data: { acao: "voltar", empresa: ctx.empresa, numero, de } });
      const feito = r.ok
        ? (r.dados as { desfeito?: { para: StatusPedido; aviso_ja_enviado: boolean } }).desfeito
        : undefined;
      // Antes de recarregar: o contador do menu precisa saber que não é pedido novo.
      if (feito?.para === "aguardando_loja") window.dispatchEvent(new Event(EVENTO_PEDIDO_VOLTOU));
      await cache.invalidateQueries({ queryKey: ["pedidos", ctx.empresa ?? "vinculada"] });
      if (!r.ok) {
        toast.error(r.erro.mensagem);
        return;
      }
      toast.success(
        `Pedido #${numero} voltou para ${(feito ? ROTULO_STATUS[feito.para] : "o passo anterior").toLowerCase()}.`,
      );
      if (feito?.aviso_ja_enviado)
        toast.warning(
          `O cliente já tinha recebido o aviso de "${ROTULO_STATUS[de as StatusPedido]}". Se precisar, explique pela conversa.`,
          { duration: 12_000 },
        );
    },
    [fn, cache, ctx.empresa],
  );
}

/** Aviso do passo feito, com "Desfazer" por alguns segundos quando o passo pode voltar. */
function avisarPasso(
  numero: string,
  status: string,
  desfazer: (n: string, de: string) => Promise<void>,
) {
  const rotulo = (ROTULO_STATUS[status as StatusPedido] ?? status).toLowerCase();
  toast.success(`Pedido #${numero}: ${rotulo}.`, {
    duration: 10_000,
    ...(podeDesfazer(status)
      ? { action: { label: "Desfazer", onClick: () => void desfazer(numero, status) } }
      : {}),
  });
}

function Ficha({ children, onTirar }: { children: React.ReactNode; onTirar: () => void }) {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-full bg-purple-50 pl-3 pr-1 text-xs font-medium text-purple-800">
      {children}
      <button
        type="button"
        onClick={onTirar}
        className="rounded-full p-1 hover:bg-purple-100"
        aria-label="Tirar filtro"
      >
        <X className="size-3" aria-hidden />
      </button>
    </span>
  );
}

function Indicadores({
  ctx,
  coluna,
  onEscolher,
}: {
  ctx: ContextoGateway;
  coluna: IdColuna;
  onEscolher: (id: IdColuna) => void;
}) {
  const fn = useServerFn(pedidos);
  const q = useQuery({
    queryKey: ["pedidos", ctx.empresa ?? "vinculada", "contagem"],
    staleTime: 10_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
    queryFn: async () => {
      const r = await fn({ data: { acao: "contagem", empresa: ctx.empresa } });
      if (!r.ok) throw new Error(r.erro.mensagem);
      return r.dados as ContagemPedidos;
    },
  });
  if (q.isLoading) return <Skeleton className="h-8 min-w-0 flex-1 rounded-lg" />;
  if (!q.data) return <span className="min-w-0 flex-1" />;
  const a = q.data.em_andamento ?? {};
  const novos = q.data.aguardando_loja.total;
  const itens: { id: IdColuna; rotulo: string; valor?: number; detalhe?: string }[] = [
    {
      id: "aguardando",
      rotulo: "Aguardando",
      valor: novos,
      ...(novos > 0 && q.data.aguardando_loja.mais_antigo_em
        ? { detalhe: tempoDesde(q.data.aguardando_loja.mais_antigo_em) }
        : {}),
    },
    { id: "confirmado", rotulo: "Confirmados", valor: a["confirmado"] ?? 0 },
    { id: "preparo", rotulo: "Em preparo", valor: a["em_preparo"] ?? 0 },
    {
      id: "saida",
      rotulo: "Prontos / saíram",
      valor: (a["pronto_retirada"] ?? 0) + (a["saiu_entrega"] ?? 0),
    },
    { id: "concluido", rotulo: "Concluídos" },
  ];
  return (
    <div className="order-last flex w-full min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] lg:order-none lg:w-auto lg:flex-1">
      {itens.map((i) => {
        const destaque = i.id === "aguardando" && (i.valor ?? 0) > 0;
        const coluna0 = COLUNAS_PEDIDO.find((c) => c.id === i.id)?.status[0] ?? "concluido";
        return (
          <button
            key={i.id}
            type="button"
            aria-pressed={coluna === i.id}
            onClick={() => onEscolher(i.id)}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2 text-xs transition-colors ${
              destaque
                ? "border-gold-500 bg-gold-300/20 hover:bg-gold-300/30"
                : "border-transparent hover:bg-base-100"
            } ${coluna === i.id ? "max-lg:border-purple-800 max-lg:bg-purple-50" : ""}`}
          >
            <span className={`size-2 rounded-full ${TOM_STATUS[coluna0].ponto}`} aria-hidden />
            <span className="text-ink-700">{i.rotulo}</span>
            {i.valor !== undefined ? (
              <span className="font-semibold tabular-nums text-ink-900">{i.valor}</span>
            ) : null}
            {i.detalhe ? <span className="text-gold-700">{i.detalhe}</span> : null}
          </button>
        );
      })}
      {q.data.avisos_com_falha > 0 ? (
        <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/5 px-2 text-xs text-destructive">
          <AlertTriangle className="size-3.5" aria-hidden />
          {q.data.avisos_com_falha}{" "}
          {q.data.avisos_com_falha === 1 ? "aviso falhou" : "avisos falharam"}
        </span>
      ) : null}
    </div>
  );
}

function usePagina(
  ctx: ContextoGateway,
  status: StatusPedido[],
  consulta: {
    origem?: OrigemPedido[];
    unidade?: string;
    modalidade?: "delivery" | "retirada";
    desde?: string;
    ate?: string;
    busca?: string;
  },
  pausa: boolean,
  congelar: boolean,
  limite: number,
  /** Tick do relógio da tela (15 s): dispara o merge da 1ª página no mesmo ciclo do setAgora. */
  agora: number,
) {
  const fn = useServerFn(pedidos);
  const cache = useQueryClient();
  const chave = ["pedidos", ctx.empresa ?? "vinculada", "lista", status, consulta, limite];
  const chaveEstavel = JSON.stringify(chave);
  // Refs: o tick de `agora` não pode depender do objeto `consulta` (novo a cada render).
  const paramsRef = useRef({ fn, empresa: ctx.empresa, status, consulta, limite, chave });
  paramsRef.current = { fn, empresa: ctx.empresa, status, consulta, limite, chave };
  const pularPrimeiroTick = useRef(true);
  const q = useInfiniteQuery({
    queryKey: chave,
    enabled: !pausa,
    initialPageParam: null as number | null,
    queryFn: async ({ pageParam }) => {
      const r = await fn({
        data: {
          acao: "listar",
          empresa: ctx.empresa,
          ...(status.length ? { status } : {}),
          ...consulta,
          cursor: pageParam,
          limite,
        },
      });
      if (!r.ok) throw new Error(r.erro.mensagem);
      return r.dados as { itens: PedidoLista[]; proximo_cursor: number | null };
    },
    getNextPageParam: (p) => p.proximo_cursor,
  });

  // No tick de `agora` (mesmo 15 s da tela), só a 1ª página — evita setInterval que o setAgora cancelava.
  useEffect(() => {
    if (pularPrimeiroTick.current) {
      pularPrimeiroTick.current = false;
      return;
    }
    if (pausa || congelar) return;
    if (document.visibilityState !== "visible") return;
    const { fn: f, empresa, status: st, consulta: c, limite: lim, chave: ch } = paramsRef.current;
    void (async () => {
      const r = await f({
        data: {
          acao: "listar",
          empresa,
          ...(st.length ? { status: st } : {}),
          ...c,
          cursor: null,
          limite: lim,
        },
      });
      if (!r.ok) return;
      const primeira = r.dados as { itens: PedidoLista[]; proximo_cursor: number | null };
      cache.setQueryData(ch, (atual: typeof q.data) => mesclarPrimeiraPagina(atual, primeira));
    })();
  }, [agora, pausa, congelar, cache, chaveEstavel]);

  return q;
}

type PropsLista = {
  ctx: ContextoGateway;
  status: StatusPedido[];
  consulta: Parameters<typeof usePagina>[2];
  agora: number;
  pausa: boolean;
  congelar: boolean;
  destaques: ReadonlySet<string>;
  onAbrir: (numero: string) => void;
};

function Coluna({ titulo, ...p }: PropsLista & { titulo: string }) {
  const q = usePagina(p.ctx, p.status, p.consulta, p.pausa, p.congelar, 20, p.agora);
  const itens = q.data?.pages.flatMap((pg) => pg.itens) ?? [];
  const primeiro = p.status[0] ?? "concluido";
  return (
    <section className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-2 px-1 pb-1.5">
        <span className={`size-2 rounded-full ${TOM_STATUS[primeiro].ponto}`} />
        <h2 className="min-w-0 flex-1 truncate font-sans text-xs font-semibold text-ink-700">
          {titulo}
        </h2>
        {q.isSuccess ? (
          <span className="rounded-full bg-card px-1.5 text-[11px] font-semibold tabular-nums text-ink-700">
            {itens.length}
            {q.hasNextPage ? "+" : ""}
          </span>
        ) : null}
      </header>
      <div className="relative min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain">
        {q.isLoading || q.isPending ? (
          <>
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
          </>
        ) : null}
        {q.isError ? (
          <p role="alert" className="px-1.5 text-xs text-destructive">
            {q.error.message}
          </p>
        ) : null}
        {q.isSuccess && itens.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-ink-500">Nenhum pedido</p>
        ) : null}
        {itens.map((pedido) => (
          <CartaoPedido
            key={pedido.id}
            ctx={p.ctx}
            pedido={pedido}
            agora={p.agora}
            destaque={p.destaques.has(pedido.numero)}
            onAbrir={() => p.onAbrir(pedido.numero)}
          />
        ))}
        {q.hasNextPage ? (
          <Button
            size="sm"
            className="w-full"
            variant="ghost"
            disabled={q.isFetchingNextPage}
            onClick={() => void q.fetchNextPage()}
          >
            {q.isFetchingNextPage ? "Carregando…" : "Carregar mais"}
          </Button>
        ) : null}
      </div>
    </section>
  );
}

function Lista(p: PropsLista) {
  const q = usePagina(p.ctx, p.status, p.consulta, p.pausa, p.congelar, 50, p.agora);
  const itens = q.data?.pages.flatMap((pg) => pg.itens) ?? [];
  return (
    <div className="overflow-hidden rounded-xl border border-base-200 bg-card">
      <div className="hidden grid-cols-[90px_minmax(0,1.4fr)_minmax(0,1fr)_170px_minmax(0,9rem)_110px_90px] gap-3 border-b border-base-200 bg-base-50 px-3 py-1.5 text-xs font-medium text-ink-500 md:grid">
        <span>Pedido</span>
        <span>Cliente</span>
        <span>Unidade</span>
        <span>Status</span>
        <span>Pagamento</span>
        <span className="text-right">Total</span>
        <span className="text-right">Entrou</span>
      </div>
      {q.isLoading || q.isPending ? (
        <div className="space-y-2 p-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : null}
      {q.isError ? (
        <p role="alert" className="p-4 text-sm text-destructive">
          {q.error.message}
        </p>
      ) : null}
      {q.isSuccess && itens.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-ink-500">
          Nenhum pedido com esses filtros.
        </p>
      ) : null}
      <ul className="divide-y divide-base-200">
        {itens.map((pedido) => (
          <li key={pedido.id}>
            <LinhaPedido
              pedido={pedido}
              agora={p.agora}
              destaque={p.destaques.has(pedido.numero)}
              onAbrir={() => p.onAbrir(pedido.numero)}
            />
          </li>
        ))}
      </ul>
      {q.hasNextPage ? (
        <div className="border-t border-base-200 p-2">
          <Button
            className="min-h-10 w-full"
            variant="ghost"
            disabled={q.isFetchingNextPage}
            onClick={() => void q.fetchNextPage()}
          >
            {q.isFetchingNextPage ? "Carregando…" : "Carregar mais"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function SeloPrimeiroPedido({ pedido }: { pedido: PedidoLista }) {
  const texto = textoSeloPrimeiroPedido(pedido);
  if (!texto) return null;
  return (
    <span
      className="inline-flex shrink-0 items-center rounded border border-gold-500/40 bg-gold-300/30 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-gold-700"
      title={
        pedido.primeiro_pedido
          ? "Primeiro pedido deste cliente na empresa"
          : "Primeiro pedido deste cliente nesta unidade"
      }
    >
      {texto}
    </span>
  );
}

function SeloStatus({ status }: { status: StatusPedido }) {
  const tom = TOM_STATUS[status] ?? TOM_STATUS.concluido;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${tom.selo}`}
    >
      <span className={`size-1.5 rounded-full ${tom.ponto}`} />
      {ROTULO_STATUS[status] ?? status}
    </span>
  );
}

function IconeModalidade({ modalidade }: { modalidade: PedidoLista["modalidade"] }) {
  if (modalidade === "delivery") return <Bike className="size-3.5" aria-label="Entrega" />;
  if (modalidade === "retirada") return <Store className="size-3.5" aria-label="Retirada" />;
  return null;
}

/** Etiqueta discreta de origem/canal do pedido (Piloto, Teste, API…). */
function EtiquetaOrigemCanal({ origem, canal }: { origem?: string | null; canal?: string | null }) {
  const o = rotuloOrigemPedido(origem);
  const c = rotuloCanalPedido(canal);
  // Real + WhatsApp é o caso comum: não polui a lista.
  const partes: string[] = [];
  if (o && origem !== "real") partes.push(o);
  if (c && canal !== "whatsapp") partes.push(c);
  if (partes.length === 0) return null;
  return (
    <span
      className="inline-flex items-center rounded border border-base-200 bg-base-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-500"
      title={[o, c].filter(Boolean).join(" · ")}
    >
      {partes.join(" · ")}
    </span>
  );
}

/** Indicador compacto do aviso ao cliente: enviado, falhou ou desligado. */
function MarcaAviso({
  status,
  compacto = false,
}: {
  status: string | null | undefined;
  compacto?: boolean;
}) {
  const texto = textoAviso(status);
  if (!texto) return null;
  const cor =
    status === "falhou"
      ? "text-destructive"
      : status === "enviado" || status === "simulado"
        ? "text-success"
        : "text-ink-500";
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${cor}`} title={texto}>
      <MessageCircle className="size-3" aria-hidden />
      {compacto && status !== "falhou" ? (
        <span className="sr-only">{texto}</span>
      ) : (
        texto.replace(/^Aviso /, "")
      )}
    </span>
  );
}

function CartaoPedido({
  ctx,
  pedido,
  agora,
  destaque,
  onAbrir,
}: {
  ctx: ContextoGateway;
  pedido: PedidoLista;
  agora: number;
  destaque?: boolean;
  onAbrir: () => void;
}) {
  const fn = useServerFn(pedidos);
  const cache = useQueryClient();
  const cliente = nomeClientePedido(pedido.cliente);
  const espera =
    pedido.status === "aguardando_loja" ? urgenciaEspera(pedido.criado_em, agora) : null;
  const passo = proximoPasso(pedido.proximos_status);
  const desfazer = useVoltarPedido(ctx);
  const avancar = useMutation({
    mutationFn: async (status: string) => {
      const r = await fn({
        data: { acao: "status", empresa: ctx.empresa, numero: pedido.numero, status },
      });
      if (!r.ok) throw new Error(r.erro.mensagem);
    },
    onSuccess: (_, status) => {
      avisarPasso(pedido.numero, status, desfazer);
      void cache.invalidateQueries({ queryKey: ["pedidos", ctx.empresa ?? "vinculada"] });
    },
    onError: (e: Error) => {
      // Inclui "Este pedido já foi atualizado": o quadro recarrega e mostra o estado certo.
      toast.error(e.message);
      void cache.invalidateQueries({ queryKey: ["pedidos", ctx.empresa ?? "vinculada"] });
    },
    retry: false,
  });
  return (
    <article
      className={`rounded-lg border bg-card transition-colors hover:border-purple-300 ${
        destaque
          ? "border-gold-500 bg-gold-300/20 shadow-[0_0_0_1px_var(--gold-500)] duration-500 motion-safe:animate-in motion-safe:fade-in"
          : "border-base-200"
      } ${espera ? BARRA_ESPERA[espera] : ""}`}
    >
      <button
        type="button"
        onClick={onAbrir}
        className="block w-full rounded-t-lg px-2.5 pb-1 pt-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
      >
        <span className="flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <span className="text-sm font-semibold tabular-nums text-purple-800">
              #{pedido.numero}
            </span>
            <EtiquetaOrigemCanal origem={pedido.origem ?? null} canal={pedido.canal ?? null} />
            <SeloPrimeiroPedido pedido={pedido} />
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium tabular-nums ${
              espera ? TOM_ESPERA[espera] : "text-ink-500"
            }`}
          >
            <Clock className="size-3" aria-hidden />
            {tempoDesde(pedido.criado_em, agora).replace(/^há /, "")}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          <span className="min-w-0 flex-1 truncate text-sm text-ink-900">{cliente.nome}</span>
          <span className="shrink-0 text-sm font-semibold tabular-nums text-ink-900">
            {reais(pedido.total)}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xs text-ink-500">
          <IconeModalidade modalidade={pedido.modalidade} />
          <span className="min-w-0 truncate">
            {pedido.unidade_nome || pedido.unidade || "Sem unidade"}
            {pedido.horario ? ` · ${pedido.horario}` : ""} · {pedido.numero_itens}{" "}
            {pedido.numero_itens === 1 ? "item" : "itens"}
          </span>
        </span>
      </button>
      <div className="flex min-h-8 items-center justify-between gap-2 px-2.5 pb-1.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="min-w-0 truncate text-[11px] text-ink-500">
            {textoPagamento(pedido.pagamento)}
          </span>
          <MarcaAviso status={pedido.aviso?.status} compacto />
        </span>
        {passo ? (
          <Button
            size="sm"
            variant={pedido.status === "aguardando_loja" ? "default" : "outline"}
            className="h-6 shrink-0 gap-1 px-2 text-xs"
            disabled={avancar.isPending}
            onClick={() => avancar.mutate(passo.status)}
          >
            {avancar.isPending ? "Salvando…" : passo.rotulo}
            <ArrowRight className="size-3" aria-hidden />
          </Button>
        ) : null}
      </div>
    </article>
  );
}

function LinhaPedido({
  pedido,
  agora,
  destaque,
  onAbrir,
}: {
  pedido: PedidoLista;
  agora: number;
  destaque?: boolean;
  onAbrir: () => void;
}) {
  const cliente = nomeClientePedido(pedido.cliente);
  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-0.5 px-3 py-1.5 text-left text-sm transition-colors hover:bg-purple-50/60 focus-visible:bg-purple-50 focus-visible:outline-none md:grid-cols-[90px_minmax(0,1.4fr)_minmax(0,1fr)_170px_minmax(0,9rem)_110px_90px] ${
        destaque ? "bg-gold-300/25" : ""
      }`}
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-purple-800">
        #{pedido.numero}
        <EtiquetaOrigemCanal origem={pedido.origem ?? null} canal={pedido.canal ?? null} />
        <SeloPrimeiroPedido pedido={pedido} />
      </span>
      <span className="text-right font-semibold md:order-last md:hidden">
        {reais(pedido.total)}
      </span>
      <span className="col-span-2 flex min-w-0 items-center gap-1.5 md:col-span-1">
        {pedido.cliente?.canal ? (
          <span className="shrink-0 text-ink-500">
            <IconeCanal tipo={pedido.cliente.canal.tipo || pedido.cliente.canal.icone} />
          </span>
        ) : null}
        <span className="truncate">
          {cliente.nome}
          {cliente.temNome && cliente.fone ? (
            <span className="text-ink-500"> · {cliente.fone}</span>
          ) : null}
        </span>
      </span>
      <span className="col-span-2 flex min-w-0 items-center gap-1.5 text-ink-500 md:col-span-1">
        <IconeModalidade modalidade={pedido.modalidade} />
        <span className="truncate">{pedido.unidade_nome || pedido.unidade || "—"}</span>
      </span>
      <span className="flex items-center gap-2">
        <SeloStatus status={pedido.status} />
      </span>
      <span className="col-span-2 truncate text-xs text-ink-700 md:col-span-1 md:text-sm">
        {textoPagamento(pedido.pagamento)}
      </span>
      <span className="hidden text-right font-semibold md:block">{reais(pedido.total)}</span>
      <span className="text-right text-xs text-ink-500">
        {tempoDesde(pedido.criado_em, agora).replace(/^há /, "")}
      </span>
    </button>
  );
}

function Detalhe({
  ctx,
  fuso,
  numero,
  fechar,
  onCongelar,
}: {
  ctx: ContextoGateway;
  fuso: string;
  numero: string | null;
  fechar: () => void;
  onCongelar: (congelar: boolean) => void;
}) {
  const fn = useServerFn(pedidos);
  const cache = useQueryClient();
  const [acao, setAcao] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [previsao, setPrevisao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    setAcao(null);
    setMotivo("");
    setPrevisao("");
    setErro(null);
  }, [numero]);
  useEffect(() => {
    onCongelar(devePausarAtualizacaoLista({ dialogoStatus: Boolean(acao), ocupado }));
    return () => onCongelar(false);
  }, [acao, ocupado, onCongelar]);
  const q = useQuery({
    queryKey: ["pedidos", ctx.empresa ?? "vinculada", "detalhe", numero],
    enabled: Boolean(numero),
    queryFn: async () => {
      const r = await fn({ data: { acao: "detalhe", empresa: ctx.empresa, numero: numero ?? "" } });
      if (!r.ok) throw new Error(r.erro.mensagem);
      return r.dados as PedidoDetalhe;
    },
  });
  const reenviarFn = useServerFn(avisos);
  const desfazer = useVoltarPedido(ctx);
  async function reenviar(status: string, incerto: boolean) {
    if (
      !numero ||
      ocupado ||
      !window.confirm(
        incerto
          ? "O cliente pode já ter recebido este aviso. Reenviar mesmo assim?"
          : "Reenviar este aviso ao cliente?",
      )
    )
      return;
    setOcupado(true);
    setErro(null);
    try {
      const r = await reenviarFn({
        data: {
          acao: "reenviar",
          empresa: ctx.empresa,
          numero,
          status,
          ...(incerto ? { mesmo_incerto: true } : {}),
        },
      });
      if (!r.ok) setErro(r.erro.mensagem);
      else toast.success("Aviso colocado na fila de envio.");
      await cache.invalidateQueries({ queryKey: ["pedidos", ctx.empresa ?? "vinculada"] });
    } catch {
      setErro("Não foi possível confirmar o reenvio. Atualize o pedido antes de tentar novamente.");
    } finally {
      setOcupado(false);
    }
  }
  const pedido = q.data;
  const botoes = acoesPedido(pedido?.proximos_status ?? []).filter(
    (b) => b.status !== "cancelado" || peloMenos(ctx.papel, "supervisor"),
  );
  const principais = botoes.filter((b) => b.status !== "cancelado" && b.status !== "recusado");
  const negativas = botoes.filter((b) => b.status === "cancelado" || b.status === "recusado");
  const escolhida = botoes.find((b) => b.status === acao);
  async function enviar(status: string) {
    const botao = botoes.find((b) => b.status === status);
    if (!botao || !numero) return;
    const textoPrevisao = previsao.trim();
    const minutos = textoPrevisao ? Number(textoPrevisao) : undefined;
    if (minutos !== undefined && (!Number.isInteger(minutos) || minutos < 1 || minutos > 600)) {
      setErro("A previsão é um número de minutos, de 1 a 600.");
      return;
    }
    if (botao.motivo === "obrigatorio" && motivo.trim().length < 3) {
      setErro("O cancelamento precisa de um motivo com pelo menos 3 caracteres.");
      return;
    }
    setOcupado(true);
    setErro(null);
    try {
      const r = await fn({
        data: {
          acao: "status",
          empresa: ctx.empresa,
          numero,
          status,
          ...(motivo.trim() ? { motivo: motivo.trim() } : {}),
          ...(botao.previsao && minutos !== undefined ? { previsao_min: minutos } : {}),
        },
      });
      if (!r.ok) {
        setErro(r.erro.mensagem);
        if (r.erro.mensagem === "Este pedido já foi atualizado") {
          toast.message("Este pedido já foi atualizado");
          await q.refetch();
          await cache.invalidateQueries({ queryKey: ["pedidos", ctx.empresa ?? "vinculada"] });
          setAcao(null);
        }
        return;
      }
      avisarPasso(numero, status, desfazer);
      setAcao(null);
      setMotivo("");
      setPrevisao("");
      await cache.invalidateQueries({ queryKey: ["pedidos", ctx.empresa ?? "vinculada"] });
    } finally {
      setOcupado(false);
    }
  }
  const fone = whatsappPedido(pedido?.cliente?.telefone);
  const cliente = pedido ? nomeClientePedido(pedido.cliente) : null;
  const horario = pedido?.entrega?.horario || pedido?.horario;
  const endereco = pedido?.entrega?.endereco || pedido?.endereco;
  const observacao = pedido?.entrega?.observacao || pedido?.observacao;
  return (
    <Sheet open={Boolean(numero)} onOpenChange={(a) => !a && !ocupado && fechar()}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="space-y-1 border-b border-base-200 px-5 py-4 text-left">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <SheetTitle className="font-display text-2xl text-purple-800">
              Pedido #{numero}
            </SheetTitle>
            {pedido ? <SeloStatus status={pedido.status} /> : null}
            {pedido ? (
              <EtiquetaOrigemCanal origem={pedido.origem ?? null} canal={pedido.canal ?? null} />
            ) : null}
            {pedido ? <SeloPrimeiroPedido pedido={pedido} /> : null}
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {pedido ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7"
                  onClick={() =>
                    void imprimirPedido(pedido, lerPrefImpressao(ctx.empresa ?? "vinculada"), {
                      fuso,
                    })
                  }
                >
                  <Printer className="size-3.5" aria-hidden /> Imprimir
                </Button>
              ) : null}
              {numero ? (
                <BotaoExcluirPedido
                  papel={ctx.papel}
                  empresa={ctx.empresa}
                  origem="sistema"
                  id={numero}
                  disabled={ocupado}
                  onExcluido={() => {
                    fechar();
                    void cache.invalidateQueries({
                      queryKey: ["pedidos", ctx.empresa ?? "vinculada"],
                    });
                  }}
                />
              ) : null}
            </div>
          </div>
          <SheetDescription className="flex flex-wrap items-center gap-x-2 text-xs text-ink-500">
            {pedido ? (
              <>
                <span>{pedido.unidade_nome || "Unidade não informada"}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <IconeModalidade modalidade={pedido.modalidade} />
                  {pedido.modalidade === "delivery" ? "Entrega" : "Retirada"}
                </span>
                {rotuloCanalPedido(pedido.canal) ? (
                  <>
                    <span>·</span>
                    <span>{rotuloCanalPedido(pedido.canal)}</span>
                  </>
                ) : null}
                <span>·</span>
                <span>entrou {tempoDesde(pedido.criado_em)}</span>
                {pedido.previsao_min ? (
                  <>
                    <span>·</span>
                    <span>previsão {pedido.previsao_min} min</span>
                  </>
                ) : null}
              </>
            ) : (
              "Carregando…"
            )}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm">
          {q.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 rounded-lg" />
              <Skeleton className="h-32 rounded-lg" />
              <Skeleton className="h-24 rounded-lg" />
            </div>
          ) : null}
          {q.isError ? (
            <p role="alert" className="text-destructive">
              {q.error.message}
            </p>
          ) : null}
          {pedido ? (
            <>
              <section className="flex items-start justify-between gap-3 rounded-lg bg-base-100/70 p-3">
                <div className="min-w-0">
                  <p className="flex min-w-0 items-center gap-1.5 font-semibold text-ink-700">
                    <span className="truncate">{cliente?.nome}</span>
                    <SeloOrigemNome origem={cliente?.origem} />
                  </p>
                  {cliente?.temNome && fone ? <p className="text-ink-500">{fone}</p> : null}
                  {pedido.cliente?.canal ? (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-500">
                      <IconeCanal tipo={pedido.cliente.canal.tipo || pedido.cliente.canal.icone} />
                      {textoCanal(pedido.cliente.canal.tipo, pedido.cliente.canal.nome)}
                    </p>
                  ) : null}
                </div>
                {pedido.conversation_id ? (
                  <Button asChild variant="outline" size="sm" className="min-h-9 shrink-0">
                    <Link
                      to="/ia/conversas"
                      search={{
                        conversa: pedido.conversation_id,
                        ...(cliente?.temNome ? { nome: cliente.nome } : {}),
                        ...(pedido.cliente?.telefone && peloMenos(ctx.papel, "supervisor")
                          ? { telefone: pedido.cliente.telefone }
                          : {}),
                        ...(pedido.cliente?.canal?.tipo
                          ? { canal: pedido.cliente.canal.tipo }
                          : {}),
                      }}
                    >
                      <MessageCircle className="size-4" aria-hidden />
                      Conversa
                    </Link>
                  </Button>
                ) : null}
              </section>

              {endereco || horario || observacao ? (
                <section className="space-y-1">
                  {endereco ? (
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-ink-500" aria-hidden />
                      {endereco}
                    </p>
                  ) : null}
                  {horario ? (
                    <p className="flex items-center gap-2">
                      <Clock className="size-4 shrink-0 text-ink-500" aria-hidden />
                      {horario}
                    </p>
                  ) : null}
                  {observacao ? (
                    <p className="rounded-md bg-gold-300/20 px-2 py-1 text-gold-700">
                      {observacao}
                    </p>
                  ) : null}
                </section>
              ) : null}

              <section className="rounded-lg bg-base-100/70 p-3">
                <h3 className="mb-1 text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Pagamento
                </h3>
                <p className="font-medium text-ink-700">{textoPagamento(pedido.pagamento)}</p>
              </section>

              <section>
                <h3 className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Itens
                </h3>
                <ul className="divide-y divide-base-200 rounded-lg border border-base-200">
                  {(pedido.itens ?? []).map((item, i) => (
                    <li key={`${item.codigo}-${i}`} className="flex gap-3 px-3 py-2">
                      <span className="w-7 shrink-0 font-semibold text-purple-800">
                        {item.quantidade}×
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block">{item.nome}</span>
                        {linhasDasOpcoes(item.opcoes).map((l) => (
                          <span key={l} className="block text-xs text-ink-700">
                            + {l}
                          </span>
                        ))}
                        {item.observacao ? (
                          <span className="block text-xs text-ink-500">{item.observacao}</span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-ink-700">{reais(item.subtotal)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-2 space-y-0.5 px-1 text-ink-500">
                  <div className="flex justify-between">
                    <dt>Subtotal</dt>
                    <dd>{reais(pedido.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Taxa de entrega</dt>
                    <dd>
                      {pedido.frete_gratis
                        ? "Grátis"
                        : pedido.taxa_origem === "a_confirmar"
                          ? "A confirmar com o cliente"
                          : reais(pedido.taxa_entrega)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-ink-700">
                    <dt>Total</dt>
                    <dd>{reais(pedido.total)}</dd>
                  </div>
                </dl>
              </section>

              <section>
                <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Linha do tempo
                </h3>
                <ol className="relative space-y-3 border-l border-base-200 pl-4">
                  {(pedido.linha_do_tempo ?? []).map((ev, i) => {
                    const st = ev.para as StatusPedido;
                    return (
                      <li key={`${ev.em}-${i}`} className="relative">
                        <span
                          className={`absolute -left-[21px] top-1.5 size-2.5 rounded-full ring-2 ring-card ${
                            TOM_STATUS[st]?.ponto ?? "bg-ink-500"
                          }`}
                        />
                        <div className="flex flex-wrap items-center justify-between gap-x-2">
                          <span className="font-medium text-ink-700">
                            {ROTULO_STATUS[st] ?? ev.para}
                          </span>
                          <span className="text-xs text-ink-500">{dataHora(ev.em)}</span>
                        </div>
                        <p className="text-xs text-ink-500">
                          {ev.por || "Autor não informado"}
                          {ev.previsao_min ? ` · previsão ${ev.previsao_min} min` : ""}
                        </p>
                        {ev.motivo ? (
                          <p className="text-xs italic text-ink-700">“{ev.motivo}”</p>
                        ) : null}
                        <MarcaAviso status={ev.aviso?.status} />
                        {ev.aviso?.status === "falhou" && ev.aviso.pode_reenviar ? (
                          <Button
                            className="ml-2 min-h-11"
                            variant="outline"
                            size="sm"
                            disabled={ocupado}
                            onClick={() => void reenviar(ev.para, ev.aviso?.incerto === true)}
                          >
                            Reenviar aviso
                          </Button>
                        ) : null}
                        {ev.aviso?.erro ? (
                          <span className="ml-1 text-[11px] text-destructive">
                            ({ev.aviso.erro})
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </section>
            </>
          ) : null}
        </div>

        {pedido ? (
          <footer className="space-y-2 border-t border-base-200 bg-card px-5 py-3">
            {escolhida && (escolhida.motivo || escolhida.previsao) ? (
              <form
                className="space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void enviar(escolhida.status);
                }}
              >
                {escolhida.previsao ? (
                  <label className="block text-xs font-medium text-ink-500">
                    Previsão em minutos (opcional)
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {[20, 30, 45, 60].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPrevisao(String(m))}
                          className={`h-9 rounded-md border px-3 text-sm ${
                            previsao === String(m)
                              ? "border-purple-800 bg-purple-800 text-white"
                              : "border-base-200 text-ink-700 hover:bg-base-100"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                      <Input
                        inputMode="numeric"
                        value={previsao}
                        placeholder="Outro"
                        className="h-9 w-24"
                        onChange={(e) => setPrevisao(e.target.value)}
                      />
                    </div>
                  </label>
                ) : null}
                {escolhida.motivo ? (
                  <label className="block text-xs font-medium text-ink-500">
                    Motivo{escolhida.motivo === "obrigatorio" ? " (obrigatório)" : " (opcional)"}
                    <Textarea
                      autoFocus
                      rows={2}
                      value={motivo}
                      maxLength={300}
                      className="mt-1"
                      onChange={(e) => setMotivo(e.target.value)}
                    />
                  </label>
                ) : null}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-11"
                    disabled={ocupado}
                    onClick={() => {
                      setAcao(null);
                      setErro(null);
                    }}
                  >
                    Voltar
                  </Button>
                  <Button
                    className="min-h-11 flex-1"
                    variant={escolhida.motivo === "obrigatorio" ? "destructive" : "default"}
                    disabled={ocupado}
                  >
                    {ocupado ? "Enviando…" : `Confirmar: ${escolhida.rotulo.toLowerCase()}`}
                  </Button>
                </div>
              </form>
            ) : botoes.length ? (
              <div className="flex flex-wrap gap-2">
                {principais.map((b, i) => (
                  <Button
                    key={b.status}
                    className="min-h-11 flex-1"
                    variant={i === 0 ? "default" : "outline"}
                    disabled={ocupado}
                    onClick={() => {
                      setAcao(b.status);
                      setErro(null);
                      if (!b.motivo && !b.previsao) void enviar(b.status);
                    }}
                  >
                    {b.rotulo}
                  </Button>
                ))}
                {negativas.map((b) => (
                  <Button
                    key={b.status}
                    className="min-h-11 text-destructive hover:text-destructive"
                    variant="ghost"
                    disabled={ocupado}
                    onClick={() => {
                      setAcao(b.status);
                      setErro(null);
                    }}
                  >
                    {b.rotulo}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-center text-xs text-ink-500">
                Pedido encerrado, sem próximos passos.
              </p>
            )}
            {pedido?.voltar_para && !acao ? (
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-ink-700"
                disabled={ocupado}
                title="Para corrigir um clique errado. Vale até 1 hora depois do passo."
                onClick={async () => {
                  setOcupado(true);
                  try {
                    await desfazer(pedido.numero, pedido.status);
                    await q.refetch();
                  } finally {
                    setOcupado(false);
                  }
                }}
              >
                <Undo2 className="size-3.5" aria-hidden /> Voltar para{" "}
                {ROTULO_STATUS[pedido.voltar_para].toLowerCase()}
              </Button>
            ) : null}
            {erro ? (
              <p role="alert" className="text-sm text-destructive">
                {erro}
              </p>
            ) : null}
          </footer>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
