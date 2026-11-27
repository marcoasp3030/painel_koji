// Executar: bun test src/lib/gateway
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { criarClienteGateway, lerTentarApos, type MetodoGateway } from "./cliente.server";
import { GatewayErro } from "./erros";
import {
  AcessoNegado,
  autorizar,
  criarModuloGateway,
  resolverTenant,
  type PerfilGateway,
} from "./modulo.server";
import { agentesOcultos, exigirConversaVisivel } from "./ocultos";

const CHAVE = "chave-de-teste-nao-usar-0123456789";
const CHAVE_PLATAFORMA = "chave-plataforma-teste-nao-usar-9876543210";
const URL_BASE = "http://luxbrain-gateway:8000/admin/v1";

type Chamada = { url: URL; init: RequestInit };

function fetchFalso(respostas: Response[] = []) {
  const chamadas: Chamada[] = [];
  const fn = (async (url: URL, init: RequestInit) => {
    chamadas.push({ url, init });
    return respostas.shift() ?? Response.json({ itens: [] });
  }) as unknown as typeof fetch;
  return { fn, chamadas };
}

const vinculo = (admin: boolean, ativo = true) => [{ gatewayTenantId: "bykoji", ativo, admin }];

const PERFIS: Record<string, PerfilGateway> = {
  plataforma: { userId: "u-p", email: "admin@luxbrain.local", superAdmin: true, vinculos: [] },
  adminA: { userId: "u-a", email: "ana@koji.com", superAdmin: false, vinculos: vinculo(true) },
  membroA: { userId: "u-m", email: "beto@koji.com", superAdmin: false, vinculos: vinculo(false) },
  semVinculo: { userId: "u-x", email: "x@luxbrain.com", superAdmin: false, vinculos: [] },
  suspenso: {
    userId: "u-s",
    email: "s@koji.com",
    superAdmin: false,
    vinculos: vinculo(true, false),
  },
};

function montar(respostas?: Response[]) {
  const rede = fetchFalso(respostas);
  const bloqueios: { solicitado: string | null; motivo: string }[] = [];
  const modulo = criarModuloGateway({
    cliente: criarClienteGateway({
      url: URL_BASE,
      chave: CHAVE,
      chavePlataforma: CHAVE_PLATAFORMA,
      fetch: rede.fn,
      esperar: async () => undefined,
    }),
    carregarPerfil: async ({ userId }) => PERFIS[userId]!,
    registrarBloqueio: async (_perfil, solicitado, motivo) => {
      bloqueios.push({ solicitado, motivo });
    },
  });
  return { modulo, rede, bloqueios };
}

async function tenantDe(papel: string, solicitado?: string) {
  const ctx = montar();
  const sessao = await ctx.modulo.sessao({ userId: papel, email: null });
  return {
    ...ctx,
    t: await sessao.tenant(solicitado ?? (papel === "plataforma" ? "bykoji" : null)),
  };
}

type Op = [MetodoGateway, string[], unknown?];

// Todas as rotas de tenant que o painel usa.
const ROTAS_DO_TENANT: Op[] = [
  ["GET", []],
  ["PATCH", [], { nome: "x" }],
  ["GET", ["config"]],
  ["PUT", ["config"], {}],
  ["GET", ["agentes"]],
  ["POST", ["agentes"], { modelo_id: "m", nome: "n" }],
  ["PATCH", ["agentes", "ag_1"], { fallback: "x" }],
  ["POST", ["agentes", "ag_1", "testar"]],
  ["POST", ["agentes", "ag_1", "simular"], {}],
  ["GET", ["agentes", "ag_1", "capacidades"]],
  ["POST", ["agentes", "ag_1", "simular-documento"], { identificador: "teste" }],
  ["GET", ["agentes", "ag_1", "imagem-boas-vindas"]],
  ["GET", ["agentes", "ag_1", "imagem-boas-vindas", "arquivo"]],
  ["PUT", ["agentes", "ag_1", "imagem-boas-vindas"], { conteudo: "QUJD" }],
  ["DELETE", ["agentes", "ag_1", "imagem-boas-vindas"]],
  ["GET", ["agentes", "ag_1", "roteiro"]],
  ["PUT", ["agentes", "ag_1", "roteiro"], { ativo: true, inicio: "principal", menus: {}, texto_livre: "repetir", cabecalho_atendente: true }],
  ["DELETE", ["agentes", "ag_1", "roteiro"]],
  ["GET", ["canais"]],
  ["POST", ["canais"], {}],
  ["PATCH", ["canais", "can_1"], { ativo: true }],
  ["GET", ["canais", "can_1", "meta"]],
  ["POST", ["canais", "can_1", "rotacionar-segredo"]],
  ["DELETE", ["canais", "can_1"], { confirmacao: "Canal" }],
  ["GET", ["api-keys"]],
  ["POST", ["api-keys"], {}],
  ["DELETE", ["api-keys", "key_1"]],
  ["GET", ["anexos"]],
  ["GET", ["anexos", "anx_1"]],
  ["GET", ["anexos", "anx_1", "texto"]],
  ["GET", ["anexos", "anx_1", "original"]],
  ["DELETE", ["anexos", "anx_1"]],
  ["GET", ["lotes"]],
  ["POST", ["agentes", "ag_1", "lotes"], { nome: "Fretes" }],
  ["GET", ["lotes", "lot_1"]],
  ["POST", ["lotes", "lot_1", "arquivos"]],
  ["GET", ["lotes", "lot_1", "arquivos"]],
  ["GET", ["lotes", "lot_1", "notas"]],
  ["POST", ["lotes", "lot_1", "fechar"]],
  ["DELETE", ["lotes", "lot_1"]],
  ["GET", ["chaves-formulario"]],
  ["POST", ["chaves-formulario"], { nome: "Site", agente_id: "ag_1" }],
  ["DELETE", ["chaves-formulario", "key_1"]],
  ["GET", ["webhooks-saida"]],
  [
    "POST",
    ["webhooks-saida"],
    { url: "https://x.example/h", eventos: ["pedido.criado"], ativo: true },
  ],
  ["PATCH", ["webhooks-saida", "wh_1"], { ativo: false }],
  ["DELETE", ["webhooks-saida", "wh_1"]],
  ["GET", ["conversas", "c", "follow-ups"]],
  ["POST", ["conversas", "c", "follow-ups", "cancelar"], { motivo: "painel" }],
  ["GET", ["contatos"]],
  ["GET", ["contatos-bloqueados"]],
  ["POST", ["contatos", "ct_1", "bloquear"], { motivo: "spam" }],
  ["POST", ["contatos", "ct_1", "desbloquear"]],
  ["GET", ["contatos", "ct_1", "exportar"]],
  ["DELETE", ["contatos", "ct_1"], { confirmacao: "5511999999999" }],
  ["GET", ["contatos", "ct_1", "opt-out-follow-up"]],
  ["DELETE", ["contatos", "ct_1", "opt-out-follow-up"]],
  ["GET", ["consumo"]],
  ["GET", ["unidades"]],
  ["POST", ["unidades"], { nome: "Loja" }],
  ["GET", ["conversas"]],
  ["GET", ["conversas", "bykoji:can_1:marco", "mensagens"]],
  ["POST", ["conversas", "bykoji:can_1:marco", "assumir"], { minutos: 60 }],
  ["PATCH", ["contatos", "ct_1"], { nome: "Ana" }],
  ["GET", ["atendimento"]],
  ["PUT", ["agentes", "ag_1", "atendimento", "rascunho"], { baseado_em: 0 }],
  ["GET", ["pedidos"]],
  ["GET", ["pedidos", "contagem"]],
  ["GET", ["pedidos", "59859"]],
  ["POST", ["pedidos", "59859", "status"], { status: "confirmado" }],
  ["POST", ["pedidos", "59859", "excluir"], { motivo: "duplicado" }],
  ["POST", ["ifood", "pedidos", "ord-1", "excluir"], { motivo: "duplicado" }],
  ["POST", ["99food", "pedidos", "99", "excluir"], { motivo: "duplicado" }],
  ["POST", ["conversas", "c", "excluir"]],
];

let erros: unknown[][] = [];
const consoleErroOriginal = console.error;
beforeEach(() => {
  erros = [];
  console.error = (...args: unknown[]) => {
    erros.push(args);
  };
});
afterEach(() => {
  console.error = consoleErroOriginal;
});

type Chamavel = {
  chamar: (
    metodo: MetodoGateway,
    partes: string[],
    opcoes: { corpo?: unknown },
  ) => Promise<unknown>;
};

async function recusada(t: Chamavel, [metodo, partes, corpo]: Op) {
  const erro = await t.chamar(metodo, partes, corpo === undefined ? {} : { corpo }).then(
    () => null,
    (e: unknown) => e,
  );
  return erro instanceof AcessoNegado ? erro : null;
}

describe("acesso entre empresas", () => {
  test("usuário da empresa A não acessa o tenant B por nenhuma rota", async () => {
    for (const papel of ["adminA", "membroA"]) {
      const { modulo, rede, bloqueios } = montar();
      const sessao = await modulo.sessao({ userId: papel, email: null });
      for (const [metodo, partes] of ROTAS_DO_TENANT) {
        await expect(
          sessao.tenant("postman_teste").then((t) => t.chamar(metodo, partes)),
        ).rejects.toBeInstanceOf(AcessoNegado);
      }
      expect(rede.chamadas).toHaveLength(0);
      expect(bloqueios.every((b) => b.solicitado === "postman_teste")).toBe(true);
    }
  });

  test("usuário de empresa não usa rotas globais", async () => {
    for (const papel of ["adminA", "membroA"]) {
      const { modulo, rede } = montar();
      const sessao = await modulo.sessao({ userId: papel, email: null });
      await expect(sessao.plataforma()).rejects.toBeInstanceOf(AcessoNegado);
      expect(rede.chamadas).toHaveLength(0);
    }
  });

  test("usuário da empresa A usa o próprio tenant, com ou sem pedir", async () => {
    const { modulo, rede } = montar();
    const sessao = await modulo.sessao({ userId: "membroA", email: null });
    await (await sessao.tenant()).chamar("GET", ["conversas"]);
    await (await sessao.tenant("bykoji")).chamar("GET", ["conversas"]);
    expect(rede.chamadas.map((c) => c.url.pathname)).toEqual([
      "/admin/v1/tenants/bykoji/conversas",
      "/admin/v1/tenants/bykoji/conversas",
    ]);
  });

  test("usuário sem vínculo é recusado", async () => {
    const { modulo, rede, bloqueios } = montar();
    const sessao = await modulo.sessao({ userId: "semVinculo", email: null });
    await expect(sessao.tenant()).rejects.toBeInstanceOf(AcessoNegado);
    await expect(sessao.tenant("bykoji")).rejects.toBeInstanceOf(AcessoNegado);
    expect(rede.chamadas).toHaveLength(0);
    expect(bloqueios.map((b) => b.solicitado)).toEqual([null, "bykoji"]);
  });

  test("empresa suspensa no painel é recusada", async () => {
    const { modulo, rede } = montar();
    const sessao = await modulo.sessao({ userId: "suspenso", email: null });
    await expect(sessao.tenant("bykoji")).rejects.toBeInstanceOf(AcessoNegado);
    expect(rede.chamadas).toHaveLength(0);
  });

  test("admin precisa escolher a empresa", async () => {
    const { modulo } = montar();
    const sessao = await modulo.sessao({ userId: "plataforma", email: null });
    await expect(sessao.tenant()).rejects.toBeInstanceOf(AcessoNegado);
  });

  test("tenant com formato inválido é recusado até para o admin", async () => {
    const { modulo, rede } = montar();
    const sessao = await modulo.sessao({ userId: "plataforma", email: null });
    for (const id of ["bykoji/../x", "../tenants", "BYKOJI", "ab", "bykoji%2fx"]) {
      await expect(sessao.tenant(id)).rejects.toBeInstanceOf(AcessoNegado);
    }
    expect(rede.chamadas).toHaveLength(0);
  });
});

describe("papéis", () => {
  test("admin da plataforma: tudo, inclusive send_mode e skyone_*", async () => {
    const { t, rede, bloqueios } = await tenantDe("plataforma", "postman_teste");
    for (const op of ROTAS_DO_TENANT) expect(await recusada(t, op)).toBeNull();
    const corpo = {
      send_mode: "dry",
      skyone_webhook_url: "https://x.example/f",
      provedor: "skyone",
    };
    expect(await recusada(t, ["PATCH", ["agentes", "ag_1"], corpo])).toBeNull();
    expect(rede.chamadas).toHaveLength(ROTAS_DO_TENANT.length + 1);
    expect(rede.chamadas.at(-1)!.init.body).toBe(JSON.stringify(corpo));
    expect(bloqueios).toHaveLength(0);
  });

  test("admin da empresa não altera send_mode nem skyone_webhook_url", async () => {
    const { t, rede, bloqueios } = await tenantDe("adminA");
    for (const corpo of [
      { send_mode: "live" },
      { skyone_webhook_url: "https://x.example/f" },
      { fallback: "ok", send_mode: "dry" },
    ]) {
      const erro = await recusada(t, ["PATCH", ["agentes", "ag_1"], corpo]);
      expect(erro).not.toBeNull();
      expect(erro!.message).toContain(Object.keys(corpo).at(-1)!);
      expect(erro!.message).toContain("Campos permitidos");
    }
    expect(rede.chamadas).toHaveLength(0);
    expect(bloqueios).toHaveLength(3);
  });

  test("admin da empresa: demais campos e ações proibidos", async () => {
    const { t, rede } = await tenantDe("adminA");
    const proibidas: Op[] = [
      ["PATCH", ["agentes", "ag_1"], { provedor: "skyone" }],
      ["PATCH", ["agentes", "ag_1"], { agente_mode: "live" }],
      ["PATCH", ["agentes", "ag_1"], { timeout_s: 30 }],
      ["PATCH", ["agentes", "ag_1"], { instrucoes_agente: "x" }],
      ["PATCH", ["agentes", "ag_1"], { skyone_auth: "x", skyone_auth_usuario: "y" }],
      ["PATCH", ["agentes", "ag_1"], { aviso_demora: "Um instante" }],
      ["PATCH", ["agentes", "ag_1"], { fallback: "Tente de novo" }],
      ["PATCH", ["agentes", "ag_1"], { modo_piloto: true }],
      ["PATCH", ["agentes", "ag_1"], { contatos_permitidos: ["5511999999999"] }],
      ["PATCH", ["agentes", "ag_1"], { debounce_s: 4 }],
      ["PATCH", ["agentes", "ag_1"], { max_wait_s: 12 }],
      ["PATCH", ["agentes", "ag_1"], { pause_minutes: 60 }],
      ["PATCH", ["agentes", "ag_1"], { slow_notice_s: 15 }],
      ["PATCH", ["agentes", "ag_1"], { alerta_telefone: "5511988887777" }],
      ["PATCH", ["agentes", "ag_1"], { nome: "Outro" }],
      ["PATCH", ["agentes", "ag_1"], { status: "rascunho" }],
      ["PATCH", ["agentes", "ag_1"], null],
      ["POST", ["agentes", "ag_1", "testar"], { usar_provedor_real: true }],
      ["POST", ["agentes"], { modelo_id: "m", nome: "n" }],
      // META1-a: gestor cria canal (UI restringe a tipo meta); rotacionar/excluir seguem só plataforma.
      ["POST", ["canais", "can_1", "rotacionar-segredo"]],
      ["DELETE", ["canais", "can_1"], { confirmacao: "Canal" }],
      ["GET", ["api-keys"]],
      ["POST", ["api-keys"], { nome: "k" }],
      ["DELETE", ["api-keys", "key_1"]],
      ["PATCH", [], { status: "suspenso" }],
      ["PUT", ["config"], { send_mode: "live" }],
      ["POST", ["chaves-formulario"], { nome: "Site", agente_id: "ag_1", outro: true }],
      ["POST", ["agentes", "ag_1", "simular-documento"], { identificador: "teste", base64: "qq" }],
    ];
    for (const op of proibidas) {
      expect({ op, recusada: Boolean(await recusada(t, op)) }).toEqual({ op, recusada: true });
    }
    expect(rede.chamadas).toHaveLength(0);
  });

  test("admin da empresa: campos permitidos, unidades, testar, simular, canais, consumo e conversas", async () => {
    const { t, rede } = await tenantDe("adminA");
    const permitidas: Op[] = [
      ["PATCH", ["agentes", "ag_1"], { status: "pausado" }],
      ["PATCH", ["agentes", "ag_1"], { status: "ativo" }],
      ["GET", ["agentes"]],
      ["GET", ["agentes", "ag_1"]],
      ["POST", ["agentes", "ag_1", "testar"]],
      [
        "POST",
        ["agentes", "ag_1", "simular"],
        { canal_id: "can_1", identificador: "a", texto: "oi" },
      ],
      ["GET", ["agentes", "ag_1", "capacidades"]],
      [
        "POST",
        ["agentes", "ag_1", "simular-documento"],
        { identificador: "teste", canal_id: "can_1", mensagem: "segue o boleto" },
      ],
      ["GET", ["agentes", "ag_1", "imagem-boas-vindas"]],
      ["GET", ["agentes", "ag_1", "imagem-boas-vindas", "arquivo"]],
      ["PUT", ["agentes", "ag_1", "imagem-boas-vindas"], { conteudo: "iVBORw0KGgo=" }],
      ["DELETE", ["agentes", "ag_1", "imagem-boas-vindas"]],
      ["GET", ["agentes", "ag_1", "roteiro"]],
      [
        "PUT",
        ["agentes", "ag_1", "roteiro"],
        {
          ativo: true,
          inicio: "principal",
          menus: { principal: { texto: "Oi", opcoes: [{ rotulo: "X", acao: "encerrar", texto: "tchau" }] } },
          texto_livre: "repetir",
          cabecalho_atendente: true,
        },
      ],
      ["DELETE", ["agentes", "ag_1", "roteiro"]],
      ["GET", ["canais"]],
      ["GET", ["canais", "can_1"]],
      ["GET", ["canais", "can_1", "meta"]],
      ["POST", ["canais"], { tipo: "meta", nome: "WA", agente_id: "ag_1", publico: "clientes", ativo: false, credenciais: { phone_number_id: "1", waba_id: "2", token: "x".repeat(20) } }],
      ["PATCH", ["canais", "can_1"], { ativo: true }],
      ["GET", ["consumo"]],
      ["GET", []],
      ["GET", ["unidades"]],
      ["POST", ["unidades"], { nome: "Loja" }],
      ["GET", ["unidades", "uni_1"]],
      ["PATCH", ["unidades", "uni_1"], { horarios: { seg: [["11:00", "15:00"]] } }],
      ["DELETE", ["unidades", "uni_1"]],
      ["GET", ["conversas"]],
      ["GET", ["conversas", "c", "mensagens"]],
      ["POST", ["conversas", "c", "assumir"]],
      ["POST", ["conversas", "c", "devolver"]],
      ["POST", ["conversas", "c", "mensagens"], { texto: "Olá" }],
      ["GET", ["contatos"]],
      ["GET", ["contatos-bloqueados"]],
      ["POST", ["contatos", "ct_1", "bloquear"], { motivo: "spam" }],
      ["POST", ["contatos", "ct_1", "desbloquear"]],
      ["GET", ["eventos"]],
      ["GET", ["eventos", "cursor"]],
      ["GET", ["modulos"]],
      ["GET", ["agentes", "ag_1", "modulos"]],
      ["PATCH", ["agentes", "ag_1"], { modulos_ligados: ["catalogo", "pedidos"] }],
      ["PATCH", ["agentes", "ag_1"], { modulos_ligados: null }],
      ["PATCH", ["agentes", "ag_1"], { enviar_link_cardapio: "off" }],
      ["PATCH", ["agentes", "ag_1"], { enviar_link_cardapio: "on" }],
      ["PATCH", ["agentes", "ag_1"], { enviar_link_cardapio: "proprio" }],
      [
        "PATCH",
        ["agentes", "ag_1"],
        { link_cardapio_proprio: "https://cardapio.exemplo.test/x" },
      ],
      ["POST", ["canais", "can_1", "webhook"]],
      ["GET", ["pedidos"]],
      ["GET", ["pedidos", "contagem"]],
      ["GET", ["pedidos", "indicadores"]],
      ["GET", ["pedidos", "59859"]],
      ["POST", ["pedidos", "59859", "status"], { status: "confirmado" }],
      ["POST", ["pedidos", "59859", "excluir"], { motivo: "duplicado no painel" }],
      ["POST", ["conversas", "c", "excluir"]],
      ["GET", ["ifood", "lojas"]],
      ["POST", ["ifood", "lojas", "loja-a-1", "conferir"]],
      ["GET", ["ifood", "pedidos"]],
      ["GET", ["ifood", "pedidos", "ord-1"]],
      ["POST", ["ifood", "pedidos", "atualizar"]],
      ["POST", ["ifood", "pedidos", "ord-1", "excluir"], { motivo: "duplicado no painel" }],
      ["POST", ["99food", "pedidos", "99", "excluir"], { motivo: "duplicado no painel" }],
      ["GET", ["ifood", "financeiro"]],
      ["POST", ["ifood", "financeiro", "atualizar"]],
      ["GET", ["anexos"]],
      ["DELETE", ["anexos", "anx_1"]],
      ["GET", ["lotes"]],
      ["POST", ["agentes", "ag_1", "lotes"], { nome: "Fretes" }],
      ["GET", ["lotes", "lot_abc"]],
      ["POST", ["lotes", "lot_abc", "arquivos"]],
      ["GET", ["lotes", "lot_abc", "arquivos"]],
      ["GET", ["lotes", "lot_abc", "notas"]],
      ["POST", ["lotes", "lot_abc", "fechar"]],
      ["DELETE", ["lotes", "lot_abc"]],
      [
        "POST",
        ["chaves-formulario"],
        {
          nome: "Site",
          agente_id: "ag_1",
          limite_por_minuto: 10,
          origens: ["https://loja.exemplo.com.br"],
        },
      ],
      ["DELETE", ["chaves-formulario", "key_1"]],
      ["GET", ["webhooks-saida"]],
      [
        "POST",
        ["webhooks-saida"],
        {
          url: "https://hooks.exemplo.com.br/luxbrain",
          eventos: ["documento.pronto", "follow_up.agendado"],
          ativo: true,
        },
      ],
      ["GET", ["conversas", "c", "follow-ups"]],
      ["POST", ["conversas", "c", "follow-ups", "cancelar"], { motivo: "painel" }],
      ["DELETE", ["contatos", "ct_1", "opt-out-follow-up"], { motivo: "Pedido do cliente" }],
      ["POST", ["webhooks-saida", "wh_1", "rotacionar-segredo"]],
    ];
    for (const op of permitidas) {
      expect({ op, recusada: Boolean(await recusada(t, op)) }).toEqual({ op, recusada: false });
    }
    expect(rede.chamadas).toHaveLength(permitidas.length);
  });

  test("funcionário não altera agente, canal, documento nem cancela follow-up", async () => {
    const { t, rede } = await tenantDe("membroA");
    const proibidas: Op[] = [
      ["PATCH", ["agentes", "ag_1"], { fallback: "x" }],
      ["PATCH", ["agentes", "ag_1"], { status: "pausado" }],
      ["POST", ["agentes", "ag_1", "testar"]],
      ["POST", ["agentes", "ag_1", "simular"], {}],
      ["GET", ["agentes", "ag_1", "capacidades"]],
      ["POST", ["agentes", "ag_1", "simular-documento"], { identificador: "teste" }],
      ["GET", ["agentes", "ag_1", "imagem-boas-vindas"]],
      ["PUT", ["agentes", "ag_1", "imagem-boas-vindas"], { conteudo: "QUJD" }],
      ["DELETE", ["agentes", "ag_1", "imagem-boas-vindas"]],
      ["GET", ["agentes", "ag_1", "roteiro"]],
      ["PUT", ["agentes", "ag_1", "roteiro"], { ativo: true, inicio: "a", menus: {}, texto_livre: "repetir", cabecalho_atendente: false }],
      ["DELETE", ["agentes", "ag_1", "roteiro"]],
      ["GET", ["contatos"]],
      ["GET", ["contatos-bloqueados"]],
      ["POST", ["contatos", "ct_1", "bloquear"], { motivo: "x" }],
      ["POST", ["contatos", "ct_1", "desbloquear"]],
      ["GET", ["agentes"]],
      ["POST", ["unidades"], { nome: "Loja" }],
      ["POST", ["canais"], {}],
      ["GET", ["api-keys"]],
      ["POST", ["chaves-formulario"], { nome: "Site", agente_id: "ag_1" }],
      ["DELETE", ["chaves-formulario", "key_1"]],
      ["DELETE", ["anexos", "anx_1"]],
      ["GET", ["webhooks-saida"]],
      [
        "POST",
        ["webhooks-saida"],
        { url: "https://x.example/h", eventos: ["pedido.criado"], ativo: true },
      ],
      ["POST", ["webhooks-saida", "wh_1", "rotacionar-segredo"]],
      ["DELETE", ["contatos", "ct_1", "opt-out-follow-up"]],
      ["PUT", ["pedidos", "avisos", "confirmado"], { texto: "x" }],
      ["GET", ["pedidos", "indicadores"]],
      ["GET", ["ifood", "lojas"]],
      ["POST", ["ifood", "lojas", "loja-a-1", "conferir"]],
      ["GET", ["ifood", "pedidos"]],
      ["GET", ["ifood", "pedidos", "ord-1"]],
      ["POST", ["ifood", "pedidos", "atualizar"]],
      ["POST", ["pedidos", "59859", "excluir"], { motivo: "teste" }],
      ["POST", ["ifood", "pedidos", "ord-1", "excluir"], { motivo: "teste" }],
      ["POST", ["99food", "pedidos", "99", "excluir"], { motivo: "teste" }],
      ["POST", ["conversas", "c", "excluir"]],
      ["GET", ["ifood", "financeiro"]],
      ["POST", ["ifood", "financeiro", "atualizar"]],
    ];
    for (const op of proibidas) {
      expect({ op, recusada: Boolean(await recusada(t, op)) }).toEqual({ op, recusada: true });
    }
    expect(rede.chamadas).toHaveLength(0);
  });

  test("funcionário lê conversas, pedidos e unidades da própria lista", async () => {
    const { t, rede } = await tenantDe("membroA");
    const permitidas: Op[] = [
      ["GET", []],
      ["GET", ["conversas"]],
      ["GET", ["conversas", "c", "mensagens"]],
      ["POST", ["conversas", "c", "assumir"], { minutos: 30 }],
      ["POST", ["conversas", "c", "mensagens"], { texto: "Olá" }],
      ["GET", ["eventos"]],
      ["GET", ["eventos", "cursor"]],
      ["GET", ["pedidos"]],
      ["GET", ["pedidos", "contagem"]],
      ["POST", ["pedidos", "59859", "status"], { status: "em_preparo", previsao_min: 40 }],
      ["PATCH", ["contatos", "ct_1"], { nome: "Ana Paula" }],
      ["PATCH", ["contatos", "ct_1"], { nome: null }],
      ["GET", ["unidades"]],
      ["GET", ["conversas", "c", "follow-ups"]],
    ];
    for (const op of permitidas) {
      expect({ op, recusada: Boolean(await recusada(t, op)) }).toEqual({ op, recusada: false });
    }
    expect(rede.chamadas).toHaveLength(permitidas.length);
    // O histórico de gestão começa em supervisor, como no gateway.
    expect(await recusada(t, ["GET", ["gestao", "alteracoes"]])).toBeTruthy();
    expect(rede.chamadas).toHaveLength(permitidas.length);
  });

  test("comportamento do agente: só admin escreve, com as chaves do contrato", async () => {
    const escritas: Op[] = [
      ["PUT", ["atendimento", "rascunho"], { baseado_em: 0, perfil: { tom: "formal" } }],
      ["DELETE", ["agentes", "ag_1", "atendimento", "rascunho"]],
      ["POST", ["atendimento", "publicar"], { baseado_em: 0, nota: "n", confirmar_avisos: true }],
      ["POST", ["agentes", "ag_1", "atendimento", "versoes", "2", "restaurar"], { nota: "n" }],
    ];
    const membro = await tenantDe("membroA");
    for (const op of escritas)
      expect({ op, recusada: Boolean(await recusada(membro.t, op)) }).toEqual({
        op,
        recusada: true,
      });
    expect(membro.rede.chamadas).toHaveLength(0);
    const admin = await tenantDe("adminA");
    for (const op of escritas)
      expect({ op, recusada: Boolean(await recusada(admin.t, op)) }).toEqual({
        op,
        recusada: false,
      });
    const extras: Op[] = [
      ["PUT", ["atendimento", "rascunho"], { baseado_em: 0, instrucoes_agente: "x" }],
      ["POST", ["atendimento", "publicar"], { baseado_em: 0, forcar: true }],
      ["POST", ["atendimento", "previa"], { fonte: "rascunho", extra: 1 }],
    ];
    for (const op of extras)
      expect({ op, recusada: Boolean(await recusada(admin.t, op)) }).toEqual({
        op,
        recusada: true,
      });
  });

  test("nome do contato: só a chave nome, texto ou null", async () => {
    for (const papel of ["adminA", "membroA"]) {
      const { t, rede } = await tenantDe(papel);
      const recusadas: Op[] = [
        ["PATCH", ["contatos", "ct_1"]],
        ["PATCH", ["contatos", "ct_1"], {}],
        ["PATCH", ["contatos", "ct_1"], { nome: 5 }],
        ["PATCH", ["contatos", "ct_1"], { nome: "Ana", telefone: "1" }],
        ["PATCH", ["contatos", "ct_1"], { email: "a@b.c" }],
        ["POST", ["contatos", "ct_1", "anonimizar"], { confirmacao: "x" }],
      ];
      for (const op of recusadas) {
        expect({ op, recusada: Boolean(await recusada(t, op)) }).toEqual({ op, recusada: true });
      }
      expect(rede.chamadas).toHaveLength(0);
    }
  });
});

describe("cliente HTTP", () => {
  test("envia Bearer, X-Actor do usuário logado e codifica segmentos", async () => {
    const { modulo, rede } = montar();
    const sessao = await modulo.sessao({ userId: "plataforma", email: null });
    await (
      await sessao.tenant("bykoji")
    ).chamar("GET", ["conversas", "bykoji:can_1:a/b", "mensagens"]);
    const { url, init } = rede.chamadas[0]!;
    const cab = init.headers as Record<string, string>;
    expect(cab["Authorization"]).toBe(`Bearer ${CHAVE_PLATAFORMA}`);
    expect(cab["X-Unidades"]).toBe("*");
    expect(cab["X-Role"]).toBe("plataforma");
    expect(cab["X-Actor"]).toBe("admin@luxbrain.local");
    expect(cab["X-Tenant-Scope"]).toBeUndefined();
    expect(url.pathname).toBe(
      "/admin/v1/tenants/bykoji/conversas/bykoji%3Acan_1%3Aa%2Fb/mensagens",
    );
  });

  test("MULTI1-a: admin e membro enviam X-Tenant-Scope da sessão, nunca de outra empresa", async () => {
    for (const papel of ["adminA", "membroA"] as const) {
      const { t, rede, bloqueios } = await tenantDe(papel);
      await t.chamar("GET", ["conversas"]);
      const cab = rede.chamadas[0]!.init.headers as Record<string, string>;
      expect(cab["X-Tenant-Scope"]).toBe("bykoji");
      expect(cab["X-Role"]).toBe(papel === "adminA" ? "gestor" : "funcionario");
      expect(cab["X-Unidades"]).toBe(papel === "adminA" ? "*" : "centro");
      expect(bloqueios).toHaveLength(0);
    }
    const { modulo, rede, bloqueios } = montar();
    const sessao = await modulo.sessao({ userId: "adminA", email: null });
    await expect(sessao.tenant("outra")).rejects.toThrow(/outra empresa/);
    expect(rede.chamadas).toHaveLength(0);
    expect(bloqueios.some((b) => b.solicitado === "outra")).toBe(true);
  });

  test("interpreta o envelope {erro}", async () => {
    const { modulo } = montar([
      Response.json(
        {
          erro: { codigo: "CONFLICT", mensagem: "A operação conflita.", detalhes: { campo: "id" } },
        },
        { status: 409 },
      ),
    ]);
    const t = await (await modulo.sessao({ userId: "plataforma", email: null })).tenant("bykoji");
    const erro = (await t.chamar("GET").catch((e) => e)) as GatewayErro;
    expect(erro).toBeInstanceOf(GatewayErro);
    expect(erro.codigo).toBe("CONFLICT");
    expect(erro.message).toBe("A operação conflita.");
    expect(erro.detalhes).toEqual({ campo: "id" });
  });

  test("código fora da tabela e mensagem igual ao código viram texto padrão", async () => {
    const { modulo } = montar([
      Response.json(
        { erro: { codigo: "TENANT_NOT_FOUND", mensagem: "TENANT_NOT_FOUND", detalhes: {} } },
        { status: 404 },
      ),
    ]);
    const t = await (await modulo.sessao({ userId: "plataforma", email: null })).tenant("bykoji");
    const erro = (await t.chamar("GET").catch((e) => e)) as GatewayErro;
    expect(erro.codigo).toBe("NOT_FOUND");
    expect(erro.message).toBe("Recurso não encontrado.");
  });

  test("interpreta {detail} sem repassar o texto do servidor", async () => {
    const { modulo } = montar([
      Response.json({ detail: "Not Found: segredo interno" }, { status: 404 }),
      Response.json({ detail: [{ loc: ["body", "nome"], msg: "x" }] }, { status: 422 }),
    ]);
    const t = await (await modulo.sessao({ userId: "plataforma", email: null })).tenant("bykoji");
    const e404 = (await t.chamar("GET").catch((e) => e)) as GatewayErro;
    expect(e404.codigo).toBe("NOT_FOUND");
    expect(e404.message).not.toContain("segredo");
    const e422 = (await t.chamar("POST").catch((e) => e)) as GatewayErro;
    expect(e422.codigo).toBe("VALIDATION_ERROR");
    expect(e422.detalhes).toEqual({ campo: "nome" });
  });

  test("429 com Retry-After curto espera e repete uma vez", async () => {
    const esperas: number[] = [];
    const rede = fetchFalso([
      new Response("{}", { status: 429, headers: { "Retry-After": "2" } }),
      Response.json({ ok: true }),
    ]);
    const cliente = criarClienteGateway({
      url: URL_BASE,
      chave: CHAVE,
      chavePlataforma: CHAVE,
      fetch: rede.fn,
      esperar: async (ms) => {
        esperas.push(ms);
      },
    });
    const r = await cliente.requisitar({
      metodo: "GET",
      caminho: ["tenants"],
      ator: "a",
      papel: "plataforma",
    });
    expect(r.dados).toEqual({ ok: true });
    expect(esperas).toEqual([2000]);
    expect(rede.chamadas).toHaveLength(2);
  });

  test("429 com Retry-After longo devolve RATE_LIMITED com a espera", async () => {
    const rede = fetchFalso([
      Response.json(
        { erro: { codigo: "RATE_LIMITED", mensagem: "Limite.", detalhes: {} } },
        { status: 429, headers: { "Retry-After": "30" } },
      ),
    ]);
    const cliente = criarClienteGateway({
      url: URL_BASE,
      chave: CHAVE,
      chavePlataforma: CHAVE,
      fetch: rede.fn,
    });
    const erro = (await cliente
      .requisitar({ metodo: "GET", caminho: ["tenants"], ator: "a", papel: "plataforma" })
      .catch((e) => e)) as GatewayErro;
    expect(erro.codigo).toBe("RATE_LIMITED");
    expect(erro.tentarApos).toBe(30);
    expect(rede.chamadas).toHaveLength(1);
  });

  test("Retry-After em data HTTP", () => {
    const agora = Date.parse("2026-10-09T12:00:00Z");
    expect(lerTentarApos("Fri, 09 Oct 2026 12:00:10 GMT", agora)).toBe(10);
    expect(lerTentarApos(null)).toBeNull();
  });

  test("a chave nunca aparece em erro nem em log", async () => {
    const quebrado = (async () => {
      throw new Error(`falha com ${CHAVE}`);
    }) as unknown as typeof fetch;
    const clientes = [
      criarClienteGateway({ url: URL_BASE, chave: CHAVE, chavePlataforma: CHAVE, fetch: quebrado }),
      criarClienteGateway({
        url: URL_BASE,
        chave: CHAVE,
        chavePlataforma: CHAVE,
        fetch: fetchFalso([
          new Response("erro", { status: 500 }),
          new Response("", { status: 401 }),
        ]).fn,
      }),
    ];
    const falhas: unknown[] = [];
    for (const cliente of clientes) {
      for (let i = 0; i < 2; i += 1) {
        falhas.push(
          await cliente
            .requisitar({ metodo: "GET", caminho: ["tenants"], ator: "a", papel: "plataforma" })
            .catch((e) => e),
        );
      }
    }
    const texto = JSON.stringify([falhas.map((f) => String(f)), erros.map((e) => e.map(String))]);
    expect(erros.length).toBeGreaterThan(0);
    expect(texto).not.toContain(CHAVE);
  });

  test("documento do simulador sai como multipart, sem JSON", async () => {
    const rede = fetchFalso([Response.json({ anexo_id: "anx_1", estado: "processando" })]);
    const cliente = criarClienteGateway({
      url: URL_BASE,
      chave: CHAVE,
      chavePlataforma: CHAVE,
      fetch: rede.fn,
    });
    await cliente.requisitar({
      metodo: "POST",
      caminho: ["tenants", "bykoji", "agentes", "ag_1", "simular-documento"],
      ator: "ana@koji.com",
      papel: "gestor",
      corpo: { identificador: "teste" },
      formulario: {
        arquivo: {
          nome: "boleto.pdf",
          tipo: "application/pdf",
          base64: Buffer.from("%PDF-1.4").toString("base64"),
        },
        campos: { identificador: "teste", mensagem: "segue" },
      },
    });
    const init = rede.chamadas[0]!.init;
    const cabecalhos = new Headers(init.headers);
    expect(cabecalhos.get("content-type")).toBeNull();
    expect(init.body).toBeInstanceOf(FormData);
    expect(JSON.stringify(init.body)).not.toContain("JVBERi0");
  });

  test("plataforma sem chave própria usa a chave da empresa e avisa uma vez no dia", async () => {
    let dia: string | null = null;
    const memoria = {
      ler: () => dia,
      gravar: (valor: string) => {
        dia = valor;
      },
    };
    const avisos: string[] = [];
    const rede = fetchFalso([Response.json({ ok: 1 }), Response.json({ ok: 2 })]);
    const cliente = criarClienteGateway({
      url: URL_BASE,
      chave: CHAVE,
      fetch: rede.fn,
      avisar: (mensagem) => avisos.push(mensagem),
      avisoChave: memoria,
    });
    const req = {
      metodo: "GET" as const,
      caminho: ["tenants"],
      ator: "a",
      papel: "plataforma" as const,
    };
    await cliente.requisitar(req);
    await cliente.requisitar(req);
    const bearer = rede.chamadas.map(
      (c) => (c.init.headers as Record<string, string>)["Authorization"],
    );
    expect(bearer).toEqual([`Bearer ${CHAVE}`, `Bearer ${CHAVE}`]);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toContain("GATEWAY_PLATFORM_KEY");
    expect(avisos[0]).not.toContain(CHAVE);
    const avisos2: string[] = [];
    const rede2 = fetchFalso([Response.json({ ok: 3 })]);
    const outro = criarClienteGateway({
      url: URL_BASE,
      chave: CHAVE,
      fetch: rede2.fn,
      avisar: (mensagem) => avisos2.push(mensagem),
      avisoChave: memoria,
    });
    await outro.requisitar(req);
    expect(avisos2).toHaveLength(0);
    expect((rede2.chamadas[0]!.init.headers as Record<string, string>)["Authorization"]).toBe(
      `Bearer ${CHAVE}`,
    );
  });

  test("chave de plataforma preenchida não cai na chave da empresa", async () => {
    const avisos: string[] = [];
    const rede = fetchFalso([Response.json({ ok: true })]);
    const cliente = criarClienteGateway({
      url: URL_BASE,
      chave: CHAVE,
      chavePlataforma: CHAVE_PLATAFORMA,
      fetch: rede.fn,
      avisar: (mensagem) => avisos.push(mensagem),
      avisoChave: { ler: () => null, gravar: () => undefined },
    });
    await cliente.requisitar({
      metodo: "GET",
      caminho: ["tenants"],
      ator: "a",
      papel: "plataforma",
    });
    expect((rede.chamadas[0]!.init.headers as Record<string, string>)["Authorization"]).toBe(
      `Bearer ${CHAVE_PLATAFORMA}`,
    );
    expect(avisos).toHaveLength(0);
  });
});

describe("conferência de agentes ocultos", () => {
  test("funcionário passa pela conferência, sem ganhar acesso direto a agentes e canais", async () => {
    const { modulo, rede } = montar([
      Response.json({ itens: [{ id: "a", nome: "[teste] oculto" }], proximo_cursor: null }),
      Response.json({ agente_id: "a" }),
      Response.json({ itens: [{ id: "a", nome: "[teste] oculto" }], proximo_cursor: null }),
    ]);
    const sessao = await modulo.sessao({ userId: "membroA", email: null });
    const t = await sessao.tenant();
    expect(await agentesOcultos(t)).toEqual(new Set(["a"]));
    await expect(exigirConversaVisivel(t, `${t.id}:canal:contato`)).rejects.toBeInstanceOf(
      GatewayErro,
    );
    expect(rede.chamadas).toHaveLength(3);
    await expect(t.chamar("GET", ["agentes"])).rejects.toBeInstanceOf(AcessoNegado);
    expect(rede.chamadas).toHaveLength(3);
  });
});

describe("telas da empresa no menu", () => {
  test("funcionário lê as telas em uso, sem ganhar a rota de módulos", async () => {
    const { modulo, rede } = montar([Response.json({ itens: [], em_uso: [], telas: ["pedidos"] })]);
    const sessao = await modulo.sessao({ userId: "membroA", email: null });
    const t = await sessao.tenant();
    const { dados } = await t.leituraDeApoio<{ telas: string[] }>(["modulos"]);
    expect(dados.telas).toEqual(["pedidos"]);
    expect(rede.chamadas).toHaveLength(1);
    await expect(t.chamar("GET", ["modulos"])).rejects.toBeInstanceOf(AcessoNegado);
    expect(rede.chamadas).toHaveLength(1);
  });
});

describe("rotas do atendimento alcançam quem atende", () => {
  // A lista do painel nega por padrão: rota esquecida aqui só apareceria para quem não é plataforma.
  const ROTAS: [MetodoGateway, string[], unknown][] = [
    ["GET", ["respostas-rapidas"], undefined],
    ["POST", ["respostas-rapidas"], { atalho: "a", texto: "b", escopo: "pessoal" }],
    ["PATCH", ["respostas-rapidas", "1"], { atalho: "a", texto: "b" }],
    ["DELETE", ["respostas-rapidas", "1"], undefined],
    ["POST", ["respostas-rapidas", "1", "uso"], undefined],
    ["GET", ["conversas", "c", "notas"], undefined],
    ["POST", ["conversas", "c", "notas"], { texto: "x" }],
    ["DELETE", ["conversas", "c", "notas", "1"], undefined],
    ["GET", ["conversas", "c", "busca"], undefined],
    ["POST", ["conversas", "c", "midia"], { nome: "a.pdf", conteudo: "QUJD", legenda: "x" }],
    ["PUT", ["conversas", "c", "etiquetas"], { ids: [1] }],
    ["GET", ["etiquetas"], undefined],
  ];
  for (const papel of ["funcionario", "supervisor", "gestor"] as const) {
    test(papel, () => {
      for (const [metodo, partes, corpo] of ROTAS) autorizar(papel, metodo, partes, corpo);
    });
  }
  test("gerir etiquetas e ver a operação ficam a partir de supervisor", () => {
    for (const [metodo, partes, corpo] of [
      ["POST", ["etiquetas"], { nome: "VIP", cor: "roxo" }],
      ["DELETE", ["etiquetas", "1"], undefined],
      ["GET", ["operacao"], undefined],
    ] as [MetodoGateway, string[], unknown][]) {
      autorizar("supervisor", metodo, partes, corpo);
      expect(() => autorizar("funcionario", metodo, partes, corpo)).toThrow(AcessoNegado);
    }
  });
  test("visão de vendas (indicadores) fica a partir de gestor", () => {
    autorizar("gestor", "GET", ["pedidos", "indicadores"]);
    expect(() => autorizar("supervisor", "GET", ["pedidos", "indicadores"])).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "GET", ["pedidos", "indicadores"])).toThrow(AcessoNegado);
  });
  test("lojas do iFood: gestor vê e confere; supervisor e funcionário não", () => {
    autorizar("gestor", "GET", ["ifood", "lojas"]);
    autorizar("gestor", "POST", ["ifood", "lojas", "loja-a-1", "conferir"]);
    expect(() => autorizar("supervisor", "GET", ["ifood", "lojas"])).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "GET", ["ifood", "lojas"])).toThrow(AcessoNegado);
    expect(() => autorizar("supervisor", "POST", ["ifood", "lojas", "loja-a-1", "conferir"])).toThrow(
      AcessoNegado,
    );
  });
  test("pedidos do iFood: gestor lista, detalha e atualiza; supervisor não", () => {
    autorizar("gestor", "GET", ["ifood", "pedidos"]);
    autorizar("gestor", "GET", ["ifood", "pedidos", "ord-1"]);
    autorizar("gestor", "POST", ["ifood", "pedidos", "atualizar"]);
    expect(() => autorizar("supervisor", "GET", ["ifood", "pedidos"])).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "GET", ["ifood", "pedidos", "ord-1"])).toThrow(
      AcessoNegado,
    );
    expect(() => autorizar("supervisor", "POST", ["ifood", "pedidos", "atualizar"])).toThrow(
      AcessoNegado,
    );
  });
  test("lotes de notas: gestor cria e envia; supervisor não vê", () => {
    autorizar("gestor", "GET", ["lotes"]);
    autorizar("gestor", "POST", ["agentes", "ag_1", "lotes"], { nome: "Fretes" });
    autorizar("gestor", "POST", ["lotes", "lot_1", "arquivos"]);
    autorizar("gestor", "POST", ["lotes", "lot_1", "fechar"]);
    autorizar("gestor", "DELETE", ["lotes", "lot_1"]);
    expect(() => autorizar("supervisor", "GET", ["lotes"])).toThrow(AcessoNegado);
    expect(() => autorizar("supervisor", "POST", ["agentes", "ag_1", "lotes"], {})).toThrow(
      AcessoNegado,
    );
    expect(() => autorizar("funcionario", "GET", ["lotes"])).toThrow(AcessoNegado);
  });

  test("PED-EXC: supervisor e gestor excluem; funcionário não", () => {
    for (const papel of ["supervisor", "gestor"] as const) {
      autorizar(papel, "POST", ["pedidos", "59859", "excluir"], { motivo: "duplicado" });
      autorizar(papel, "POST", ["ifood", "pedidos", "ord-1", "excluir"], { motivo: "duplicado" });
      autorizar(papel, "POST", ["99food", "pedidos", "99", "excluir"], { motivo: "duplicado" });
    }
    expect(() =>
      autorizar("funcionario", "POST", ["pedidos", "59859", "excluir"], { motivo: "x" }),
    ).toThrow(AcessoNegado);
  });

  test("CONV-EXC: gestor exclui conversa; supervisor e funcionário não", () => {
    autorizar("gestor", "POST", ["conversas", "c", "excluir"]);
    expect(() => autorizar("supervisor", "POST", ["conversas", "c", "excluir"])).toThrow(
      AcessoNegado,
    );
    expect(() => autorizar("funcionario", "POST", ["conversas", "c", "excluir"])).toThrow(
      AcessoNegado,
    );
  });

  test("IMG-BV: supervisor lê; gestor grava e remove; funcionário não", () => {
    autorizar("supervisor", "GET", ["agentes", "ag_1", "imagem-boas-vindas"]);
    autorizar("supervisor", "GET", ["agentes", "ag_1", "imagem-boas-vindas", "arquivo"]);
    autorizar("gestor", "PUT", ["agentes", "ag_1", "imagem-boas-vindas"], { conteudo: "QUJD" });
    autorizar("gestor", "DELETE", ["agentes", "ag_1", "imagem-boas-vindas"]);
    expect(() =>
      autorizar("supervisor", "PUT", ["agentes", "ag_1", "imagem-boas-vindas"], { conteudo: "x" }),
    ).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "GET", ["agentes", "ag_1", "imagem-boas-vindas"])).toThrow(
      AcessoNegado,
    );
  });

  test("ROT1/ATD-CAB: supervisor lê roteiro; gestor grava e remove; funcionário não", () => {
    const corpo = {
      ativo: true,
      inicio: "principal",
      menus: {
        principal: { texto: "Oi", opcoes: [{ rotulo: "X", acao: "encerrar", texto: "tchau" }] },
      },
      texto_livre: "repetir",
      cabecalho_atendente: true,
    };
    autorizar("supervisor", "GET", ["agentes", "ag_1", "roteiro"]);
    autorizar("gestor", "PUT", ["agentes", "ag_1", "roteiro"], corpo);
    autorizar("gestor", "DELETE", ["agentes", "ag_1", "roteiro"]);
    expect(() => autorizar("supervisor", "PUT", ["agentes", "ag_1", "roteiro"], corpo)).toThrow(
      AcessoNegado,
    );
    expect(() => autorizar("funcionario", "GET", ["agentes", "ag_1", "roteiro"])).toThrow(
      AcessoNegado,
    );
  });

  test("BLOQ1: supervisor+ lista, bloqueia e desbloqueia; funcionário não", () => {
    for (const papel of ["supervisor", "gestor"] as const) {
      autorizar(papel, "GET", ["contatos"]);
      autorizar(papel, "GET", ["contatos-bloqueados"]);
      autorizar(papel, "POST", ["contatos", "ct_1", "bloquear"], { motivo: "spam" });
      autorizar(papel, "POST", ["contatos", "ct_1", "bloquear"]);
      autorizar(papel, "POST", ["contatos", "ct_1", "desbloquear"]);
    }
    expect(() => autorizar("funcionario", "GET", ["contatos"])).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "GET", ["contatos-bloqueados"])).toThrow(AcessoNegado);
    expect(() =>
      autorizar("funcionario", "POST", ["contatos", "ct_1", "bloquear"], { motivo: "x" }),
    ).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "POST", ["contatos", "ct_1", "desbloquear"])).toThrow(
      AcessoNegado,
    );
  });

  test("UNI-SUP: supervisor grava horários; funcionário não", () => {
    const grade = { seg: [["11:00", "15:00"]] };
    autorizar("supervisor", "PUT", ["unidades", "uni_1", "horarios"], grade);
    autorizar("gestor", "PUT", ["unidades", "uni_1", "horarios"], grade);
    expect(() => autorizar("funcionario", "PUT", ["unidades", "uni_1", "horarios"], grade)).toThrow(
      AcessoNegado,
    );
  });

  test("CONT2 LGPD: gestor+ exporta e anonimiza; supervisor não", () => {
    autorizar("gestor", "GET", ["contatos", "ct_1", "exportar"]);
    autorizar("gestor", "DELETE", ["contatos", "ct_1"], { confirmacao: "5511999999999" });
    expect(() => autorizar("supervisor", "GET", ["contatos", "ct_1", "exportar"])).toThrow(
      AcessoNegado,
    );
    expect(() =>
      autorizar("supervisor", "DELETE", ["contatos", "ct_1"], { confirmacao: "5511999999999" }),
    ).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "GET", ["contatos", "ct_1", "exportar"])).toThrow(
      AcessoNegado,
    );
  });

  test("canal Meta: gestor cria e confere; supervisor não", () => {
    autorizar("gestor", "POST", ["canais"], {
      tipo: "meta",
      nome: "WA oficial",
      agente_id: "ag_1",
      publico: "clientes",
      ativo: false,
      credenciais: { phone_number_id: "12345", waba_id: "67890", token: "t".repeat(20) },
    });
    autorizar("gestor", "GET", ["canais", "can_1", "meta"]);
    expect(() => autorizar("supervisor", "POST", ["canais"], { tipo: "meta" })).toThrow(
      AcessoNegado,
    );
    expect(() => autorizar("supervisor", "GET", ["canais", "can_1", "meta"])).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "GET", ["canais", "can_1", "meta"])).toThrow(
      AcessoNegado,
    );
  });

  test("financeiro do iFood: gestor lê e atualiza; supervisor não", () => {
    autorizar("gestor", "GET", ["ifood", "financeiro"]);
    autorizar("gestor", "POST", ["ifood", "financeiro", "atualizar"]);
    expect(() => autorizar("supervisor", "GET", ["ifood", "financeiro"])).toThrow(AcessoNegado);
    expect(() => autorizar("funcionario", "POST", ["ifood", "financeiro", "atualizar"])).toThrow(
      AcessoNegado,
    );
  });
  test("transferir para um colega fica a partir de supervisor", () => {
    const corpo = { para: "a@b.test" };
    autorizar("supervisor", "POST", ["conversas", "c", "atribuir"], corpo);
    expect(() => autorizar("funcionario", "POST", ["conversas", "c", "atribuir"], corpo)).toThrow(
      AcessoNegado,
    );
  });
  test("TRANSF1: transferir unidade a partir de funcionário", () => {
    autorizar("funcionario", "POST", ["conversas", "c", "transferir"], { unidade: "morumbi" });
    autorizar("supervisor", "POST", ["conversas", "c", "transferir"], {
      unidade: "morumbi",
      motivo: "errado",
    });
  });
  test("ATD-VAR: mensagem aceita atendente opcional", () => {
    autorizar("funcionario", "POST", ["conversas", "c", "mensagens"], {
      texto: "Eu sou {atendente}",
      atendente: "Celina Silva",
    });
    autorizar("funcionario", "POST", ["conversas", "c", "mensagens"], { texto: "Oi" });
    expect(() =>
      autorizar("funcionario", "POST", ["conversas", "c", "mensagens"], {
        texto: "x",
        extra: 1,
      }),
    ).toThrow(AcessoNegado);
  });
  test("campo a mais no corpo é recusado", () => {
    expect(() =>
      autorizar("funcionario", "POST", ["respostas-rapidas"], { atalho: "a", dono: "outra" }),
    ).toThrow(AcessoNegado);
    expect(() =>
      autorizar("funcionario", "POST", ["conversas", "c", "notas"], { autor: "x" }),
    ).toThrow(AcessoNegado);
  });
});

test("papel Plataforma em vínculo de empresa é recusado; só o super admin o tem", () => {
  const perfil: PerfilGateway = {
    userId: "u",
    email: null,
    superAdmin: false,
    vinculos: [{ gatewayTenantId: "empresa_a", ativo: true, admin: true, papel: "plataforma" }],
  };
  expect(() => resolverTenant(perfil, "empresa_a")).toThrow(AcessoNegado);
  expect(resolverTenant({ ...perfil, superAdmin: true }, "empresa_a").papel).toBe("plataforma");
});

describe("desfazer passo do pedido", () => {
  test("o atendente desfaz, mas só mandando o status visto", () => {
    autorizar("funcionario", "POST", ["pedidos", "59859", "voltar"], { de: "confirmado" });
    expect(() =>
      autorizar("funcionario", "POST", ["pedidos", "59859", "voltar"], {
        de: "confirmado",
        status: "x",
      }),
    ).toThrow(AcessoNegado);
  });
});
