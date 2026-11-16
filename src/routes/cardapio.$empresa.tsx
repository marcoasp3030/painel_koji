import { createFileRoute } from "@tanstack/react-router";
import { CardapioCliente } from "@/components/cardapio/CardapioCliente";
import { buscarPreviaCardapio, metaDaPrevia } from "@/lib/cardapio-previa";

/**
 * PREV1: mesma página do cardápio; a empresa no caminho alimenta o head no SSR
 * (WhatsApp lê só até o # e não executa JS).
 */
export const Route = createFileRoute("/cardapio/$empresa")({
  loader: ({ params }) => buscarPreviaCardapio(params.empresa),
  head: ({ loaderData }) => ({
    meta: metaDaPrevia(loaderData ?? null),
  }),
  component: CardapioCliente,
});
