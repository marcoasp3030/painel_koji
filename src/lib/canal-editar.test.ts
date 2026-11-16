import { describe, expect, test } from "bun:test";
import {
  avisoTrocaAgenteCanal,
  dadosPatchCanal,
  mensagemErroEditarCanal,
  textoRespondeCanal,
} from "./canal-editar";

describe("CANAL-EDITAR", () => {
  test("o diálogo envia {agente_id} e a lista mostra Responde: <novo nome>", () => {
    const patch = dadosPatchCanal({
      nomeAtual: "WhatsApp Loja",
      agenteAtual: "ag_antigo",
      nome: "WhatsApp Loja",
      agente_id: "ag_novo",
    });
    expect(patch).toEqual({ agente_id: "ag_novo" });
    expect(textoRespondeCanal("Atendimento Morumbi")).toBe("Responde: Atendimento Morumbi");
  });

  test("envia só os campos alterados; nome e agente juntos quando os dois mudam", () => {
    expect(
      dadosPatchCanal({
        nomeAtual: "A",
        agenteAtual: "ag_1",
        nome: "A",
        agente_id: "ag_1",
      }),
    ).toBeNull();
    expect(
      dadosPatchCanal({
        nomeAtual: "A",
        agenteAtual: "ag_1",
        nome: "B",
        agente_id: "ag_1",
      }),
    ).toEqual({ nome: "B" });
    expect(
      dadosPatchCanal({
        nomeAtual: "A",
        agenteAtual: "ag_1",
        nome: "B",
        agente_id: "ag_2",
      }),
    ).toEqual({ nome: "B", agente_id: "ag_2" });
  });

  test("aviso só se o canal estiver Ativo e o agente mudar", () => {
    expect(avisoTrocaAgenteCanal(false, "Novo")).toBeNull();
    expect(avisoTrocaAgenteCanal(true, "Novo Agente")).toBe(
      "As conversas deste canal passam a ser respondidas por Novo Agente a partir da próxima mensagem.",
    );
  });

  test("erros: 404 agente; 400 mensagem do campo", () => {
    expect(mensagemErroEditarCanal({ status: 404 })).toBe("Agente não encontrado");
    expect(
      mensagemErroEditarCanal({
        status: 400,
        mensagem: "Informe um nome.",
        detalhes: { campo: "nome" },
      }),
    ).toBe("Informe um nome.");
  });
});
