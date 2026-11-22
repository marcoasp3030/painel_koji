/** ROT1 / ATD-CAB: GET/PUT/DELETE do roteiro de menus fixos do agente. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { empresa, idRecurso as idAgente } from "./gateway/esquemas";
import {
  mensagemErroRoteiro,
  normalizarRoteiro,
  type RespostaRoteiro,
  type Roteiro,
} from "./gateway/roteiro";

export const lerRoteiro = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, agente: idAgente }).parse(d))
  .handler(async ({ data, context }): Promise<RespostaRoteiro> => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      await (await import("./gateway/ocultos")).exigirAgenteVisivel(t, data.agente);
      const { dados } = await t.chamar<{ roteiro: unknown; atualizado_em: string | null }>(
        "GET",
        ["agentes", data.agente, "roteiro"],
      );
      return {
        roteiro: normalizarRoteiro(dados.roteiro),
        atualizado_em: dados.atualizado_em ?? null,
      };
    });
  });

export const salvarRoteiro = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        agente: idAgente,
        roteiro: z.record(z.string(), z.unknown()),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<RespostaRoteiro> => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      await (await import("./gateway/ocultos")).exigirAgenteVisivel(t, data.agente);
      try {
        const { dados } = await t.chamar<{ roteiro: unknown; atualizado_em: string | null }>(
          "PUT",
          ["agentes", data.agente, "roteiro"],
          { corpo: data.roteiro as Roteiro },
        );
        return {
          roteiro: normalizarRoteiro(dados.roteiro),
          atualizado_em: dados.atualizado_em ?? null,
        };
      } catch (e) {
        const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
        if (e instanceof GatewayErro) {
          throw new Error(
            mensagemErroRoteiro(e.detalhes) ||
              (typeof e.detalhes["detail"] === "object" && e.detalhes["detail"]
                ? mensagemErroRoteiro(e.detalhes["detail"] as Record<string, unknown>)
                : null) ||
              mensagemParaUsuario(e),
          );
        }
        throw e;
      }
    });
  });

export const removerRoteiro = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, agente: idAgente }).parse(d))
  .handler(async ({ data, context }): Promise<RespostaRoteiro> => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      await (await import("./gateway/ocultos")).exigirAgenteVisivel(t, data.agente);
      const { dados } = await t.chamar<{ roteiro: null; atualizado_em: null }>(
        "DELETE",
        ["agentes", data.agente, "roteiro"],
      );
      return { roteiro: null, atualizado_em: dados.atualizado_em ?? null };
    });
  });
