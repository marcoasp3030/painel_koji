/**
 * IMG-BV: imagem de boas-vindas do agente (JPG/PNG até 2 MB).
 * A prévia sobe pelo servidor; a chave do gateway não vai ao navegador.
 */

export const LIMITE_IMAGEM_BOAS_VINDAS_BYTES = 2 * 1024 * 1024;

export const AJUDA_IMAGEM_BOAS_VINDAS =
  "Vai no topo da primeira resposta de cada atendimento no WhatsApp. Use JPG ou PNG até 2 MB.";

export const ACEITA_IMAGEM_BOAS_VINDAS = ".jpg,.jpeg,.png,image/jpeg,image/png";

export type MetaImagemBoasVindas = {
  mime: string;
  tamanho_bytes: number;
  atualizado_em: string;
};

/** Conferência no navegador antes do PUT. */
export function problemaNaImagemBoasVindas(arquivo: { name: string; type: string; size: number }) {
  if (!/\.(jpe?g|png)$/i.test(arquivo.name) && !/^image\/(jpeg|png)$/i.test(arquivo.type)) {
    return "Use uma imagem JPG ou PNG.";
  }
  if (arquivo.size > LIMITE_IMAGEM_BOAS_VINDAS_BYTES) {
    return "A imagem pode ter até 2 MB.";
  }
  if (arquivo.size === 0) return "A imagem está vazia.";
  return null;
}

/** Base64 sem o prefixo `data:…;base64,`. */
export function conteudoBase64DaImagem(dataUrlOuBase64: string): string {
  const s = dataUrlOuBase64.trim();
  const i = s.indexOf("base64,");
  return (i >= 0 ? s.slice(i + 7) : s).replace(/\s/g, "");
}

export function arquivoParaDataUrl(arquivo: File): Promise<string> {
  return new Promise((ok, falha) => {
    const leitor = new FileReader();
    leitor.onerror = () => falha(new Error("Não foi possível ler a imagem."));
    leitor.onload = () => {
      if (typeof leitor.result !== "string") {
        falha(new Error("Não foi possível ler a imagem."));
        return;
      }
      ok(leitor.result);
    };
    leitor.readAsDataURL(arquivo);
  });
}

export function mensagemErroImagemBoasVindas(erro: {
  mensagem?: string | null;
  status?: number;
  detalhes?: Record<string, unknown> | null;
}): string {
  const motivo = erro.detalhes?.["motivo"];
  const campo = erro.detalhes?.["campo"];
  if (erro.status === 413) return "A imagem pode ter até 2 MB.";
  if (erro.status === 400 && (motivo === "formato" || campo === "conteudo")) {
    return "Use uma imagem JPG ou PNG.";
  }
  const m = erro.mensagem?.trim();
  return m || "Não foi possível salvar a imagem de boas-vindas.";
}

/** Histórico: meta ou balão só com a marca do gateway. */
export function mensagemTemImagemBoasVindas(m: {
  conteudo?: string | null;
  tipo?: string | null;
  meta?: { imagem_boas_vindas?: boolean } | null;
  imagem_boas_vindas?: boolean | null;
}): boolean {
  if (m.meta?.imagem_boas_vindas === true || m.imagem_boas_vindas === true) return true;
  const c = m.conteudo?.trim() ?? "";
  return c === "[imagem de boas-vindas]" || c.startsWith("[imagem de boas-vindas]");
}

export const ROTULO_IMAGEM_BOAS_VINDAS = "com imagem de boas-vindas";

/** data URL para a prévia a partir do download pelo servidor. */
export function dataUrlDaPrevia(tipo: string, base64: string): string {
  const mime = tipo.startsWith("image/") ? tipo : "image/jpeg";
  return `data:${mime};base64,${base64.replace(/\s/g, "")}`;
}
