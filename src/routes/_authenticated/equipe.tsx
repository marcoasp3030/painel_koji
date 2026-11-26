import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { PaginaGateway, type ContextoGateway } from "@/components/luxtia/Gateway";
import { UsuariosTela } from "@/components/luxtia/Usuarios";
import { VisaoPorPapel } from "@/components/luxtia/VisaoPorPapel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { peloMenos } from "@/lib/acesso/papeis";
import { gerarLinkRedefinicao } from "@/lib/entrada.functions";
import {
  alterarUsuario,
  convidarUsuario,
  criarUsuarioComSenha,
  criarUsuarioSemEmail,
  definirSenhaUsuario,
  liberarAcessoUsuario,
  listarUsuarios,
  reenviarConvite,
  revogarConvite,
} from "@/lib/usuarios.functions";

export const Route = createFileRoute("/_authenticated/equipe")({
  head: () => ({
    meta: [
      { title: "Usuários da empresa | Luxbrain" },
      {
        name: "description",
        content: "Crie e gerencie pessoas da empresa: papel, unidades, senha e ativação.",
      },
    ],
  }),
  component: Pagina,
});

function Pagina() {
  return (
    <PaginaGateway
      titulo="Usuários da empresa"
      telaCheia
      telaVisao="usuarios"
      papeis={["plataforma", "gestor", "supervisor"]}
    >
      {(ctx) => <Equipe ctx={ctx} />}
    </PaginaGateway>
  );
}

function Equipe({ ctx }: { ctx: ContextoGateway }) {
  const cache = useQueryClient();
  const listar = useServerFn(listarUsuarios);
  const convidar = useServerFn(convidarUsuario);
  const criarSenha = useServerFn(criarUsuarioComSenha);
  const criarLocal = useServerFn(criarUsuarioSemEmail);
  const definirSenha = useServerFn(definirSenhaUsuario);
  const liberar = useServerFn(liberarAcessoUsuario);
  const alterar = useServerFn(alterarUsuario);
  const reenviar = useServerFn(reenviarConvite);
  const revogar = useServerFn(revogarConvite);
  const redefinir = useServerFn(gerarLinkRedefinicao);
  const [aviso, setAviso] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [loginCriado, setLoginCriado] = useState<string | null>(null);
  const q = useQuery({
    queryKey: ["usuarios", ctx.empresa],
    queryFn: () => listar({ data: { empresa: ctx.empresa } }),
  });
  const invalida = () => cache.invalidateQueries({ queryKey: ["usuarios", ctx.empresa] });
  const podeSenha = peloMenos(q.data?.papel, "gestor");
  const comVisao = ctx.papel === "plataforma" && Boolean(ctx.empresa);

  const criar = useMutation({
    mutationFn: (d: {
      email: string;
      nome: string;
      papel: "gestor" | "supervisor" | "funcionario";
      unidades: string[];
    }) => convidar({ data: { ...d, empresa: ctx.empresa } }),
    onSuccess: (r) => {
      setLoginCriado(null);
      setLink(r.link);
      setAviso(r.link ? null : r.aviso);
      toast.success(r.link ? "Link gerado." : r.aviso ? "Acesso gravado." : "Convite enviado.");
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const criarComSenha = useMutation({
    mutationFn: (d: {
      email: string;
      nome: string;
      papel: "gestor" | "supervisor" | "funcionario";
      unidades: string[];
      senha: string;
    }) => criarSenha({ data: { ...d, empresa: ctx.empresa } }),
    onSuccess: () => {
      setLoginCriado(null);
      setLink(null);
      toast.success("Usuário criado com senha.");
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const criarSemEmail = useMutation({
    mutationFn: (d: {
      usuario: string;
      nome: string;
      papel: "gestor" | "supervisor" | "funcionario";
      unidades: string[];
      senha: string;
    }) => criarLocal({ data: { ...d, empresa: ctx.empresa } }),
    onSuccess: (r) => {
      setLink(null);
      setAviso(null);
      setLoginCriado(r.login);
      toast.success(`Usuário criado. Login: ${r.login}`);
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const mudar = useMutation({
    mutationFn: (d: {
      id: string;
      papel?: "gestor" | "supervisor" | "funcionario";
      unidades?: string[];
      ativo?: boolean;
    }) => alterar({ data: { ...d, empresa: ctx.empresa } }),
    onSuccess: () => {
      toast.success("Acesso atualizado.");
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const deNovo = useMutation({
    mutationFn: (id: string) => reenviar({ data: { id, empresa: ctx.empresa } }),
    onSuccess: (r) => {
      setLoginCriado(null);
      setLink(r.link);
      if (!r.ok) setAviso(r.aviso);
      else if (r.link) {
        setAviso(null);
        toast.success("Link gerado.");
      } else toast.success("Convite reenviado.");
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const revogarUm = useMutation({
    mutationFn: (id: string) => revogar({ data: { id, empresa: ctx.empresa } }),
    onSuccess: () => {
      setLink(null);
      setLoginCriado(null);
      toast.success("Convite revogado.");
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const novaSenha = useMutation({
    mutationFn: (userId: string) => redefinir({ data: { user_id: userId, empresa: ctx.empresa } }),
    onSuccess: (r) => {
      setLoginCriado(null);
      setLink(r.link);
      setAviso(r.aviso);
      toast.success("Link de nova senha gerado.");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const senhaDireta = useMutation({
    mutationFn: (d: { id: string; senha: string }) =>
      definirSenha({ data: { ...d, empresa: ctx.empresa } }),
    onSuccess: () => {
      toast.success("Senha atualizada.");
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const liberarAcesso = useMutation({
    mutationFn: (d: { id: string; senha?: string }) =>
      liberar({ data: { ...d, empresa: ctx.empresa } }),
    onSuccess: () => {
      toast.success("Acesso liberado. A pessoa já pode entrar.");
      void invalida();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (q.isPending) return <p className="p-4 text-sm text-ink-500">Carregando usuários…</p>;
  if (q.isError)
    return (
      <p role="alert" className="p-4 text-sm text-destructive">
        {q.error.message}
      </p>
    );

  const lista = (
    <UsuariosTela
      concediveis={q.data.concediveis}
      podeRedefinirSenha={podeSenha}
      podeDefinirSenha={podeSenha}
      unidades={q.data.unidades}
      usuarios={q.data.usuarios}
      ocupado={
        criar.isPending ||
        criarComSenha.isPending ||
        criarSemEmail.isPending ||
        mudar.isPending ||
        deNovo.isPending ||
        revogarUm.isPending ||
        novaSenha.isPending ||
        senhaDireta.isPending ||
        liberarAcesso.isPending
      }
          aviso={aviso}
          linkConvite={link}
          loginCriado={loginCriado}
          convitePorEmail={q.data.convitePorEmail}
          onConvidar={(d, pronto) => criar.mutate(d, { onSuccess: pronto })}
          onCriarComSenha={(d, pronto) => criarComSenha.mutate(d, { onSuccess: pronto })}
          onCriarSemEmail={(d, pronto) => criarSemEmail.mutate(d, { onSuccess: pronto })}
          onAlterar={(d, pronto) => mudar.mutate(d, { onSuccess: pronto })}
          onReenviar={(id) => deNovo.mutate(id)}
          onRevogar={(id) => revogarUm.mutate(id)}
          onRedefinirSenha={(userId) => novaSenha.mutate(userId)}
          onDefinirSenha={(d, pronto) => senhaDireta.mutate(d, { onSuccess: pronto })}
          onLiberarAcesso={(d, pronto) => liberarAcesso.mutate(d, { onSuccess: pronto })}
          onFecharLink={() => {
            setLink(null);
            setLoginCriado(null);
            setAviso(null);
          }}
        />
  );

  // VIS1: abas só para a plataforma — a lista volta ao layout cheio (como antes do cf0683e).
  if (!comVisao) return lista;

  return (
    <Tabs defaultValue="usuarios" className="flex min-h-0 flex-1 flex-col">
      <TabsList className="mx-3 mt-2 w-fit shrink-0">
        <TabsTrigger value="usuarios">Usuários</TabsTrigger>
        <TabsTrigger value="visao">Visão por papel</TabsTrigger>
      </TabsList>
      <TabsContent value="usuarios" className="mt-0 flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden">
        {lista}
      </TabsContent>
      <TabsContent
        value="visao"
        className="mt-0 min-h-0 flex-1 overflow-y-auto px-4 pb-4 data-[state=inactive]:hidden"
      >
        <p className="pt-3 text-xs text-ink-500">
          Escolha quais telas gestor, supervisor e funcionário veem nesta empresa. Só dá para tirar
          telas do padrão.
        </p>
        <VisaoPorPapel empresa={ctx.empresa!} />
      </TabsContent>
    </Tabs>
  );
}
