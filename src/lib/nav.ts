/** Itens do menu lateral, agrupados para o super admin e para o cliente. */
import type { TelaModulo } from "./gateway/modulos";
import type { PapelGateway } from "./gateway/tipos";
import type { IdTelaVisao } from "./gateway/visao";

export type IconeMenu =
  | "clientes"
  | "equipe"
  | "empresas"
  | "agentes"
  | "canais"
  | "chaves"
  | "documentos"
  | "webhooks"
  | "simular"
  | "conversas"
  | "contatos"
  | "pedidos"
  | "vendas"
  | "ifood"
  | "meta"
  | "food99"
  | "operacao"
  | "modelos"
  | "configuracoes"
  | "unidades"
  | "cardapio"
  | "avisos"
  | "historico"
  | "comportamento"
  | "mapa"
  | "formulario"
  | "aparencia";

export type ItemMenu = {
  to: string;
  label: string;
  grupo: "Atendimento" | "Loja" | "Agente" | "Integrações" | "Gestão";
  icone: IconeMenu;
  /** Papéis no gateway que veem o item; sem a lista, todos veem. */
  papeis?: PapelGateway[];
  /** Só aparece se a empresa tiver essa tela nos módulos em uso (MULTI1-a). */
  tela?: TelaModulo;
  /** VIS1: id da tela na visão por papel; sem id, o item não passa pelo filtro de `minhas`. */
  visao?: IdTelaVisao;
};

const AGENTES_PLATAFORMA: ItemMenu[] = [
  {
    to: "/ia/conversas",
    label: "Conversas",
    grupo: "Atendimento",
    icone: "conversas",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/contatos",
    label: "Contatos",
    grupo: "Atendimento",
    icone: "contatos",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/pedidos",
    label: "Pedidos",
    grupo: "Atendimento",
    icone: "pedidos",
    papeis: ["plataforma"],
    tela: "pedidos",
  },
  {
    to: "/ia/visao-vendas",
    label: "Visão de vendas",
    grupo: "Atendimento",
    icone: "vendas",
    papeis: ["plataforma"],
    tela: "pedidos",
  },
  {
    to: "/ia/pedidos-ifood",
    label: "Pedidos iFood",
    grupo: "Atendimento",
    icone: "ifood",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/pedidos-99food",
    label: "Pedidos 99Food",
    grupo: "Atendimento",
    icone: "food99",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/operacao",
    label: "Operação",
    grupo: "Atendimento",
    icone: "operacao",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/cardapio",
    label: "Cardápio",
    grupo: "Loja",
    icone: "cardapio",
    papeis: ["plataforma"],
    tela: "cardapio",
  },
  {
    to: "/ia/unidades",
    label: "Unidades e horários",
    grupo: "Loja",
    icone: "unidades",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/configuracoes/avisos",
    label: "Avisos de pedido",
    grupo: "Loja",
    icone: "avisos",
    papeis: ["plataforma"],
    tela: "avisos_de_pedido",
  },
  {
    to: "/ia/configuracoes/aparencia",
    label: "Aparência do cardápio",
    grupo: "Loja",
    icone: "aparencia",
    papeis: ["plataforma"],
    tela: "cardapio",
  },
  {
    to: "/ia/configuracoes/ifood",
    label: "iFood (empresa)",
    grupo: "Loja",
    icone: "ifood",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/configuracoes/google-maps",
    label: "Google Maps (frete)",
    grupo: "Loja",
    icone: "mapa",
    papeis: ["plataforma"],
    tela: "pedidos",
  },
  {
    to: "/ia/ifood-financeiro",
    label: "Financeiro iFood",
    grupo: "Loja",
    icone: "ifood",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/agentes",
    label: "Agentes",
    grupo: "Agente",
    icone: "agentes",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/configuracoes/comportamento",
    label: "Comportamento do agente",
    grupo: "Agente",
    icone: "comportamento",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/documentos",
    label: "Documentos",
    grupo: "Agente",
    icone: "documentos",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/simular",
    label: "Simular conversa",
    grupo: "Agente",
    icone: "simular",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/modelos",
    label: "Modelos de agente",
    grupo: "Agente",
    icone: "modelos",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/canais",
    label: "Canais",
    grupo: "Integrações",
    icone: "canais",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/chaves",
    label: "Chaves de API",
    grupo: "Integrações",
    icone: "chaves",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/chaves-formulario",
    label: "Chaves de formulário",
    grupo: "Integrações",
    icone: "formulario",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/webhooks-saida",
    label: "Webhooks de saída",
    grupo: "Integrações",
    icone: "webhooks",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/ifood",
    label: "iFood",
    grupo: "Integrações",
    icone: "ifood",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/meta",
    label: "WhatsApp oficial (Meta)",
    grupo: "Integrações",
    icone: "meta",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/99food",
    label: "99Food",
    grupo: "Integrações",
    icone: "food99",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/empresas",
    label: "Empresas",
    grupo: "Gestão",
    icone: "empresas",
    papeis: ["plataforma"],
  },
  {
    to: "/ia/gestao/alteracoes",
    label: "Histórico de gestão",
    grupo: "Gestão",
    icone: "historico",
    papeis: ["plataforma"],
  },
];

const AGENTES_EMPRESA: ItemMenu[] = [
  {
    to: "/ia/conversas",
    label: "Conversas",
    grupo: "Atendimento",
    icone: "conversas",
    papeis: ["gestor", "supervisor", "funcionario"],
    visao: "conversas",
  },
  {
    to: "/ia/contatos",
    label: "Contatos",
    grupo: "Atendimento",
    icone: "contatos",
    papeis: ["gestor", "supervisor"],
    visao: "contatos",
  },
  {
    to: "/ia/pedidos",
    label: "Pedidos",
    grupo: "Atendimento",
    icone: "pedidos",
    papeis: ["gestor", "supervisor", "funcionario"],
    tela: "pedidos",
    visao: "pedidos",
  },
  {
    to: "/ia/visao-vendas",
    label: "Visão de vendas",
    grupo: "Atendimento",
    icone: "vendas",
    papeis: ["gestor"],
    tela: "pedidos",
    visao: "visao_vendas",
  },
  {
    to: "/ia/pedidos-ifood",
    label: "Pedidos iFood",
    grupo: "Atendimento",
    icone: "ifood",
    papeis: ["gestor"],
    visao: "pedidos_ifood",
  },
  {
    to: "/ia/pedidos-99food",
    label: "Pedidos 99Food",
    grupo: "Atendimento",
    icone: "food99",
    papeis: ["gestor"],
    visao: "pedidos_99food",
  },
  {
    to: "/ia/operacao",
    label: "Operação",
    grupo: "Atendimento",
    icone: "operacao",
    papeis: ["gestor", "supervisor"],
    visao: "operacao",
  },
  {
    to: "/ia/cardapio",
    label: "Cardápio",
    grupo: "Loja",
    icone: "cardapio",
    papeis: ["gestor", "supervisor", "funcionario"],
    tela: "cardapio",
    visao: "cardapio",
  },
  {
    to: "/ia/unidades",
    label: "Unidades e horários",
    grupo: "Loja",
    icone: "unidades",
    papeis: ["gestor", "supervisor"],
    visao: "unidades",
  },
  {
    to: "/ia/configuracoes/avisos",
    label: "Avisos de pedido",
    grupo: "Loja",
    icone: "avisos",
    papeis: ["gestor", "supervisor"],
    tela: "avisos_de_pedido",
    visao: "avisos",
  },
  {
    to: "/ia/configuracoes/aparencia",
    label: "Aparência do cardápio",
    grupo: "Loja",
    icone: "aparencia",
    papeis: ["gestor"],
    tela: "cardapio",
    visao: "aparencia",
  },
  {
    to: "/ia/configuracoes/ifood",
    label: "iFood",
    grupo: "Loja",
    icone: "ifood",
    papeis: ["gestor"],
    visao: "ifood",
  },
  {
    to: "/ia/configuracoes/google-maps",
    label: "Google Maps (frete)",
    grupo: "Loja",
    icone: "mapa",
    papeis: ["gestor", "supervisor"],
    tela: "pedidos",
    visao: "unidades",
  },
  {
    to: "/ia/configuracoes/99food",
    label: "99Food",
    grupo: "Loja",
    icone: "food99",
    papeis: ["gestor"],
    visao: "food99",
  },
  {
    to: "/ia/ifood-financeiro",
    label: "Financeiro iFood",
    grupo: "Loja",
    icone: "ifood",
    papeis: ["gestor"],
    visao: "ifood_financeiro",
  },
  {
    to: "/ia/agentes",
    label: "Agentes",
    grupo: "Agente",
    icone: "agentes",
    papeis: ["gestor", "supervisor"],
    visao: "agentes",
  },
  {
    to: "/ia/configuracoes/comportamento",
    label: "Comportamento do agente",
    grupo: "Agente",
    icone: "comportamento",
    papeis: ["gestor", "supervisor"],
    visao: "comportamento",
  },
  {
    to: "/ia/documentos",
    label: "Documentos",
    grupo: "Agente",
    icone: "documentos",
    papeis: ["gestor"],
    visao: "documentos",
  },
  {
    to: "/ia/simular",
    label: "Simular conversa",
    grupo: "Agente",
    icone: "simular",
    papeis: ["gestor", "supervisor"],
    visao: "simular",
  },
  {
    to: "/ia/canais",
    label: "Canais",
    grupo: "Integrações",
    icone: "canais",
    papeis: ["gestor"],
    visao: "canais",
  },
  {
    to: "/ia/chaves-formulario",
    label: "Chaves de formulário",
    grupo: "Integrações",
    icone: "formulario",
    papeis: ["gestor"],
    visao: "chaves_formulario",
  },
  {
    to: "/ia/webhooks-saida",
    label: "Webhooks de saída",
    grupo: "Integrações",
    icone: "webhooks",
    papeis: ["gestor"],
    visao: "webhooks_saida",
  },
  {
    to: "/ia/gestao/alteracoes",
    label: "Histórico de gestão",
    grupo: "Gestão",
    icone: "historico",
    papeis: ["gestor", "supervisor"],
    visao: "historico",
  },
];

/** O super admin começa pelos clientes; a empresa, pelo atendimento do dia. */
const primeiroGestao = (itens: ItemMenu[]) => [
  ...itens.filter((item) => item.grupo === "Gestão"),
  ...itens.filter((item) => item.grupo !== "Gestão"),
];

export const ADMIN_NAV: ItemMenu[] = primeiroGestao([
  { to: "/admin", label: "Clientes", grupo: "Gestão", icone: "clientes" },
  {
    to: "/admin/usuarios",
    label: "Usuários",
    grupo: "Gestão",
    icone: "equipe",
    papeis: ["plataforma"],
  },
  {
    to: "/equipe",
    label: "Usuários da empresa",
    grupo: "Gestão",
    icone: "equipe",
    papeis: ["plataforma"],
  },
  {
    to: "/admin/configuracoes",
    label: "Configurações",
    grupo: "Gestão",
    icone: "configuracoes",
  },
  ...AGENTES_PLATAFORMA,
]);

export const TENANT_NAV: ItemMenu[] = [
  ...AGENTES_EMPRESA,
  {
    to: "/equipe",
    label: "Usuários",
    grupo: "Gestão",
    icone: "equipe",
    papeis: ["gestor", "supervisor"],
    visao: "usuarios",
  },
];

/** Menu conforme o papel no gateway (a proteção real é a do servidor). */
export function filtrarMenu(itens: ItemMenu[], papel: PapelGateway | null | undefined) {
  return itens.filter((item) => !item.papeis || (papel != null && item.papeis.includes(papel)));
}

/**
 * Esconde Cardápio/Pedidos/Avisos quando o módulo correspondente não está em uso.
 * `null`/`undefined` = ainda sem resposta: mantém itens com `tela` (não esconde).
 * Array (mesmo vazio) = resposta chegou: só libera o que estiver na lista.
 */
export function filtrarMenuPorTelas(
  itens: ItemMenu[],
  telas: readonly string[] | null | undefined,
) {
  if (telas == null) return itens;
  const liberadas = new Set(telas);
  return itens.filter((item) => !item.tela || liberadas.has(item.tela));
}

/**
 * VIS1: além do papel, só mostra itens cujo `visao` está em `minhas`.
 * `null`/`undefined` = falha ou ainda carregando: não esconde nada a mais.
 * Plataforma não usa este filtro (vê o menu completo).
 */
export function filtrarMenuPorVisao(
  itens: ItemMenu[],
  minhas: readonly string[] | null | undefined,
) {
  if (minhas == null) return itens;
  const liberadas = new Set(minhas);
  return itens.filter((item) => !item.visao || liberadas.has(item.visao));
}

/** Mantém a ordem em que os grupos aparecem na lista. */
export function agruparMenu(itens: ItemMenu[]) {
  const grupos: { nome: ItemMenu["grupo"]; itens: ItemMenu[] }[] = [];
  for (const item of itens) {
    const existente = grupos.find((grupo) => grupo.nome === item.grupo);
    if (existente) existente.itens.push(item);
    else grupos.push({ nome: item.grupo, itens: [item] });
  }
  return grupos;
}
