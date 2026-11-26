import { createFileRoute } from "@tanstack/react-router";
import { PaginaGateway } from "@/components/luxtia/Gateway";
import { Contatos } from "@/components/luxtia/Contatos";

export const Route = createFileRoute("/_authenticated/ia/contatos")({
  head: () => ({ meta: [{ title: "Contatos | Luxbrain" }] }),
  component: PaginaContatos,
});

function PaginaContatos() {
  return (
    <PaginaGateway
      titulo="Contatos"
      descricao="Clientes da empresa. Em Bloqueados você vê quem não pode mais escrever."
      papeis={["plataforma", "gestor", "supervisor"]}
      telaVisao="contatos"
      telaCheia
    >
      {(ctx) => <Contatos key={ctx.empresa ?? "vinculada"} ctx={ctx} />}
    </PaginaGateway>
  );
}
