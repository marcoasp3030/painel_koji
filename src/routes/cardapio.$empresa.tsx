import { createFileRoute } from "@tanstack/react-router";
import { CardapioCliente } from "@/components/cardapio/CardapioCliente";
import { metaDaPrevia } from "@/lib/cardapio-previa";
import { buscarPreviaCardapio } from "@/lib/cardapio-previa.functions";

/**
 * PREV1: mesma página do cardápio; a empresa no caminho alimenta o head no SSR
 * (WhatsApp lê só até o # e não executa JS).
 * A prévia roda só no servidor (createServerFn) — process.env não vai ao cliente.
 */
export const Route = createFileRoute("/cardapio/$empresa")({
  loader: async ({ params }) => {
    try {
      return await buscarPreviaCardapio({ data: { empresa: params.empresa } });
    } catch {
      return null;
    }
  },
  head: ({ loaderData }) => ({
    meta: metaDaPrevia(loaderData ?? null),
  }),
  component: CardapioCliente,
});
