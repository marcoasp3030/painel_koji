import { z } from "zod";
import { empresa } from "./esquemas";
import { telefoneExibicao, type OrigemNome } from "./conversas";

export const STATUS_PEDIDO = [
  "aguardando_loja",
  "confirmado",
  "em_preparo",
  "pronto_retirada",
  "saiu_entrega",
  "concluido",
  "recusado",
  "cancelado",
] as const;
export type StatusPedido = (typeof STATUS_PEDIDO)[number];

export const ROTULO_STATUS: Record<StatusPedido, string> = {
  aguardando_loja: "Aguardando loja",
  confirmado: "Confirmado",
  em_preparo: "Em preparo",
  pronto_retirada: "Pronto para retirada",
  saiu_entrega: "Saiu para entrega",
  concluido: "Concluído",
  recusado: "Recusado",
  cancelado: "Cancelado",
};

/** Colunas do quadro. O status de cada cartão continua o do gateway. */
export const COLUNAS_PEDIDO = [
  { id: "aguardando", rotulo: "Aguardando loja", status: ["aguardando_loja"] },
  { id: "confirmado", rotulo: "Confirmado", status: ["confirmado"] },
  { id: "preparo", rotulo: "Em preparo", status: ["em_preparo"] },
  {
    id: "saida",
    rotulo: "Pronto para retirada / Saiu para entrega",
    status: ["pronto_retirada", "saiu_entrega"],
  },
  { id: "concluido", rotulo: "Concluído", status: ["concluido"] },
] as const;

const ROTULO_ACAO: Record<string, string> = {
  confirmado: "Confirmar",
  em_preparo: "Em preparo",
  pronto_retirada: "Pronto para retirada",
  saiu_entrega: "Saiu para entrega",
  concluido: "Concluir",
  recusado: "Recusar",
  cancelado: "Cancelar",
};

export type AcaoPedido = {
  status: string;
  rotulo: string;
  previsao: boolean;
  motivo: "obrigatorio" | "opcional" | null;
};

/** Só os próximos status que o gateway devolveu, na ordem recebida. */
export function acoesPedido(proximos: readonly string[]): AcaoPedido[] {
  const vistos = new Set<string>();
  const saida: AcaoPedido[] = [];
  for (const status of proximos) {
    const rotulo = ROTULO_ACAO[status];
    if (!rotulo || vistos.has(status)) continue;
    vistos.add(status);
    saida.push({
      status,
      rotulo,
      previsao: status === "confirmado" || status === "em_preparo",
      motivo: status === "cancelado" ? "obrigatorio" : status === "recusado" ? "opcional" : null,
    });
  }
  return saida;
}

export const ROTULO_AVISO: Record<string, string> = {
  enviado: "Aviso enviado",
  falhou: "Aviso falhou",
  desligado: "Aviso desligado",
  pendente: "Aviso pendente",
  simulado: "Aviso simulado",
  descartado: "Aviso não enviado",
};

export function textoAviso(status: string | null | undefined) {
  if (!status) return null;
  return ROTULO_AVISO[status] ?? "Aviso não informado";
}

/** Em que condição o pedido nasceu (LGPD1 / AN1 §11). */
export const ORIGENS_PEDIDO = ["real", "piloto", "simulado", "teste"] as const;
export type OrigemPedido = (typeof ORIGENS_PEDIDO)[number];
export const ROTULO_ORIGEM_PEDIDO: Record<OrigemPedido, string> = {
  real: "Real",
  piloto: "Piloto",
  simulado: "Simulado",
  teste: "Teste",
};
/** Rótulo do filtro (plural só em "Reais"). */
export const ROTULO_FILTRO_ORIGEM: Record<OrigemPedido, string> = {
  real: "Reais",
  piloto: "Piloto",
  simulado: "Simulados",
  teste: "Teste",
};
export const CANAIS_PEDIDO = ["whatsapp", "api"] as const;
export type CanalPedido = (typeof CANAIS_PEDIDO)[number];
export const ROTULO_CANAL_PEDIDO: Record<CanalPedido, string> = {
  whatsapp: "WhatsApp",
  api: "API",
};
export function rotuloOrigemPedido(origem: string | null | undefined) {
  if (!origem) return null;
  return ROTULO_ORIGEM_PEDIDO[origem as OrigemPedido] ?? origem;
}
export function rotuloCanalPedido(canal: string | null | undefined) {
  if (!canal) return null;
  return ROTULO_CANAL_PEDIDO[canal as CanalPedido] ?? canal;
}

export function tempoDesde(iso: string | null | undefined, agora = Date.now()) {
  if (!iso) return "horário não informado";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "horário não informado";
  const min = Math.max(0, Math.floor((agora - t) / 60000));
  if (min < 60) return `há ${min} min`;
  const horas = Math.floor(min / 60);
  const resto = min % 60;
  return resto ? `há ${horas} h ${resto} min` : `há ${horas} h`;
}

/** E.164 do pedido (`+5511…`) ou identificador que não é telefone. */
export function whatsappPedido(telefone: string | null | undefined) {
  if (!telefone) return null;
  const digitos = telefone.startsWith("+") ? telefone.slice(1) : telefone;
  if (/^\d{10,15}$/.test(digitos)) return telefoneExibicao(digitos);
  return telefone;
}

/**
 * Nome do cliente igual ao da conversa: `nome_exibicao` atual, senão o gravado no pedido,
 * senão o telefone. `temNome` é falso quando o que aparece é só o telefone.
 */
export function nomeClientePedido(cliente: PedidoLista["cliente"] | null | undefined) {
  const fone = whatsappPedido(cliente?.telefone);
  const atual = cliente?.nome_exibicao?.trim();
  const origem = atual ? (cliente?.nome_origem ?? null) : null;
  const semNome = origem === "telefone" || origem === "identificador";
  const nome = atual ? (semNome ? null : atual) : cliente?.nome?.trim() || null;
  return {
    nome: nome || fone || "Cliente sem nome",
    temNome: Boolean(nome),
    origem: nome ? origem : null,
    fone,
  };
}
export function reais(valor: number | null | undefined) {
  if (typeof valor !== "number" || !Number.isFinite(valor)) return "Total não informado";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Forma escolhida no pedido. Pedido antigo, sem pagamento, vira "—". */
export type PagamentoPedido = {
  forma: string;
  rotulo: string;
  troco_para: number | null;
  troco: number | null;
};

export function textoPagamento(pagamento: PagamentoPedido | null | undefined) {
  const nome = pagamento?.rotulo?.trim() || pagamento?.forma?.trim() || "";
  if (!nome) return "—";
  if (typeof pagamento?.troco !== "number" || !Number.isFinite(pagamento.troco)) return nome;
  return `${nome} · troco ${reais(pagamento.troco)}`;
}

const numero = z.string().regex(/^\d{1,20}$/);
const comFuso = z.string().regex(/^\d{4}-\d{2}-\d{2}T.+(Z|[+-]\d{2}:\d{2})$/);
const alvo = { empresa };
export const pedidoSchema = z.discriminatedUnion("acao", [
  z
    .object({
      ...alvo,
      acao: z.literal("listar"),
      status: z.array(z.enum(STATUS_PEDIDO)).max(8).optional(),
      origem: z.array(z.enum(ORIGENS_PEDIDO)).max(4).optional(),
      unidade: z.string().max(80).optional(),
      modalidade: z.enum(["delivery", "retirada"]).optional(),
      desde: comFuso.optional(),
      ate: comFuso.optional(),
      busca: z.string().trim().min(2).max(100).optional(),
      /** PRIM1: só 1º pedido na empresa (`true`) ou só os demais (`false`). */
      primeiro: z.boolean().optional(),
      cursor: z.number().int().positive().nullable().optional(),
      limite: z.number().int().min(1).max(100).optional(),
    })
    .strict(),
  z
    .object({
      ...alvo,
      acao: z.literal("contagem"),
      /** Contagem do menu: só pedidos reais aguardando a loja (via listagem filtrada). */
      so_reais: z.boolean().optional(),
    })
    .strict(),
  z.object({ ...alvo, acao: z.literal("detalhe"), numero }).strict(),
  z
    .object({
      ...alvo,
      acao: z.literal("voltar"),
      numero,
      /** O status que a tela mostra: se o pedido mudou nesse meio-tempo, nada é desfeito. */
      de: z.enum(["confirmado", "em_preparo", "pronto_retirada", "saiu_entrega", "concluido"]),
    })
    .strict(),
  z
    .object({
      ...alvo,
      acao: z.literal("status"),
      numero,
      status: z.enum(STATUS_PEDIDO),
      motivo: z.string().max(300).optional(),
      previsao_min: z.number().int().optional(),
    })
    .strict(),
]);
export type PedidoEntrada = z.infer<typeof pedidoSchema>;

export type AvisoPedido = {
  status: string;
  em?: string | null;
  erro?: string | null;
  incerto?: boolean;
  pode_reenviar?: boolean;
} | null;
export type ItemPedido = {
  codigo: string;
  nome: string;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
  observacao: string | null;
  alcoolico: boolean;
  /** Escolhas copiadas no pedido (tamanho, adicionais). Ausente em pedido antigo. */
  opcoes?: { grupo?: string | null; opcao?: string | null; quantidade?: number | null }[];
};
export type PedidoLista = {
  id: number;
  numero: string;
  status: StatusPedido;
  modalidade: "delivery" | "retirada" | null;
  unidade: string | null;
  unidade_nome: string | null;
  /** Condição de nascimento do pedido (real / piloto / simulado / teste). */
  origem?: OrigemPedido | string | null;
  /** Canal de entrada do pedido (whatsapp / api). */
  canal?: CanalPedido | string | null;
  cliente: {
    nome: string | null;
    telefone: string | null;
    canal: { id: string; tipo: string; nome: string; icone: string } | null;
    /** Nome atual da conversa, juntado pelo painel (o gateway não atualiza `nome`). */
    nome_exibicao?: string | null;
    nome_origem?: OrigemNome | null;
  };
  conversation_id: string | null;
  numero_itens: number;
  total: number | null;
  previsao_min: number | null;
  criado_em: string;
  atualizado_em: string | null;
  horario: string | null;
  aviso: AvisoPedido;
  /** Ausente em pedido anterior ao pagamento estruturado. */
  pagamento?: PagamentoPedido | null;
  /** Passos que o gateway libera. Opcional na lista para tolerar um gateway anterior. */
  proximos_status?: string[];
  /** Clique errado: o passo de agora pode ser desfeito, voltando para este status. */
  voltar_para?: StatusPedido | null;
  /** PRIM1: 1º pedido do cliente na empresa (null = pedido antigo sem cálculo). */
  primeiro_pedido?: boolean | null;
  /** PRIM1: 1º pedido deste cliente nesta unidade. */
  primeiro_na_unidade?: boolean | null;
};

/** Texto do selo PRIM1 no cartão/detalhe; prioriza o 1º da empresa. */
export function textoSeloPrimeiroPedido(p: {
  primeiro_pedido?: boolean | null;
  primeiro_na_unidade?: boolean | null;
}): string | null {
  if (p.primeiro_pedido === true) return "🆕 1º pedido";
  if (p.primeiro_na_unidade === true) return "1º nesta unidade";
  return null;
}
export type EventoPedido = {
  de: string | null;
  para: string;
  por: string | null;
  origem: string | null;
  em: string;
  motivo: string | null;
  previsao_min: number | null;
  aviso: AvisoPedido;
};
export type PedidoDetalhe = PedidoLista & {
  itens: ItemPedido[];
  subtotal: number | null;
  taxa_entrega: number | null;
  taxa_origem?: "fixa" | "bairro" | "cep" | "frete_gratis" | "a_confirmar" | null;
  frete_gratis?: boolean;
  bairro?: string | null;
  observacao: string | null;
  endereco: string | null;
  motivo: string | null;
  status_descricao: string | null;
  entrega: {
    modalidade: string | null;
    endereco: string | null;
    horario: string | null;
    observacao: string | null;
  } | null;
  proximos_status: string[];
  linha_do_tempo: EventoPedido[];
};
export type ContagemPedidos = {
  aguardando_loja: {
    total: number;
    mais_antigo_em: string | null;
    por_unidade: { unidade: string; nome: string; total: number; mais_antigo_em: string | null }[];
  };
  em_andamento: Record<string, number>;
  avisos_com_falha: number;
};

/**
 * O passo do cartão no quadro: o primeiro avanço que o gateway libera. Recusar e cancelar pedem
 * confirmação e motivo, então ficam só no detalhe.
 */
/** Passos que podem ser desfeitos logo depois: recusa e cancelamento não voltam. */
export function podeDesfazer(
  status: string,
): status is "confirmado" | "em_preparo" | "pronto_retirada" | "saiu_entrega" | "concluido" {
  return ["confirmado", "em_preparo", "pronto_retirada", "saiu_entrega", "concluido"].includes(
    status,
  );
}

export function proximoPasso(proximos: readonly string[] | null | undefined) {
  return (
    acoesPedido(proximos ?? []).find((a) => a.status !== "cancelado" && a.status !== "recusado") ??
    null
  );
}
