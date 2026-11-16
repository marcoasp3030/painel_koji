import { describe, expect, test } from "bun:test";
import {
  AVISO_EXCLUIR_CONVERSA,
  mensagemErroExcluirConversa,
  podeExcluirConversa,
} from "./conversa-excluir";

describe("CONV-EXC", () => {
  test("gestor e plataforma podem; supervisor e funcionário não", () => {
    expect(podeExcluirConversa("plataforma")).toBe(true);
    expect(podeExcluirConversa("gestor")).toBe(true);
    expect(podeExcluirConversa("supervisor")).toBe(false);
    expect(podeExcluirConversa("funcionario")).toBe(false);
    expect(podeExcluirConversa(null)).toBe(false);
  });

  test("aviso e erros 404/403", () => {
    expect(AVISO_EXCLUIR_CONVERSA).toContain("Não dá para desfazer pelo painel.");
    expect(mensagemErroExcluirConversa({ status: 404 })).toBe("Conversa não encontrada.");
    expect(mensagemErroExcluirConversa({ status: 403 })).toBe(
      "Só o gestor pode excluir a conversa.",
    );
  });
});
