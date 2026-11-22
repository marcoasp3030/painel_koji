/**
 * BLOQ1: bloquear / desbloquear cliente.
 * Contrato: gateway/docs/ESPEC_BLOQ1.md. Papel mínimo: supervisor.
 */
import { peloMenos, type PapelAcesso } from "@/lib/acesso/papeis";

export const AVISO_BLOQUEAR_CLIENTE =
  "As mensagens deste cliente deixam de chegar: o agente não responde e nada aparece no painel. Você pode desbloquear em Contatos → Bloqueados.";

export const LIMITE_MOTIVO_BLOQUEIO = 300;

/** Supervisor, gestor e plataforma. */
export function podeBloquearCliente(papel: PapelAcesso | null | undefined): boolean {
  return peloMenos(papel, "supervisor");
}

export function mensagemErroBloquear(erro: {
  mensagem?: string | null;
  status?: number;
}): string {
  if (erro.status === 404) return "Contato não encontrado.";
  if (erro.status === 403) return "Só o supervisor pode bloquear ou desbloquear.";
  const m = erro.mensagem?.trim();
  return m || "Não foi possível alterar o bloqueio.";
}
