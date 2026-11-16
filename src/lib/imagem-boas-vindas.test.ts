import { describe, expect, test } from "bun:test";
import {
  AJUDA_IMAGEM_BOAS_VINDAS,
  conteudoBase64DaImagem,
  dataUrlDaPrevia,
  mensagemErroImagemBoasVindas,
  mensagemTemImagemBoasVindas,
  problemaNaImagemBoasVindas,
  ROTULO_IMAGEM_BOAS_VINDAS,
} from "./imagem-boas-vindas";

describe("IMG-BV", () => {
  test("envio em base64: tira o prefixo data: e aceita JPG/PNG até 2 MB", () => {
    expect(conteudoBase64DaImagem("data:image/png;base64,QUJDRA==")).toBe("QUJDRA==");
    expect(conteudoBase64DaImagem(" QUJDRA== ")).toBe("QUJDRA==");
    expect(problemaNaImagemBoasVindas({ name: "logo.png", type: "image/png", size: 100 })).toBeNull();
    expect(problemaNaImagemBoasVindas({ name: "foto.jpg", type: "image/jpeg", size: 100 })).toBeNull();
    expect(
      problemaNaImagemBoasVindas({ name: "x.webp", type: "image/webp", size: 10 }),
    ).toContain("JPG ou PNG");
    expect(
      problemaNaImagemBoasVindas({
        name: "grande.png",
        type: "image/png",
        size: 2 * 1024 * 1024 + 1,
      }),
    ).toContain("2 MB");
  });

  test("erros 400/413 com texto claro", () => {
    expect(
      mensagemErroImagemBoasVindas({
        status: 400,
        detalhes: { campo: "conteudo", motivo: "formato" },
      }),
    ).toBe("Use uma imagem JPG ou PNG.");
    expect(mensagemErroImagemBoasVindas({ status: 413 })).toBe("A imagem pode ter até 2 MB.");
  });

  test("histórico: meta.imagem_boas_vindas ou balão só da imagem", () => {
    expect(mensagemTemImagemBoasVindas({ meta: { imagem_boas_vindas: true } })).toBe(true);
    expect(mensagemTemImagemBoasVindas({ imagem_boas_vindas: true })).toBe(true);
    expect(mensagemTemImagemBoasVindas({ conteudo: "[imagem de boas-vindas]" })).toBe(true);
    expect(mensagemTemImagemBoasVindas({ conteudo: "Olá" })).toBe(false);
    expect(ROTULO_IMAGEM_BOAS_VINDAS).toBe("com imagem de boas-vindas");
    expect(AJUDA_IMAGEM_BOAS_VINDAS).toContain("WhatsApp");
    expect(dataUrlDaPrevia("image/png", "QUJD")).toBe("data:image/png;base64,QUJD");
  });
});
