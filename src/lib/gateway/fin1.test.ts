import { expect, test } from "bun:test";
import { GatewayErro, interpretarErro, mensagemParaUsuario } from "./erros";
import { autorizar } from "./modulo.server";
import {
  ENCERRAMENTO_PADRAO,
  modeloEncerramento,
  previaEncerramento,
  type Roteiro,
} from "./roteiro";

const ROTEIRO: Roteiro = {
  ativo: true,
  inicio: "principal",
  texto_livre: "repetir",
  cabecalho_atendente: false,
  menus: {
    principal: {
      texto: "Olá",
      opcoes: [
        { rotulo: "Atendente", acao: "transferir", texto: "Aguarde." },
        {
          rotulo: "Finalizar",
          acao: "encerrar",
          texto: "[[{primeiro_nome}, ]]obrigado pelo contato! 😊",
        },
      ],
    },
  },
};

test("FIN1: funcionário e supervisor podem encerrar; corpo aceita enviar_mensagem", () => {
  autorizar("funcionario", "POST", ["conversas", "c1", "encerrar"], {
    motivo: "manual",
    enviar_mensagem: true,
  });
  autorizar("supervisor", "POST", ["conversas", "c1", "encerrar"], { enviar_mensagem: false });
  autorizar("gestor", "POST", ["conversas", "c1", "encerrar"], { motivo: "manual" });
  expect(() =>
    autorizar("funcionario", "POST", ["conversas", "c1", "encerrar"], { extra: 1 }),
  ).toThrow();
});

test("FIN1: prévia do roteiro e do padrão com primeiro nome", () => {
  expect(previaEncerramento(ROTEIRO, "Celina")).toBe("Celina, obrigado pelo contato! 😊");
  expect(previaEncerramento(ROTEIRO, null)).toBe("obrigado pelo contato! 😊");
  expect(previaEncerramento(null, "Marco")).toBe(
    "Marco, muito obrigado pelo contato! 😊\n\nQuando quiser, é só mandar uma mensagem.",
  );
  expect(previaEncerramento(null, null)).toBe(
    "muito obrigado pelo contato! 😊\n\nQuando quiser, é só mandar uma mensagem.",
  );
  expect(modeloEncerramento(null)).toBe(ENCERRAMENTO_PADRAO);
});

test("FIN1: mensagens de erro 409/502", () => {
  const ja = interpretarErro(409, { detail: "SEM_ATENDIMENTO_ABERTO" });
  expect(mensagemParaUsuario(ja)).toBe("Esta conversa já está finalizada");
  const canal = interpretarErro(409, { detail: "CHANNEL_UNAVAILABLE" });
  expect(mensagemParaUsuario(canal)).toBe("Canal indisponível");
  const falha = new GatewayErro({ codigo: "UPSTREAM_ERROR", status: 502 });
  expect(mensagemParaUsuario(falha)).toMatch(/não saiu/);
});
