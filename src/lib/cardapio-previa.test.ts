import { describe, expect, test } from "bun:test";
import {
  DESCRICAO_CARDAPIO_NEUTRA,
  EMPRESA_CARDAPIO,
  metaCardapioNeutro,
  metaDaPrevia,
  TITULO_CARDAPIO_NEUTRO,
  urlAbsolutaLogo,
} from "./cardapio-previa";

describe("PREV1", () => {
  test("empresa no caminho: formato do gateway", () => {
    expect(EMPRESA_CARDAPIO.test("bykoji")).toBe(true);
    expect(EMPRESA_CARDAPIO.test("loja_1")).toBe(true);
    expect(EMPRESA_CARDAPIO.test("Bad")).toBe(false);
    expect(EMPRESA_CARDAPIO.test("../x")).toBe(false);
  });

  test("logo relativo vira URL absoluta do painel", () => {
    expect(urlAbsolutaLogo("/api/public/cardapio-imagem/abc", "https://painel.luxbrain.com.br")).toBe(
      "https://painel.luxbrain.com.br/api/public/cardapio-imagem/abc",
    );
    expect(urlAbsolutaLogo(null, "https://painel.luxbrain.com.br")).toBeNull();
    expect(urlAbsolutaLogo("https://cdn.exemplo/logo.png", "https://painel.luxbrain.com.br")).toBe(
      "https://cdn.exemplo/logo.png",
    );
  });

  test("/cardapio e 404: head neutro sem Luxbrain", () => {
    const m = metaCardapioNeutro();
    expect(m).toContainEqual({ title: TITULO_CARDAPIO_NEUTRO });
    expect(m).toContainEqual({ name: "description", content: DESCRICAO_CARDAPIO_NEUTRA });
    expect(m).toContainEqual({ property: "og:title", content: TITULO_CARDAPIO_NEUTRO });
    expect(m).toContainEqual({ name: "twitter:card", content: "summary" });
    expect(m.some((t) => "property" in t && t.property === "og:site_name")).toBe(false);
    expect(JSON.stringify(m)).not.toContain("Luxbrain");
  });

  test("prévia da empresa: title, og e imagem absoluta do loader", () => {
    const m = metaDaPrevia({
      nome: "By Koji",
      titulo: "By Koji · Cardápio",
      descricao: "Delivery japonês",
      logo_url: "/api/public/cardapio-imagem/deadbeefdeadbeefdeadbeefdeadbeef",
      logo_url_absoluta:
        "https://painel.luxbrain.com.br/api/public/cardapio-imagem/deadbeefdeadbeefdeadbeefdeadbeef",
      cor: "#2e2340",
    });
    expect(m).toContainEqual({ title: "By Koji · Cardápio" });
    expect(m).toContainEqual({ property: "og:title", content: "By Koji · Cardápio" });
    expect(m).toContainEqual({ property: "og:description", content: "Delivery japonês" });
    expect(m).toContainEqual({ property: "og:type", content: "website" });
    expect(m).toContainEqual({
      property: "og:image",
      content:
        "https://painel.luxbrain.com.br/api/public/cardapio-imagem/deadbeefdeadbeefdeadbeefdeadbeef",
    });
    expect(m).toContainEqual({ name: "twitter:card", content: "summary" });
    expect(m).toContainEqual({ name: "theme-color", content: "#2e2340" });
    expect(m.some((t) => "property" in t && t.property === "og:site_name")).toBe(false);
  });

  test("prévia nula cai no neutro", () => {
    expect(metaDaPrevia(null)).toEqual(metaCardapioNeutro());
  });

  test("metaDaPrevia não depende de process.env (só logo_url_absoluta)", () => {
    const m = metaDaPrevia({
      nome: "X",
      titulo: "X · Cardápio",
      descricao: "d",
      logo_url: "/rel",
      logo_url_absoluta: null,
      cor: null,
    });
    expect(m.some((t) => "property" in t && t.property === "og:image")).toBe(false);
  });
});
