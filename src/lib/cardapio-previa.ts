/**
 * PREV1: prévia do link do cardápio (og:title / og:image) para WhatsApp e redes.
 * O crawler não roda JS — o head precisa sair no HTML do servidor.
 */

export type PreviaCardapio = {
  nome: string;
  titulo: string;
  descricao: string;
  logo_url: string | null;
  cor: string | null;
};

export const TITULO_CARDAPIO_NEUTRO = "Cardápio digital";
export const DESCRICAO_CARDAPIO_NEUTRA = "Veja o cardápio e faça seu pedido.";

/** Empresa no caminho: mesma regra do gateway. */
export const EMPRESA_CARDAPIO = /^[a-z0-9][a-z0-9_-]{0,62}$/;

export function siteUrlPainel(): string {
  return (process.env["SITE_URL"]?.trim() || "https://painel.luxbrain.com.br").replace(/\/$/, "");
}

/** Logo relativo do painel vira URL absoluta; já absoluto fica como está. */
export function urlAbsolutaLogo(logoUrl: string | null | undefined, site = siteUrlPainel()): string | null {
  if (!logoUrl?.trim()) return null;
  const u = logoUrl.trim();
  if (/^https?:\/\//i.test(u)) return u;
  return `${site}${u.startsWith("/") ? u : `/${u}`}`;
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

/** Head da empresa (sem og:site_name / marca Luxbrain). */
export function metaDaPrevia(previa: PreviaCardapio | null, site = siteUrlPainel()): MetaTag[] {
  if (!previa) return metaCardapioNeutro();
  const titulo = previa.titulo?.trim() || TITULO_CARDAPIO_NEUTRO;
  const descricao = previa.descricao?.trim() || DESCRICAO_CARDAPIO_NEUTRA;
  const imagem = urlAbsolutaLogo(previa.logo_url, site);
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

function urlGatewayPublico(): string | null {
  const admin = process.env["GATEWAY_ADMIN_URL"];
  if (!admin) return null;
  return admin.replace(/\/admin\/v1\/?$/, "");
}

/** GET público da prévia. Falha/404 → null (head neutro). */
export async function buscarPreviaCardapio(empresa: string): Promise<PreviaCardapio | null> {
  if (!EMPRESA_CARDAPIO.test(empresa)) return null;
  const base = urlGatewayPublico();
  if (!base) return null;
  try {
    const r = await fetch(`${base}/api/v1/publico/cardapio/previa/${encodeURIComponent(empresa)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    });
    if (!r.ok) return null;
    const j = (await r.json()) as Record<string, unknown>;
    const titulo = typeof j["titulo"] === "string" ? j["titulo"] : "";
    const descricao = typeof j["descricao"] === "string" ? j["descricao"] : DESCRICAO_CARDAPIO_NEUTRA;
    const nome = typeof j["nome"] === "string" ? j["nome"] : "";
    const logo =
      typeof j["logo_url"] === "string" && j["logo_url"]
        ? j["logo_url"]
        : j["logo_url"] === null
          ? null
          : null;
    const cor = typeof j["cor"] === "string" ? j["cor"] : null;
    if (!titulo && !nome) return null;
    return {
      nome,
      titulo: titulo || (nome ? `${nome} · Cardápio` : TITULO_CARDAPIO_NEUTRO),
      descricao: descricao || DESCRICAO_CARDAPIO_NEUTRA,
      logo_url: logo,
      cor,
    };
  } catch {
    return null;
  }
}
