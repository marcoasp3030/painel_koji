import type { Json } from "./tipos";
import {
  FUSO_PAINEL,
  gestaoSchema,
  problemaGrade,
  type Unidade,
  type Grade,
  type PedidoGestao,
} from "./gestao";
import { AcessoNegado, autorizar, type ModuloGateway } from "./modulo.server";
import { GatewayErro, mensagemParaUsuario } from "./erros";
import type { MetodoGateway } from "./cliente.server";
type Sessao = Awaited<ReturnType<ModuloGateway["sessao"]>>;
export async function executarGestao(
  sessao: Sessao,
  entrada: unknown,
): Promise<{ ok: false; erro: { campo: string; mensagem: string } } | { ok: true; dados: Json }> {
  const parsed = gestaoSchema.safeParse(entrada);
  if (!parsed.success)
    return {
      ok: false as const,
      erro: {
        campo: String(parsed.error.issues[0]?.path.at(-1) ?? "corpo"),
        mensagem: parsed.error.issues[0]?.message ?? "Confira os campos.",
      },
    };
  const d = parsed.data;
  const t = await sessao.tenant(d.empresa);
  let metodo: MetodoGateway = "GET";
  let partes: string[] = [];
  let corpo: unknown;
  const query: Record<string, string | number | undefined> = {};
  if (d.acao === "listar") partes = ["unidades"];
  if (d.acao === "obter") partes = ["unidades", d.id];
  if (d.acao === "agenda") {
    partes = ["unidades", d.id, "agenda"];
    query["dias"] = 7;
  }
  if (d.acao === "criar") {
    partes = ["unidades"];
    metodo = "POST";
    corpo = d.dados;
  }
  if (d.acao === "editar") {
    partes = ["unidades", d.id];
    metodo = "PATCH";
    corpo = d.dados;
  }
  if (d.acao === "horarios") {
    partes = ["unidades", d.id, "horarios"];
    metodo = "PUT";
    corpo = d.grade;
  }
  if (d.acao === "pausar") {
    partes = ["unidades", d.id, "pausar"];
    metodo = "POST";
    corpo = {
      ...(d.ate ? { ate: d.ate } : {}),
      ...(d.indefinida ? { indefinida: true } : {}),
      ...(d.motivo ? { motivo: d.motivo } : {}),
    };
  }
  if (d.acao === "reabrir") {
    partes = ["unidades", d.id, "reabrir"];
    metodo = "POST";
  }
  if (d.acao === "taxas") partes = ["unidades", d.id, "taxas"];
  if (d.acao === "salvar_taxas") {
    partes = ["unidades", d.id, "taxas"];
    metodo = "PUT";
    corpo = { itens: d.itens };
  }
  if (d.acao === "localizar") {
    partes = ["unidades", d.id, "localizar"];
    metodo = "POST";
  }
  if (d.acao === "google_maps") partes = ["google-maps"];
  if (d.acao === "salvar_google_maps") {
    partes = ["google-maps"];
    metodo = "PUT";
    corpo = { chave: d.chave };
  }
  if (d.acao === "testar_google_maps") {
    partes = ["google-maps", "testar"];
    metodo = "POST";
  }
  if (d.acao === "remover_google_maps") {
    partes = ["google-maps"];
    metodo = "DELETE";
  }
  if (d.acao === "pagamentos") partes = ["unidades", d.id, "pagamentos"];
  if (d.acao === "salvar_pagamentos") {
    partes = ["unidades", d.id, "pagamentos"];
    metodo = "PUT";
    corpo = {
      itens: d.itens.map((item) => ({
        codigo: item.codigo,
        rotulo: item.rotulo.trim(),
        ativo: item.ativo,
        aceita_troco: item.codigo === "dinheiro" && item.aceita_troco,
        instrucoes: item.instrucoes?.trim() ? item.instrucoes.trim() : null,
      })),
    };
  }
  if (d.acao === "excecoes") {
    partes = ["unidades", d.id, "excecoes"];
    query["desde"] = d.desde;
    query["ate"] = d.ate;
  }
  if (d.acao === "excecao") {
    partes = ["unidades", d.id, "excecoes"];
    metodo = "POST";
    corpo = {
      data: d.data,
      ...(d.fechado ? { fechado: true } : {}),
      ...(d.faixas ? { faixas: d.faixas } : {}),
      ...(d.motivo ? { motivo: d.motivo } : {}),
    };
  }
  if (d.acao === "excluir_excecao") {
    partes = ["unidades", d.id, "excecoes", String(d.eid)];
    metodo = "DELETE";
  }
  if (d.acao === "fuso_empresa" || d.acao === "aplicar_pausas" || d.acao === "aplicar_excecoes")
    return operacoesEmLote(t, d);
  if (d.acao === "historico") {
    partes = ["gestao", "alteracoes"];
    query["entidade"] = d.entidade;
    query["entidade_id"] = d.entidade_id;
    query["unidade_id"] = d.unidade_id;
    query["desde"] = d.desde;
    query["ate"] = d.ate;
    query["cursor"] = d.cursor;
    query["limite"] = 50;
  }
  autorizar(t.papel, metodo, partes, corpo);
  const erro = (campo: string, mensagem: string) => ({
    ok: false as const,
    erro: { campo, mensagem },
  });
  if (d.acao === "pausar") {
    if (Boolean(d.ate) === Boolean(d.indefinida))
      return erro("ate", "Escolha prazo ou pausa indefinida.");
    if (
      d.ate &&
      (!/(Z|[+-]\d{2}:\d{2})$/.test(d.ate) ||
        !Number.isFinite(Date.parse(d.ate)) ||
        Date.parse(d.ate) <= Date.now() ||
        Date.parse(d.ate) > Date.now() + 60 * 86400000)
    )
      return erro("ate", "Escolha um horário futuro, no máximo 60 dias, com fuso.");
  }
  if (d.acao === "historico") {
    if (d.unidade_id && (d.entidade || d.entidade_id))
      return erro("unidade_id", "Filtre pela unidade ou pelo identificador, não pelos dois.");
    if (d.desde && d.ate && Date.parse(d.desde) >= Date.parse(d.ate))
      return erro("ate", "A data inicial precisa ser anterior à final.");
  }
  if (d.acao === "excecao") {
    if (
      Boolean(d.fechado) === (d.faixas !== undefined) ||
      (d.faixas !== undefined && d.faixas.length === 0)
    )
      return erro("faixas", "Escolha fechado ou faixas de horário.");
    if (d.faixas) {
      const p = problemaGrade({ seg: d.faixas } as Grade);
      if (p) return erro("faixas", p);
    }
  }
  try {
    let comPedidos = false;
    if (
      t.papel !== "funcionario" &&
      ["listar", "obter", "criar", "editar", "pausar", "reabrir", "horarios"].includes(d.acao)
    ) {
      try {
        const mod = await t.chamar<{ em_uso?: string[] }>("GET", ["modulos"]);
        comPedidos = Array.isArray(mod.dados.em_uso) && mod.dados.em_uso.includes("pedidos");
      } catch {
        comPedidos = false;
      }
    }
    // Sem pedidos em uso, não envia campos de entrega ao gateway.
    if (
      !comPedidos &&
      corpo &&
      typeof corpo === "object" &&
      !Array.isArray(corpo) &&
      (d.acao === "criar" || d.acao === "editar")
    ) {
      const limpo = { ...(corpo as Record<string, unknown>) };
      for (const k of [
        "taxa_entrega",
        "taxa_modo",
        "frete_gratis_acima",
        "pedido_minimo",
        "area_entrega",
        "aceita_retirada",
        "delivery_ativo",
        "formas_pagamento",
        "link_cardapio",
      ])
        delete limpo[k];
      corpo = limpo;
    }
    // CARD-LINK2: string vazia do formulário → null (limpa o link da unidade).
    if (
      corpo &&
      typeof corpo === "object" &&
      !Array.isArray(corpo) &&
      (d.acao === "criar" || d.acao === "editar") &&
      "link_cardapio" in (corpo as Record<string, unknown>)
    ) {
      const limpo = { ...(corpo as Record<string, unknown>) };
      const lc = limpo["link_cardapio"];
      if (typeof lc === "string" && lc.trim() === "") limpo["link_cardapio"] = null;
      corpo = limpo;
    }
    // UNI-VENDA: delivery_ativo é SO_ADMIN no gateway; no painel só a plataforma grava.
    if (
      t.papel !== "plataforma" &&
      corpo &&
      typeof corpo === "object" &&
      !Array.isArray(corpo) &&
      (d.acao === "criar" || d.acao === "editar")
    ) {
      const limpo = { ...(corpo as Record<string, unknown>) };
      delete limpo["delivery_ativo"];
      corpo = limpo;
    }
    const { dados } = await t.chamar(metodo, partes, { corpo, query });
    // Projeção impede expor grade/configurações de gestão ao membro pela leitura de unidade.
    function unidade(v: unknown) {
      const u = v as Unidade;
      const r: Record<string, unknown> = {};
      for (const k of [
        "id",
        "nome",
        "codigo",
        "endereco",
        "telefone",
        "ativo",
        "fuso",
        "fuso_efetivo",
        "cidade",
        "uf",
        "situacao",
        "pausa_motivo",
        ...(t.papel !== "funcionario" ? ["horarios", "whatsapp_pedidos"] : []),
        ...(comPedidos && t.papel !== "funcionario"
          ? [
              "taxa_entrega",
              "pedido_minimo",
              "area_entrega",
              "aceita_retirada",
              "delivery_ativo",
              "formas_pagamento",
              "link_cardapio",
            ]
          : []),
      ])
        r[k] = (u as unknown as Record<string, unknown>)[k];
      // UNI-SUP: o navegador não decide o escopo — só o servidor marca pode_gerir.
      r["pode_gerir"] = podeGerirUnidade(t.papel, t.unidades, u.codigo);
      return r;
    }
    const resultado =
      d.acao === "listar"
        ? { itens: (dados as { itens: unknown[] }).itens.map(unidade) }
        : ["obter", "criar", "editar", "pausar", "reabrir", "horarios"].includes(d.acao)
          ? unidade(dados)
          : dados;
    return { ok: true as const, dados: resultado as Json };
  } catch (e) {
    if (e instanceof GatewayErro) {
      const campo = typeof e.detalhes["campo"] === "string" ? e.detalhes["campo"] : "corpo";
      return erro(campo, mensagemGestaoUnidade(e, t.papel, d.acao));
    }
    throw e;
  }
}

/** UNI-SUP: quem pode gravar horário/pausa/exceção nesta unidade (nunca o navegador). */
export function podeGerirUnidade(
  papel: string,
  unidades: "*" | string[],
  codigo: string | null | undefined,
): boolean {
  if (papel === "funcionario") return false;
  if (unidades === "*") return true;
  return Boolean(codigo && Array.isArray(unidades) && unidades.includes(codigo));
}

/** Gravações do supervisor que o gateway responde 404 quando a unidade está fora do X-Unidades. */
const ACOES_404_ESCOPO = new Set([
  "horarios",
  "pausar",
  "reabrir",
  "excecao",
  "excluir_excecao",
  "aplicar_pausas",
  "aplicar_excecoes",
]);

/**
 * UNI-SUP: 404 de escopo só para supervisor nas gravações de horário/pausa/exceção.
 * Demais papéis e leituras seguem "Não encontrado." via mensagemParaUsuario.
 */
const ACOES_GOOGLE = new Set([
  "localizar",
  "google_maps",
  "salvar_google_maps",
  "testar_google_maps",
  "remover_google_maps",
]);

export function mensagemGestaoUnidade(
  e: GatewayErro,
  papel: string,
  acao: string,
): string {
  const motivo = e.detalhes["motivo"];
  // FRETE-KM: o gateway já explica em palavras o que o Google respondeu.
  if (ACOES_GOOGLE.has(acao) && [400, 409, 502].includes(e.status)) return e.message;
  if (e.status === 403 && (motivo === "unidades_invalidas" || motivo === "sem_unidade"))
    return "Seu usuário não tem unidade válida vinculada. Peça ao gestor para ajustar em Usuários.";
  if (
    papel === "supervisor" &&
    ACOES_404_ESCOPO.has(acao) &&
    (e.status === 404 || e.codigo === "NOT_FOUND")
  ) {
    if (acao === "excluir_excecao")
      return "Exceção não encontrada ou unidade fora do seu acesso.";
    return "Esta unidade não está no seu acesso.";
  }
  return mensagemParaUsuario(e);
}

function fusoAceito(v: string) {
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: v });
    return true;
  } catch {
    return false;
  }
}
function prazoInvalido(ate: string | undefined, indefinida: true | undefined) {
  if (Boolean(ate) === Boolean(indefinida)) return "Escolha prazo ou pausa indefinida.";
  if (
    ate &&
    (!/(Z|[+-]\d{2}:\d{2})$/.test(ate) ||
      !Number.isFinite(Date.parse(ate)) ||
      Date.parse(ate) <= Date.now() ||
      Date.parse(ate) > Date.now() + 60 * 86400000)
  )
    return "Escolha um horário futuro, no máximo 60 dias, com fuso.";
  return null;
}
async function operacoesEmLote(
  t: Awaited<ReturnType<Sessao["tenant"]>>,
  d: Extract<PedidoGestao, { acao: "fuso_empresa" | "aplicar_pausas" | "aplicar_excecoes" }>,
) {
  if (t.papel === "funcionario")
    throw new AcessoNegado(
      d.acao === "fuso_empresa"
        ? "O histórico é restrito ao administrador da empresa."
        : "Aplicar em várias unidades é restrito ao administrador da empresa.",
    );
  const erro = (campo: string, mensagem: string) => ({
    ok: false as const,
    erro: { campo, mensagem },
  });
  if (d.acao === "fuso_empresa") {
    autorizar(t.papel, "GET", []);
    try {
      const { dados } = await t.chamar("GET", []);
      const tz = (dados as { timezone?: unknown }).timezone;
      const valido = typeof tz === "string" && fusoAceito(tz);
      return {
        ok: true as const,
        dados: {
          timezone: valido ? tz : FUSO_PAINEL,
          origem: valido ? ("empresa" as const) : ("padrao" as const),
        },
      };
    } catch (e) {
      if (e instanceof AcessoNegado) throw e;
      if (e instanceof GatewayErro) return erro("corpo", mensagemGestaoUnidade(e, t.papel, d.acao));
      throw e;
    }
  }
  if (d.acao === "aplicar_pausas") {
    const msg = prazoInvalido(d.ate, d.indefinida);
    if (msg) return erro("ate", msg);
    const corpo = {
      ...(d.ate ? { ate: d.ate } : {}),
      ...(d.indefinida ? { indefinida: true } : {}),
      ...(d.motivo ? { motivo: d.motivo } : {}),
    };
    const resultados = [];
    for (const id of [...new Set(d.ids)]) {
      try {
        await t.chamar("POST", ["unidades", id, "pausar"], { corpo });
        resultados.push({ id, chave: id, ok: true });
      } catch (e) {
        if (e instanceof AcessoNegado) throw e;
        resultados.push({
          id,
          chave: id,
          ok: false,
          mensagem:
            e instanceof GatewayErro
              ? mensagemGestaoUnidade(e, t.papel, d.acao)
              : "Não foi possível confirmar esta unidade.",
        });
      }
    }
    return { ok: true as const, dados: { resultados } };
  }
  const fila: typeof d.itens = [];
  const vistas = new Set<string>();
  for (const item of d.itens) {
    const chave = `${item.id}:${item.data}`;
    if (vistas.has(chave)) continue;
    vistas.add(chave);
    if (
      Boolean(item.fechado) === (item.faixas !== undefined) ||
      (item.faixas !== undefined && item.faixas.length === 0)
    )
      return erro("faixas", "Escolha fechado ou faixas de horário.");
    if (item.faixas) {
      const p = problemaGrade({ seg: item.faixas } as Grade);
      if (p) return erro("faixas", p);
    }
    fila.push(item);
  }
  const resultados = [];
  for (const item of fila) {
    const chave = `${item.id}:${item.data}`;
    try {
      await t.chamar("POST", ["unidades", item.id, "excecoes"], {
        corpo: {
          data: item.data,
          ...(item.fechado ? { fechado: true } : {}),
          ...(item.faixas ? { faixas: item.faixas } : {}),
          ...(item.motivo ? { motivo: item.motivo } : {}),
        },
      });
      resultados.push({ id: item.id, data: item.data, chave, ok: true });
    } catch (e) {
      if (e instanceof AcessoNegado) throw e;
      resultados.push({
        id: item.id,
        data: item.data,
        chave,
        ok: false,
        mensagem:
          e instanceof GatewayErro
            ? mensagemGestaoUnidade(e, t.papel, d.acao)
            : "Não foi possível confirmar esta unidade.",
      });
    }
  }
  return { ok: true as const, dados: { resultados } };
}
