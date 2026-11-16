/**
 * PREV1: helpers do head do cardápio (seguros no cliente — sem process.env).
 * A busca da prévia fica em cardapio-previa.functions.ts (createServerFn).
 */

export type PreviaCardapio = {
  nome: string;
  titulo: string;
  descricao: string;
  logo_url: string | null;
  /** og:image já absoluto, calculado só no servidor. */
  logo_url_absoluta: string | null;
  cor: string | null;
};

export const TITULO_CARDAPIO_NEUTRO = "Cardápio digital";
export const DESCRICAO_CARDAPIO_NEUTRA = "Veja o cardápio e faça seu pedido.";

/** Empresa no caminho: mesma regra do gateway. */
export const EMPRESA_CARDAPIO = /^[a-z0-9][a-z0-9_-]{0,62}$/;

/** Logo relativo do painel vira URL absoluta; já absoluto fica como está. `site` obrigatório (sem process.env). */
export function urlAbsolutaLogo(logoUrl: string | null | undefined, site: string): string | null {
  if (!logoUrl?.trim()) return null;
  const base = site.replace(/\/$/, "");
  const u = logoUrl.trim();
  if (/^https?:\/\//i.test(u)) return u;
  return `${base}${u.startsWith("/") ? u : `/${u}`}`;
}

export type MetaTag =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string };

/** Head neutro: links antigos `/cardapio` ou prévia indisponível. */
export function metaCardapioNeutro(): MetaTag[] {
  return [
    { title: TITULO_CARDAPIO_NEUTRO },
    { name: "description", content: DESCRICAO_CARDAPIO_NEUTRA },
    { name: "robots", content: "noindex, nofollow" },
    { name: "referrer", content: "no-referrer" },
    { property: "og:title", content: TITULO_CARDAPIO_NEUTRO },
    { property: "og:description", content: DESCRICAO_CARDAPIO_NEUTRA },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ];
}

/**
 * Head da empresa a partir dos dados do loader (já com logo_url_absoluta).
 * Não lê process.env — pode rodar no cliente na hidratação.
 */
export function metaDaPrevia(previa: PreviaCardapio | null): MetaTag[] {
  if (!previa) return metaCardapioNeutro();
  const titulo = previa.titulo?.trim() || TITULO_CARDAPIO_NEUTRO;
  const descricao = previa.descricao?.trim() || DESCRICAO_CARDAPIO_NEUTRA;
  const imagem = previa.logo_url_absoluta?.trim() || null;
  const meta: MetaTag[] = [
    { title: titulo },
    { name: "description", content: descricao },
    { name: "robots", content: "noindex, nofollow" },
    { name: "referrer", content: "no-referrer" },
    { property: "og:title", content: titulo },
    { property: "og:description", content: descricao },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ];
  if (imagem) meta.push({ property: "og:image", content: imagem });
  if (previa.cor && /^#[0-9a-fA-F]{6}$/.test(previa.cor)) {
    meta.push({ name: "theme-color", content: previa.cor });
  }
  return meta;
}
