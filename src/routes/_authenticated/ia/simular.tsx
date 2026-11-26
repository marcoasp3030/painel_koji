import { createFileRoute } from "@tanstack/react-router";
import { PaginaGateway, type ContextoGateway } from "@/components/luxtia/Gateway";
import { Simulador } from "@/components/luxtia/Simulador";

export const Route = createFileRoute("/_authenticated/ia/simular")({
  validateSearch: (s: Record<string, unknown>): { agente?: string } =>
    typeof s["agente"] === "string" ? { agente: s["agente"] } : {},
  head: () => ({ meta: [{ title: "Simular conversa | Luxbrain" }] }),
  component: () => (
    <PaginaGateway
      titulo="Simular conversa"
      papeis={["plataforma", "gestor", "supervisor"]}
      telaVisao="simular"
      telaCheia
    >
      {(ctx) => <SimularPagina key={ctx.empresa ?? "empresa"} ctx={ctx} />}
    </PaginaGateway>
  ),
});

function SimularPagina({ ctx }: { ctx: ContextoGateway }) {
  const { agente } = Route.useSearch();
  return <Simulador ctx={ctx} agenteInicial={agente ?? null} />;
}
