import { expect, test } from "bun:test";
import { filtrarMenuPorVisao, TENANT_NAV } from "../nav";
import { GatewayErro, mensagemParaUsuario } from "./erros";
import {
  AVISO_TELA_OCULTA,
  mensagemErroVisao,
  ocultasDoRascunho,
  podeVerTelaVisao,
  rascunhoDeOcultas,
  telaVisivel,
  type TelaVisao,
} from "./visao";

const TELAS: TelaVisao[] = [
  { id: "conversas", rotulo: "Conversas", padrao: ["gestor", "supervisor", "funcionario"] },
  { id: "contatos", rotulo: "Contatos", padrao: ["gestor", "supervisor"] },
  { id: "pedidos", rotulo: "Pedidos", padrao: ["gestor", "supervisor", "funcionario"] },
  { id: "usuarios", rotulo: "Usuários", padrao: ["gestor", "supervisor"] },
];

test("rascunho e ocultas: desmarcar Contatos do supervisor", () => {
  const rascunho = rascunhoDeOcultas(TELAS, {});
  expect(rascunho.supervisor.has("contatos")).toBe(true);
  rascunho.supervisor.delete("contatos");
  const ocultas = ocultasDoRascunho(TELAS, rascunho);
  expect(ocultas).toEqual({ supervisor: ["contatos"] });
  expect(telaVisivel(ocultas, "supervisor", "contatos")).toBe(false);
  expect(telaVisivel(ocultas, "gestor", "contatos")).toBe(true);
});

test("voltar ao padrão: ocultas vazias", () => {
  const rascunho = rascunhoDeOcultas(TELAS, { supervisor: ["contatos"] });
  expect(rascunho.supervisor.has("contatos")).toBe(false);
  // Marca de novo = padrão.
  rascunho.supervisor.add("contatos");
  expect(ocultasDoRascunho(TELAS, rascunho)).toEqual({});
});

test("menu: supervisor sem Contatos não vê o item; gestor e falha seguem com tudo", () => {
  const base = TENANT_NAV.filter((i) => !i.papeis || i.papeis.includes("supervisor"));
  const semContatos = filtrarMenuPorVisao(base, [
    "conversas",
    "pedidos",
    "operacao",
    "cardapio",
    "unidades",
    "avisos",
    "agentes",
    "comportamento",
    "simular",
    "historico",
    "usuarios",
  ]);
  expect(semContatos.some((i) => i.to === "/ia/contatos")).toBe(false);
  expect(semContatos.some((i) => i.to === "/ia/conversas")).toBe(true);

  const gestor = TENANT_NAV.filter((i) => !i.papeis || i.papeis.includes("gestor"));
  expect(filtrarMenuPorVisao(gestor, null).some((i) => i.to === "/ia/contatos")).toBe(true);
  expect(filtrarMenuPorVisao(gestor, undefined).some((i) => i.to === "/ia/contatos")).toBe(true);
});

test("podeVerTelaVisao: plataforma sempre; falha libera; minhas decide", () => {
  expect(podeVerTelaVisao("plataforma", [], "contatos")).toBe(true);
  expect(podeVerTelaVisao("supervisor", null, "contatos")).toBe(true);
  expect(podeVerTelaVisao("supervisor", ["conversas"], "contatos")).toBe(false);
  expect(podeVerTelaVisao("supervisor", ["contatos"], "contatos")).toBe(true);
  expect(podeVerTelaVisao("gestor", ["conversas", "contatos"], "contatos")).toBe(true);
});

test("grade na tela /equipe: só plataforma com empresa", () => {
  const mostrar = (papel: string, empresa: string | null) =>
    papel === "plataforma" && Boolean(empresa);
  expect(mostrar("plataforma", "emp_demo")).toBe(true);
  expect(mostrar("gestor", "emp_demo")).toBe(false);
  expect(mostrar("supervisor", "emp_demo")).toBe(false);
  expect(mostrar("plataforma", null)).toBe(false);
});

test("mensagens VIS1", () => {
  expect(mensagemErroVisao("tela_oculta")).toBe(AVISO_TELA_OCULTA);
  expect(mensagemErroVisao("fora_do_padrao")).toMatch(/padrão/);
  expect(mensagemErroVisao("papel_invalido")).toMatch(/Papel/);
  expect(mensagemErroVisao("tela_inexistente")).toMatch(/não existe/);
  const erro = new GatewayErro({
    codigo: "FORBIDDEN",
    status: 403,
    mensagem: "Acesso negado.",
    detalhes: { motivo: "tela_oculta", telas: ["contatos"] },
  });
  expect(mensagemParaUsuario(erro)).toBe(AVISO_TELA_OCULTA);
});
