/**
 * PED-EXC: excluir pedido pelo painel (sistema, iFood e 99Food).
 * Soft-delete no gateway; não dá para desfazer pelo painel.
 */
import { peloMenos, type PapelAcesso } from "@/lib/acesso/papeis";

export type OrigemExclusaoPedido = "sistema" | "ifood" | "99food";

export const AVISO_EXCLUIR_PEDIDO =
  "O pedido some das listas e da Visão de vendas. Não dá para desfazer pelo painel.";

export const AVISO_EXCLUIR_PEDIDO_PLATAFORMA =
  "No iFood/99Food ele continua existindo.";

/** Texto completo do diálogo conforme a tela. */
export function avisoExcluirPedido(origem: OrigemExclusaoPedido): string {
  if (origem === "sistema") return AVISO_EXCLUIR_PEDIDO;
  return `${AVISO_EXCLUIR_PEDIDO} ${AVISO_EXCLUIR_PEDIDO_PLATAFORMA}`;
}

/** Supervisor, gestor e plataforma. */
export function podeExcluirPedido(papel: PapelAcesso | null | undefined): boolean {
  return peloMenos(papel, "supervisor");
}

/** Motivo: 3–300 caracteres; espaços repetidos viram um só (como no gateway). */
export function normalizarMotivoExclusao(motivo: string): string {
  return motivo.trim().replace(/\s+/g, " ");
}

export function problemaMotivoExclusao(motivo: string): string | null {
  const m = normalizarMotivoExclusao(motivo);
  if (m.length < 3) return "Informe um motivo com pelo menos 3 caracteres.";
  if (m.length > 300) return "O motivo pode ter até 300 caracteres.";
  return null;
}

export function mensagemErroExcluirPedido(erro: {
  mensagem?: string | null;
  status?: number;
  detalhes?: Record<string, unknown> | null;
}): string {
  if (erro.status === 404) return "Pedido não encontrado ou já excluído.";
  const campo = erro.detalhes?.["campo"];
  const m = erro.mensagem?.trim();
  if (erro.status === 400 && (campo === "motivo" || !m)) {
    return m || "Informe um motivo com pelo menos 3 caracteres.";
  }
  return m || "Não foi possível excluir o pedido.";
}
