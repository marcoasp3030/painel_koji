import { describe, expect, test } from "bun:test";
import { textoSeloPrimeiroPedido } from "./pedidos";

describe("PRIM1", () => {
  test("selo prioriza 1º pedido na empresa", () => {
    expect(textoSeloPrimeiroPedido({ primeiro_pedido: true, primeiro_na_unidade: true })).toBe(
      "🆕 1º pedido",
    );
    expect(textoSeloPrimeiroPedido({ primeiro_pedido: false, primeiro_na_unidade: true })).toBe(
      "1º nesta unidade",
    );
    expect(textoSeloPrimeiroPedido({ primeiro_pedido: false, primeiro_na_unidade: false })).toBe(
      null,
    );
    expect(textoSeloPrimeiroPedido({})).toBe(null);
  });
});
