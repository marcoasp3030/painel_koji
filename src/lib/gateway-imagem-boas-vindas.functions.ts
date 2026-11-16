/** IMG-BV: imagem de boas-vindas do agente. Prévia e envio só pelo servidor. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { empresa, idRecurso as idAgente } from "./gateway/esquemas";
import type { MetaImagemBoasVindas } from "./imagem-boas-vindas";

export const lerImagemBoasVindas = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, agente: idAgente }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      await (await import("./gateway/ocultos")).exigirAgenteVisivel(t, data.agente);
      const { dados } = await t.chamar<{ imagem: MetaImagemBoasVindas | null }>(
        "GET",
        ["agentes", data.agente, "imagem-boas-vindas"],
      );
      return dados;
    });
  });

/** Bytes da imagem em base64 (para a prévia). A chave fica no servidor. */
export const baixarArquivoImagemBoasVindas = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, agente: idAgente }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      await (await import("./gateway/ocultos")).exigirAgenteVisivel(t, data.agente);
      const { dados } = await t.chamar<{ nome: string; tipo: string; base64: string }>(
        "GET",
        ["agentes", data.agente, "imagem-boas-vindas", "arquivo"],
        { arquivo: true },
      );
      return dados;
    });
  });

export const enviarImagemBoasVindas = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        agente: idAgente,
        // ~2 MB em binário ≈ 2,8 MiB em base64.
        conteudo: z.string().min(8).max(2_800_000),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      await (await import("./gateway/ocultos")).exigirAgenteVisivel(t, data.agente);
      try {
        const { dados } = await t.chamar<{ imagem: MetaImagemBoasVindas }>(
          "PUT",
          ["agentes", data.agente, "imagem-boas-vindas"],
          { corpo: { conteudo: data.conteudo } },
        );
        return dados;
      } catch (e) {
        const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
        const { mensagemErroImagemBoasVindas } = await import("./imagem-boas-vindas");
        if (e instanceof GatewayErro) {
          throw new Error(
            mensagemErroImagemBoasVindas({
              mensagem: e.message,
              status: e.status,
              detalhes: e.detalhes,
            }) || mensagemParaUsuario(e),
          );
        }
        throw e;
      }
    });
  });

export const removerImagemBoasVindas = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, agente: idAgente }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      await (await import("./gateway/ocultos")).exigirAgenteVisivel(t, data.agente);
      const { dados } = await t.chamar<{ imagem: null }>(
        "DELETE",
        ["agentes", data.agente, "imagem-boas-vindas"],
      );
      return dados;
    });
  });
