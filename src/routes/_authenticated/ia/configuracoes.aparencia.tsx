import { createFileRoute } from "@tanstack/react-router";
import { PaginaGateway } from "@/components/luxtia/Gateway";
import { AparenciaCardapioTela } from "@/components/luxtia/AparenciaCardapio";

export const Route = createFileRoute("/_authenticated/ia/configuracoes/aparencia")({
  head: () => ({ meta: [{ title: "Aparência do cardápio | Luxbrain" }] }),
  component: () => (
    <PaginaGateway titulo="Aparência do cardápio" papeis={["plataforma", "gestor"]} telaVisao="aparencia" telaCheia>
      {(ctx) => <AparenciaCardapioTela key={ctx.empresa ?? "vinculada"} ctx={ctx} />}
    </PaginaGateway>
  ),
});
