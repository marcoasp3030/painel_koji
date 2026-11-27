/**
 * ROT1 / ATD-CAB: roteiro de menus fixos e cabeçalho do atendente.
 * Contrato: gateway/docs/ESPEC_ROT1.md e ESPEC_ATD_CAB.md.
 */

export type AcaoOpcaoRoteiro = "menu" | "transferir" | "encerrar";
export type TextoLivreRoteiro = "ia" | "repetir";

export type OpcaoRoteiro = {
  rotulo: string;
  acao: AcaoOpcaoRoteiro;
  vai?: string | null;
  texto?: string | null;
  motivo?: string | null;
  unidade?: string | null;
};

export type MenuRoteiro = {
  texto: string;
  opcoes: OpcaoRoteiro[];
};

export type Roteiro = {
  ativo: boolean;
  inicio: string;
  menus: Record<string, MenuRoteiro>;
  formato_opcao?: string;
  nao_entendi?: string;
  resposta_cortesia?: string;
  texto_livre: TextoLivreRoteiro;
  /** ATD-CAB: mensagens do atendente saem com *unidade:* no começo. */
  cabecalho_atendente: boolean;
};

export type RespostaRoteiro = {
  roteiro: Roteiro | null;
  atualizado_em: string | null;
};

export const ID_MENU = /^[a-z0-9_]{1,40}$/;

export const ROTULO_ACAO: Record<AcaoOpcaoRoteiro, string> = {
  menu: "Ir para outro menu",
  transferir: "Passar ao atendente",
  encerrar: "Encerrar atendimento",
};

export const ROTULO_TEXTO_LIVRE: Record<TextoLivreRoteiro, string> = {
  repetir: "Repetir o menu (não entendi)",
  ia: "Mandar para a IA",
};

/** Texto acima da caixa de mensagem (ATD-CAB). Null se não há unidade. */
export function avisoCabecalhoAtendente(nome: string | null | undefined): string | null {
  const n = (nome ?? "").trim();
  if (!n) return null;
  return `As mensagens saem como *${n}:*`;
}

/** Roteiro mínimo para criar o primeiro menu fixo. */
export function roteiroInicial(): Roteiro {
  return {
    ativo: true,
    inicio: "principal",
    texto_livre: "repetir",
    cabecalho_atendente: false,
    menus: {
      principal: {
        texto: "{saudacao}! Escolha uma opção enviando o número:",
        opcoes: [
          {
            rotulo: "Falar com atendente",
            acao: "transferir",
            texto: "Um momento, vou te transferir para a equipe.",
            vai: "principal",
          },
        ],
      },
    },
  };
}

/** Normaliza o JSON do gateway (campos opcionais / ausentes). */
export function normalizarRoteiro(bruto: unknown): Roteiro | null {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return null;
  const r = bruto as Record<string, unknown>;
  if (typeof r["inicio"] !== "string" || !r["menus"] || typeof r["menus"] !== "object") return null;
  const menus: Record<string, MenuRoteiro> = {};
  for (const [id, m] of Object.entries(r["menus"] as Record<string, unknown>)) {
    if (!m || typeof m !== "object" || Array.isArray(m)) continue;
    const menu = m as Record<string, unknown>;
    const opcoesBrutas = Array.isArray(menu["opcoes"]) ? menu["opcoes"] : [];
    const opcoes: OpcaoRoteiro[] = opcoesBrutas
      .filter((o): o is Record<string, unknown> => Boolean(o) && typeof o === "object")
      .map((o) => ({
        rotulo: typeof o["rotulo"] === "string" ? o["rotulo"] : "",
        acao:
          o["acao"] === "transferir" || o["acao"] === "encerrar" || o["acao"] === "menu"
            ? o["acao"]
            : "menu",
        vai: typeof o["vai"] === "string" ? o["vai"] : null,
        texto: typeof o["texto"] === "string" ? o["texto"] : null,
        motivo: typeof o["motivo"] === "string" ? o["motivo"] : null,
        unidade: typeof o["unidade"] === "string" ? o["unidade"] : null,
      }));
    menus[id] = {
      texto: typeof menu["texto"] === "string" ? menu["texto"] : "",
      opcoes,
    };
  }
  if (!Object.keys(menus).length) return null;
  return {
    ativo: r["ativo"] !== false,
    inicio: r["inicio"],
    menus,
    formato_opcao: typeof r["formato_opcao"] === "string" ? r["formato_opcao"] : undefined,
    nao_entendi: typeof r["nao_entendi"] === "string" ? r["nao_entendi"] : undefined,
    resposta_cortesia:
      typeof r["resposta_cortesia"] === "string" ? r["resposta_cortesia"] : undefined,
    texto_livre: r["texto_livre"] === "ia" ? "ia" : "repetir",
    cabecalho_atendente: r["cabecalho_atendente"] === true,
  };
}

/**
 * FIN1: modelo do gateway sem opção "encerrar" no menu.
 * `[[{primeiro_nome}, ]]` some se não houver nome.
 */
export const ENCERRAMENTO_PADRAO =
  "[[{primeiro_nome}, ]]muito obrigado pelo contato! 😊\n\nQuando quiser, é só mandar uma mensagem.";

/** Primeira opção com acao "encerrar" e texto; senão o padrão. */
export function modeloEncerramento(roteiro: Roteiro | null | undefined): string {
  if (roteiro) {
    for (const menu of Object.values(roteiro.menus)) {
      for (const o of menu.opcoes) {
        if (o.acao === "encerrar" && (o.texto ?? "").trim()) return o.texto!.trim();
      }
    }
  }
  return ENCERRAMENTO_PADRAO;
}

/** Mesma regra do gateway (`renderizar` em expediente): [[opcional]] e {variavel}. */
export function renderizarEncerramento(modelo: string, primeiroNome: string | null | undefined): string {
  const valores: Record<string, string> = {
    primeiro_nome: (primeiroNome ?? "").trim(),
  };
  const comOpcionais = modelo.replace(/\[\[([\s\S]*?)\]\]/g, (_m, trecho: string) => {
    const chaves = [...trecho.matchAll(/\{(\w+)\}/g)].map((x) => x[1]!);
    return chaves.every((c) => (valores[c] ?? "").trim()) ? trecho : "";
  });
  return comOpcionais
    .replace(/\{(\w+)\}/g, (_m, chave: string) =>
      Object.prototype.hasOwnProperty.call(valores, chave) ? valores[chave]! : `{${chave}}`,
    )
    .trim();
}

/** Prévia exibida no diálogo "Finalizar conversa". */
export function previaEncerramento(
  roteiro: Roteiro | null | undefined,
  primeiroNome: string | null | undefined,
): string {
  return renderizarEncerramento(modeloEncerramento(roteiro), primeiroNome);
}

/** Mensagem amigável do 400 do gateway ({campo, motivo}). */
export function mensagemErroRoteiro(detalhes: Record<string, unknown> | undefined): string | null {
  if (!detalhes) return null;
  const campo = typeof detalhes["campo"] === "string" ? detalhes["campo"] : "";
  const motivo = typeof detalhes["motivo"] === "string" ? detalhes["motivo"] : "";
  if (campo === "unidade" && motivo === "inexistente") {
    const codigos = Array.isArray(detalhes["codigos"])
      ? detalhes["codigos"].filter((c): c is string => typeof c === "string")
      : [];
    return codigos.length
      ? `Unidade inexistente: ${codigos.join(", ")}.`
      : "Há uma unidade inexistente nas opções.";
  }
  if (campo || motivo) {
    const trecho = [campo && `campo ${campo}`, motivo].filter(Boolean).join(" — ");
    return trecho ? `Roteiro inválido (${trecho}).` : null;
  }
  return null;
}
