/** Contatos + BLOQ1: listar, bloqueados, bloquear e desbloquear. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { LIMITE_MOTIVO_BLOQUEIO } from "./contato-bloquear";
import { empresa, idRecurso } from "./gateway/esquemas";
import type { ContatoPainel } from "./gateway/conversas";

const contatoId = idRecurso;

export const listarContatos = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ empresa, busca: z.string().max(200).optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const query: Record<string, string> = {};
      if (data.busca?.trim()) query["busca"] = data.busca.trim();
      const { dados } = await t.chamar<{ itens: ContatoPainel[] }>("GET", ["contatos"], { query });
      return dados;
    });
  });

export const listarContatosBloqueados = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const { dados } = await t.chamar<{ itens: ContatoPainel[] }>("GET", ["contatos-bloqueados"]);
      return dados;
    });
  });

export const bloquearContato = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        contato: contatoId,
        motivo: z.string().trim().max(LIMITE_MOTIVO_BLOQUEIO).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      try {
        const corpo =
          data.motivo && data.motivo.length > 0 ? { motivo: data.motivo } : undefined;
        const { dados } = await t.chamar<ContatoPainel>(
          "POST",
          ["contatos", data.contato, "bloquear"],
          corpo ? { corpo } : {},
        );
        return dados;
      } catch (e) {
        const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
        const { mensagemErroBloquear } = await import("./contato-bloquear");
        if (e instanceof GatewayErro) {
          throw new Error(
            mensagemErroBloquear({ mensagem: mensagemParaUsuario(e), status: e.status }),
          );
        }
        throw e;
      }
    });
  });

export const desbloquearContato = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, contato: contatoId }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      try {
        const { dados } = await t.chamar<ContatoPainel>("POST", [
          "contatos",
          data.contato,
          "desbloquear",
        ]);
        return dados;
      } catch (e) {
        const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
        const { mensagemErroBloquear } = await import("./contato-bloquear");
        if (e instanceof GatewayErro) {
          throw new Error(
            mensagemErroBloquear({ mensagem: mensagemParaUsuario(e), status: e.status }),
          );
        }
        throw e;
      }
    });
  });
