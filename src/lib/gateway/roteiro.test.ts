import { describe, expect, test } from "bun:test";
import {
  avisoCabecalhoAtendente,
  mensagemErroRoteiro,
  normalizarRoteiro,
  roteiroInicial,
} from "./roteiro";

describe("ATD-CAB / ROT1", () => {
  test("aviso acima da caixa usa o nome da unidade", () => {
    expect(avisoCabecalhoAtendente("Delivery Consolação")).toBe(
      "As mensagens saem como *Delivery Consolação:*",
    );
    expect(avisoCabecalhoAtendente("  ")).toBeNull();
    expect(avisoCabecalhoAtendente(null)).toBeNull();
  });

  test("roteiro inicial tem menu principal e cabecalho desligado", () => {
    const r = roteiroInicial();
    expect(r.ativo).toBe(true);
    expect(r.cabecalho_atendente).toBe(false);
    expect(r.inicio).toBe("principal");
    expect(r.menus["principal"]?.opcoes.length).toBe(1);
  });

  test("normalizarRoteiro lê cabecalho_atendente", () => {
    const r = normalizarRoteiro({
      ativo: true,
      inicio: "principal",
      cabecalho_atendente: true,
      texto_livre: "ia",
      menus: {
        principal: {
          texto: "Oi",
          opcoes: [{ rotulo: "Delivery", acao: "transferir", texto: "Ok", unidade: "centro" }],
        },
      },
    });
    expect(r?.cabecalho_atendente).toBe(true);
    expect(r?.texto_livre).toBe("ia");
    expect(r?.menus["principal"]?.opcoes[0]?.unidade).toBe("centro");
  });

  test("normalizarRoteiro: sem cabecalho_atendente vira false", () => {
    const r = normalizarRoteiro({
      ativo: true,
      inicio: "a",
      menus: { a: { texto: "", opcoes: [{ rotulo: "x", acao: "encerrar", texto: "tchau" }] } },
    });
    expect(r?.cabecalho_atendente).toBe(false);
  });

  test("mensagem de unidade inexistente", () => {
    expect(
      mensagemErroRoteiro({ campo: "unidade", motivo: "inexistente", codigos: ["xyz"] }),
    ).toBe("Unidade inexistente: xyz.");
  });
});
