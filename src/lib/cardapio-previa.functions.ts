/**
 * PREV1: prévia pública do cardápio — só no servidor (createServerFn).
 * process.env (SITE_URL, GATEWAY_ADMIN_URL) não pode ir para o bundle do cliente.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  DESCRICAO_CARDAPIO_NEUTRA,
  EMPRESA_CARDAPIO,
  type PreviaCardapio,
  TITULO_CARDAPIO_NEUTRO,
  urlAbsolutaLogo,
} from "./cardapio-previa";

function siteUrlPainel(): string {
  return (process.env["SITE_URL"]?.trim() || "https://painel.luxbrain.com.br").replace(/\/$/, "");
}

function urlGatewayPublico(): string | null {
  const admin = process.env["GATEWAY_ADMIN_URL"];
  if (!admin) return null;
  return admin.replace(/\/admin\/v1\/?$/, "");
}

async function buscarPreviaNoGateway(empresa: string): Promise<PreviaCardapio | null> {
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
    const logo = typeof j["logo_url"] === "string" && j["logo_url"] ? j["logo_url"] : null;
    const cor = typeof j["cor"] === "string" ? j["cor"] : null;
    if (!titulo && !nome) return null;
    const site = siteUrlPainel();
    return {
      nome,
      titulo: titulo || (nome ? `${nome} · Cardápio` : TITULO_CARDAPIO_NEUTRO),
      descricao: descricao || DESCRICAO_CARDAPIO_NEUTRA,
      logo_url: logo,
      logo_url_absoluta: urlAbsolutaLogo(logo, site),
      cor,
    };
  } catch {
    return null;
  }
}

/** GET da prévia. Qualquer falha → null (head neutro; a página do cardápio segue). */
export const buscarPreviaCardapio = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ empresa: z.string().min(1).max(64) }).parse(d))
  .handler(async ({ data }): Promise<PreviaCardapio | null> => {
    try {
      return await buscarPreviaNoGateway(data.empresa);
    } catch {
      return null;
    }
  });
