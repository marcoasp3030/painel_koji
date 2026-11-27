/** TRANSF1: transferir conversa para outra unidade (ESPEC_TRANSF1 §5–6). */
import { GatewayErro } from "./erros";

export const LIMITE_MOTIVO_TRANSFERENCIA = 200;

/** Prévia do aviso que o cliente recebe (espelha o gateway). */
export function avisoTransferenciaUnidade(rotulo: string, link: string | null | undefined) {
  let texto = `Você foi transferido para *${rotulo}*. Em instantes um atendente vai falar com você.`;
  const url = (link ?? "").trim();
  if (url) texto += `\n\n🛵 Cardápio: ${url}`;
  return texto;
}

/** Unidades ativas elegíveis, sem a unidade atual da conversa. */
export function unidadesParaTransferir<T extends { codigo: string | null; ativo: boolean; nome: string }>(
  itens: T[],
  unidadeAtual: string | null | undefined,
): T[] {
  const atual = (unidadeAtual ?? "").trim().toLowerCase();
  return itens.filter((u) => {
    if (!u.ativo || !u.codigo) return false;
    return u.codigo.trim().toLowerCase() !== atual;
  });
}

/**
 * Nome de quem está atendendo para `{atendente}`:
 * full_name → parte antes do @ do login → nome de usuário (mesmo local-part).
 */
export function nomeAtendente(opts: {
  fullName?: string | null;
  email?: string | null;
}): string | null {
  const nome = (opts.fullName ?? "").trim();
  if (nome) return nome;
  const email = (opts.email ?? "").trim();
  if (!email) return null;
  const local = email.split("@")[0]?.trim() ?? "";
  return local || null;
}

/** Frases da ESPEC_TRANSF1 para a tela de transferência de unidade. */
export function mensagemErroTransferirUnidade(erro: GatewayErro): string {
  const campo = typeof erro.detalhes["campo"] === "string" ? erro.detalhes["campo"] : null;
  const motivo = typeof erro.detalhes["motivo"] === "string" ? erro.detalhes["motivo"] : null;
  const detail = typeof erro.detalhes["detail"] === "string" ? erro.detalhes["detail"] : null;

  if (erro.status === 400 && campo === "unidade" && motivo === "inexistente")
    return "Unidade não encontrada";
  if (erro.status === 400 && campo === "unidade" && motivo === "mesma_unidade")
    return "A conversa já está nesta unidade";
  if (erro.status === 409 && campo === "encerrada") return "Conversa finalizada";
  if (erro.status === 409 && campo === "simulada")
    return "Conversa de simulação não pode ser transferida";
  if (
    erro.status === 409 &&
    (motivo === "CHANNEL_UNAVAILABLE" ||
      detail === "CHANNEL_UNAVAILABLE" ||
      erro.message === "CHANNEL_UNAVAILABLE")
  )
    return "Canal indisponível";
  if (erro.status === 502)
    return "A mensagem ao cliente não saiu; nada foi transferido. Tente de novo.";
  return erro.message;
}
