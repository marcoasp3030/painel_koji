import { createFileRoute } from "@tanstack/react-router";
import { PaginaGateway } from "@/components/luxtia/Gateway";
import { AvisosPedido } from "@/components/luxtia/AvisosPedido";
export const Route = createFileRoute("/_authenticated/ia/configuracoes/avisos")({
  head: () => ({ meta: [{ title: "Avisos de pedido | Luxbrain" }] }),
  component: () => (
    <PaginaGateway
      sobretitulo="Configurações"
      titulo="Avisos de pedido"
      descricao="Configurações da empresa"
      papeis={["plataforma", "gestor", "supervisor"]}
      telaVisao="avisos"
      telaCheia
    >
      {(ctx) => <AvisosPedido key={ctx.empresa ?? "vinculada"} ctx={ctx} />}
    </PaginaGateway>
  ),
});
