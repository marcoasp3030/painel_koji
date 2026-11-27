import { expect, test } from "bun:test";
import { GatewayErro, interpretarErro, mensagemParaUsuario } from "./erros";
import { autorizar } from "./modulo.server";
import { MOTIVO_ATENDENTE } from "./conversas";
import { aplicarVariaveis, VARIAVEIS_RESPOSTA } from "./respostas-rapidas";
import {
  avisoTransferenciaUnidade,
  mensagemErroTransferirUnidade,
  nomeAtendente,
  unidadesParaTransferir,
} from "./transf1";

test("TRANSF1: funcionário+ pode transferir unidade; corpo só unidade/motivo", () => {
  autorizar("funcionario", "POST", ["conversas", "c1", "transferir"], {
    unidade: "morumbi",
    motivo: "escolheu errado",
  });
  autorizar("supervisor", "POST", ["conversas", "c1", "transferir"], { unidade: "centro" });
  autorizar("gestor", "POST", ["conversas", "c1", "transferir"], { unidade: "centro" });
  expect(() =>
    autorizar("funcionario", "POST", ["conversas", "c1", "transferir"], {
      unidade: "centro",
      extra: 1,
    }),
  ).toThrow();
});

test("TRANSF1: atribuir colega continua supervisor+", () => {
  expect(() =>
    autorizar("funcionario", "POST", ["conversas", "c1", "atribuir"], { para: "a@b.test" }),
  ).toThrow();
  autorizar("supervisor", "POST", ["conversas", "c1", "atribuir"], { para: "a@b.test" });
});

test("TRANSF1: lista omitindo a unidade atual e só ativas", () => {
  const itens = [
    { codigo: "consolacao", nome: "Consolação", ativo: true },
    { codigo: "morumbi", nome: "Morumbi", ativo: true },
    { codigo: "parada", nome: "Parada", ativo: false },
    { codigo: null, nome: "Sem código", ativo: true },
  ];
  expect(unidadesParaTransferir(itens, "consolacao").map((u) => u.codigo)).toEqual(["morumbi"]);
  expect(unidadesParaTransferir(itens, null).map((u) => u.codigo)).toEqual([
    "consolacao",
    "morumbi",
  ]);
});

test("TRANSF1: prévia do aviso com e sem link", () => {
  expect(avisoTransferenciaUnidade("Delivery Morumbi", null)).toBe(
    "Você foi transferido para *Delivery Morumbi*. Em instantes um atendente vai falar com você.",
  );
  expect(avisoTransferenciaUnidade("Morumbi", "https://cardapio.test/m")).toBe(
    "Você foi transferido para *Morumbi*. Em instantes um atendente vai falar com você.\n\n🛵 Cardápio: https://cardapio.test/m",
  );
});

test("TRANSF1: erros 400/409/502", () => {
  const inexistente = interpretarErro(400, {
    detail: { campo: "unidade", motivo: "inexistente" },
  });
  expect(mensagemErroTransferirUnidade(inexistente)).toBe("Unidade não encontrada");
  expect(mensagemParaUsuario(inexistente)).toBe("Unidade não encontrada");
  const mesma = interpretarErro(400, {
    detail: { campo: "unidade", motivo: "mesma_unidade" },
  });
  expect(mensagemErroTransferirUnidade(mesma)).toBe("A conversa já está nesta unidade");
  const enc = interpretarErro(409, { detail: { campo: "encerrada" } });
  expect(mensagemErroTransferirUnidade(enc)).toBe("Conversa finalizada");
  const sim = interpretarErro(409, { detail: { campo: "simulada" } });
  expect(mensagemErroTransferirUnidade(sim)).toBe(
    "Conversa de simulação não pode ser transferida",
  );
  const canal = interpretarErro(409, { detail: "CHANNEL_UNAVAILABLE" });
  expect(mensagemErroTransferirUnidade(canal)).toBe("Canal indisponível");
  const falha = new GatewayErro({ codigo: "UPSTREAM_ERROR", status: 502 });
  expect(mensagemErroTransferirUnidade(falha)).toBe(
    "A mensagem ao cliente não saiu; nada foi transferido. Tente de novo.",
  );
});

test("TRANSF1: motivo transferida_unidade na lista", () => {
  expect(MOTIVO_ATENDENTE.transferida_unidade).toBe("Transferida de unidade");
});

test("TRANSF1: {atendente} nas respostas rápidas", () => {
  expect(VARIAVEIS_RESPOSTA.some((v) => v.chave === "atendente")).toBe(true);
  const agora = Date.parse("2026-11-27T12:00:00-03:00");
  expect(
    aplicarVariaveis("{saudacao}, {nome}! Eu sou {atendente}, do *{unidade}*.", {
      nome: "Ana",
      unidade: "Consolação",
      atendente: "Celina",
      agora,
    }),
  ).toBe("Boa tarde, Ana! Eu sou Celina, do *Consolação*.");
  expect(aplicarVariaveis("Oi {atendente}", { agora })).toBe("Oi {atendente}");
});

test("TRANSF1: nomeAtendente full_name → local-part → nulo", () => {
  expect(nomeAtendente({ fullName: "Celina Silva", email: "celina@bykoji" })).toBe("Celina Silva");
  expect(
    nomeAtendente({
      fullName: null,
      email: "celina@bykoji.usuarios.luxbrain.local",
    }),
  ).toBe("celina");
  expect(nomeAtendente({ fullName: "  ", email: "ana@empresa.com" })).toBe("ana");
  expect(nomeAtendente({ fullName: null, email: null })).toBeNull();
});
