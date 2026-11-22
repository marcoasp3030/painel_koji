import { describe, expect, test } from "bun:test";
import {
  corAvatarContato,
  resumoCabecalhoContatos,
  tempoRelativoContato,
} from "./contatos";

describe("CONT2", () => {
  test("tempo relativo: agora, horas, ontem", () => {
    const agora = Date.parse("2026-11-22T15:00:00-03:00");
    expect(tempoRelativoContato(new Date(agora - 30_000).toISOString(), agora)).toBe("agora");
    expect(tempoRelativoContato(new Date(agora - 2 * 3600_000).toISOString(), agora)).toBe("há 2 h");
    expect(tempoRelativoContato(new Date(agora - 26 * 3600_000).toISOString(), agora)).toBe("ontem");
    expect(tempoRelativoContato(null)).toBe("—");
  });

  test("resumo do cabeçalho", () => {
    expect(resumoCabecalhoContatos(1, 0)).toBe("1 contato · 0 bloqueados");
    expect(resumoCabecalhoContatos(12, 1)).toBe("12 contatos · 1 bloqueado");
  });

  test("cor do avatar é estável pelo id", () => {
    expect(corAvatarContato("ct_a")).toBe(corAvatarContato("ct_a"));
    expect(corAvatarContato("ct_a")).not.toBe(corAvatarContato("ct_zzzz"));
  });
});
