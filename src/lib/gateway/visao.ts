/**
 * VIS1: visão por papel — o admin da plataforma tira telas do padrão.
 * Contrato: gateway/docs/ESPEC_VIS1.md.
 */
import type { PapelGateway } from "./tipos";

export const PAPEIS_VISAO = ["gestor", "supervisor", "funcionario"] as const;
export type PapelVisao = (typeof PAPEIS_VISAO)[number];

/** Ids iguais ao menu (src/lib/nav.ts) e ao catálogo do gateway. */
export const IDS_TELA_VISAO = [
  "conversas",
  "contatos",
  "pedidos",
  "visao_vendas",
  "pedidos_ifood",
  "pedidos_99food",
  "operacao",
  "cardapio",
  "unidades",
  "avisos",
  "aparencia",
  "ifood",
  "food99",
  "ifood_financeiro",
  "agentes",
  "comportamento",
  "documentos",
  "simular",
  "canais",
  "chaves_formulario",
  "webhooks_saida",
  "historico",
  "usuarios",
] as const;
export type IdTelaVisao = (typeof IDS_TELA_VISAO)[number];

export type TelaVisao = {
  id: IdTelaVisao | string;
  rotulo: string;
  padrao: PapelVisao[];
};

export type OcultasVisao = Partial<Record<PapelVisao, string[]>>;

export type VisaoEmpresa = {
  telas: TelaVisao[];
  ocultas: OcultasVisao;
  minhas: string[];
  atualizado_por: string | null;
  atualizado_em: string | null;
};

export const AVISO_TELA_OCULTA =
  "Esta tela não está liberada para o seu papel nesta empresa.";

/** Grupos na grade (mesma ordem do menu da empresa). */
export const GRUPOS_VISAO: { nome: string; ids: IdTelaVisao[] }[] = [
  {
    nome: "Atendimento",
    ids: [
      "conversas",
      "contatos",
      "pedidos",
      "visao_vendas",
      "pedidos_ifood",
      "pedidos_99food",
      "operacao",
    ],
  },
  {
    nome: "Loja",
    ids: ["cardapio", "unidades", "avisos", "aparencia", "ifood", "food99", "ifood_financeiro"],
  },
  {
    nome: "Agente",
    ids: ["agentes", "comportamento", "documentos", "simular"],
  },
  {
    nome: "Integrações",
    ids: ["canais", "chaves_formulario", "webhooks_saida"],
  },
  {
    nome: "Gestão",
    ids: ["historico", "usuarios"],
  },
];

export const ROTULO_PAPEL_VISAO: Record<PapelVisao, string> = {
  gestor: "Gestor",
  supervisor: "Supervisor",
  funcionario: "Funcionário",
};

/** A tela está visível para o papel? (não está em ocultas). */
export function telaVisivel(ocultas: OcultasVisao, papel: PapelVisao, id: string): boolean {
  const lista = ocultas[papel];
  return !Array.isArray(lista) || !lista.includes(id);
}

/** Monta o corpo do PUT a partir das caixas (desmarcada = oculta). */
export function ocultasDoRascunho(
  telas: readonly TelaVisao[],
  visivel: Record<PapelVisao, ReadonlySet<string>>,
): OcultasVisao {
  const out: OcultasVisao = {};
  for (const papel of PAPEIS_VISAO) {
    const tiradas: string[] = [];
    for (const t of telas) {
      if (!t.padrao.includes(papel)) continue;
      if (!visivel[papel].has(t.id)) tiradas.push(t.id);
    }
    if (tiradas.length) out[papel] = tiradas.sort();
  }
  return out;
}

/** Rascunho inicial: o que ainda não está em ocultas. */
export function rascunhoDeOcultas(
  telas: readonly TelaVisao[],
  ocultas: OcultasVisao,
): Record<PapelVisao, Set<string>> {
  const out = {
    gestor: new Set<string>(),
    supervisor: new Set<string>(),
    funcionario: new Set<string>(),
  };
  for (const papel of PAPEIS_VISAO) {
    for (const t of telas) {
      if (!t.padrao.includes(papel)) continue;
      if (telaVisivel(ocultas, papel, t.id)) out[papel].add(t.id);
    }
  }
  return out;
}

export function mensagemErroVisao(motivo: string | null | undefined): string | null {
  if (motivo === "papel_invalido") return "Papel inválido na visão.";
  if (motivo === "tela_inexistente") return "Essa tela não existe no catálogo.";
  if (motivo === "fora_do_padrao")
    return "Só dá para tirar telas do padrão deste papel; não dá para liberar tela a mais.";
  if (motivo === "telas_invalidas") return "Lista de telas inválida.";
  if (motivo === "tela_oculta") return AVISO_TELA_OCULTA;
  return null;
}

/** O papel da sessão pode abrir a tela? Plataforma sempre. Falha/ausência = libera (padrão). */
export function podeVerTelaVisao(
  papel: PapelGateway | null | undefined,
  minhas: readonly string[] | null | undefined,
  id: string,
): boolean {
  if (papel === "plataforma") return true;
  if (minhas == null) return true;
  return minhas.includes(id);
}
