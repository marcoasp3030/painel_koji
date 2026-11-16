import { describe, expect, test } from "bun:test";
import {
  avisoExcluirPedido,
  mensagemErroExcluirPedido,
  normalizarMotivoExclusao,
  podeExcluirPedido,
  problemaMotivoExclusao,
} from "./pedido-excluir";

describe("PED-EXC", () => {
  test("supervisor+ pode excluir; funcionário não", () => {
    expect(podeExcluirPedido("plataforma")).toBe(true);
    expect(podeExcluirPedido("gestor")).toBe(true);
    expect(podeExcluirPedido("supervisor")).toBe(true);
    expect(podeExcluirPedido("funcionario")).toBe(false);
    expect(podeExcluirPedido(null)).toBe(false);
  });

  test("motivo 3–300; espaços repetidos viram um só", () => {
    expect(normalizarMotivoExclusao("  teste   duplo  ")).toBe("teste duplo");
    expect(problemaMotivoExclusao("ab")).toContain("3 caracteres");
    expect(problemaMotivoExclusao("abc")).toBeNull();
    expect(problemaMotivoExclusao("x".repeat(301))).toContain("300");
  });

  test("aviso: sistema sem frase das plataformas; iFood/99Food com", () => {
    expect(avisoExcluirPedido("sistema")).toBe(
      "O pedido some das listas e da Visão de vendas. Não dá para desfazer pelo painel.",
    );
    expect(avisoExcluirPedido("ifood")).toContain("No iFood/99Food ele continua existindo.");
    expect(avisoExcluirPedido("99food")).toContain("No iFood/99Food ele continua existindo.");
  });

  test("erros 404 e 400 motivo", () => {
    expect(mensagemErroExcluirPedido({ status: 404 })).toBe(
      "Pedido não encontrado ou já excluído.",
    );
    expect(
      mensagemErroExcluirPedido({
        status: 400,
        detalhes: { campo: "motivo" },
        mensagem: "Motivo curto demais.",
      }),
    ).toBe("Motivo curto demais.");
  });
});
