import { createFileRoute } from "@tanstack/react-router";
import { PaginaGateway } from "@/components/luxtia/Gateway";
import { GoogleMapsEmpresa } from "@/components/luxtia/GoogleMapsEmpresa";

export const Route = createFileRoute("/_authenticated/ia/configuracoes/google-maps")({
  head: () => ({ meta: [{ title: "Google Maps | Luxbrain" }] }),
  component: () => (
    <PaginaGateway
      sobretitulo="Configurações"
      titulo="Google Maps (frete por distância)"
      descricao="Chave do Google Maps da empresa para calcular a taxa de entrega pelo km rodado."
      papeis={["plataforma", "gestor", "supervisor"]}
      telaVisao="unidades"
      telaCheia
    >
      {(ctx) => <GoogleMapsEmpresa key={ctx.empresa ?? "vinculada"} ctx={ctx} />}
    </PaginaGateway>
  ),
});
