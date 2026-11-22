import { describe, expect, test } from "bun:test";
import {
  AVISO_BLOQUEAR_CLIENTE,
  mensagemErroBloquear,
  podeBloquearCliente,
} from "./contato-bloquear";

describe("BLOQ1", () => {
  test("supervisor+ bloqueia; funcionário não", () => {
    expect(podeBloquearCliente("plataforma")).toBe(true);
    expect(podeBloquearCliente("gestor")).toBe(true);
    expect(podeBloquearCliente("supervisor")).toBe(true);
    expect(podeBloquearCliente("funcionario")).toBe(false);
    expect(podeBloquearCliente(null)).toBe(false);
  });

  test("aviso aponta Contatos → Bloqueados", () => {
    expect(AVISO_BLOQUEAR_CLIENTE).toContain("Contatos → Bloqueados");
    expect(AVISO_BLOQUEAR_CLIENTE).toContain("deixam de chegar");
  });

  test("erros amigáveis", () => {
    expect(mensagemErroBloquear({ status: 404 })).toBe("Contato não encontrado.");
    expect(mensagemErroBloquear({ status: 403 })).toBe(
      "Só o supervisor pode bloquear ou desbloquear.",
    );
    expect(mensagemErroBloquear({ mensagem: "Falha X" })).toBe("Falha X");
  });
});
