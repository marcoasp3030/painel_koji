import { expect, test } from "bun:test";
import {
  emailDeIdentificadorLogin,
  emailInternoLocal,
  ehEmailInternoLocal,
  MSG_DICA_LOGIN_SEM_EMAIL,
  MSG_USUARIO_REPETIDO,
  rotuloLoginLocal,
  validarNomeUsuario,
} from "./usuario-local";

test("nome de usuário válido", () => {
  expect(validarNomeUsuario("joao")).toBeNull();
  expect(validarNomeUsuario("joao.silva_1-x")).toBeNull();
  expect(validarNomeUsuario("ab")).toMatch(/3 a 30/);
  expect(validarNomeUsuario("joão")).toMatch(/3 a 30/);
  expect(validarNomeUsuario("com espaco")).toMatch(/3 a 30/);
});

test("e-mail interno e rótulo", () => {
  expect(emailInternoLocal("joao", "bykoji")).toBe("joao@bykoji.usuarios.luxbrain.local");
  expect(ehEmailInternoLocal("joao@bykoji.usuarios.luxbrain.local")).toBe(true);
  expect(ehEmailInternoLocal("joao@empresa.com")).toBe(false);
  expect(rotuloLoginLocal("joao@bykoji.usuarios.luxbrain.local")).toBe("joao@bykoji");
  expect(rotuloLoginLocal("a@b.com")).toBe("a@b.com");
});

test("login usuario@empresa vira e-mail interno; e-mail comum não muda", () => {
  expect(emailDeIdentificadorLogin("joao@bykoji")).toBe("joao@bykoji.usuarios.luxbrain.local");
  expect(emailDeIdentificadorLogin("JOAO@ByKoji")).toBe("joao@bykoji.usuarios.luxbrain.local");
  expect(emailDeIdentificadorLogin("voce@empresa.com.br")).toBe("voce@empresa.com.br");
  expect(MSG_USUARIO_REPETIDO).toMatch(/já existe/);
  expect(MSG_DICA_LOGIN_SEM_EMAIL).toMatch(/usuário@empresa/);
  expect(MSG_DICA_LOGIN_SEM_EMAIL).toMatch(/celina@bykoji/);
});
