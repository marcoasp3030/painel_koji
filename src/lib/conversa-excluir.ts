/**
 * CONV-EXC: excluir conversa pelo painel (soft-delete no gateway).
 * Só gestor e plataforma.
 */
import { peloMenos, type PapelAcesso } from "@/lib/acesso/papeis";

export const AVISO_EXCLUIR_CONVERSA =
  "A conversa some da lista com todo o histórico até agora. Se o cliente escrever de novo, ela volta só com as mensagens novas. Não dá para desfazer pelo painel.";

/** Gestor e plataforma; supervisor e funcionário não. */
export function podeExcluirConversa(papel: PapelAcesso | null | undefined): boolean {
  return peloMenos(papel, "gestor");
}

export function mensagemErroExcluirConversa(erro: {
  mensagem?: string | null;
  status?: number;
}): string {
  if (erro.status === 404) return "Conversa não encontrada.";
  if (erro.status === 403) return "Só o gestor pode excluir a conversa.";
  const m = erro.mensagem?.trim();
  return m || "Não foi possível excluir a conversa.";
}
