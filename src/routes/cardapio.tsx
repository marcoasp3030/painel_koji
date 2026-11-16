import { createFileRoute } from "@tanstack/react-router";
import { CardapioCliente } from "@/components/cardapio/CardapioCliente";
import { metaCardapioNeutro } from "@/lib/cardapio-previa";

/**
 * Links antigos `/cardapio#token`. Head neutro (sem herdar o título Luxbrain da home).
 * A prévia com nome/logo da empresa fica em `/cardapio/$empresa`.
 */
export const Route = createFileRoute("/cardapio")({
  head: () => ({
    meta: metaCardapioNeutro(),
  }),
  component: CardapioCliente,
});
