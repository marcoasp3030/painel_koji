/** VIS1: GET/PUT visão por papel. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { empresa } from "./gateway/esquemas";
import {
  AVISO_TELA_OCULTA,
  mensagemErroVisao,
  PAPEIS_VISAO,
  type OcultasVisao,
  type VisaoEmpresa,
} from "./gateway/visao";

const ocultasSchema = z
  .record(z.enum(PAPEIS_VISAO), z.array(z.string().min(1).max(60)).max(50))
  .default({});

export const obterVisao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa }).parse(d))
  .handler(async ({ data, context }): Promise<VisaoEmpresa> => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const { dados } = await t.chamar<VisaoEmpresa>("GET", ["visao"]);
      return {
        telas: Array.isArray(dados.telas) ? dados.telas : [],
        ocultas: dados.ocultas && typeof dados.ocultas === "object" ? dados.ocultas : {},
        minhas: Array.isArray(dados.minhas) ? dados.minhas : [],
        atualizado_por: dados.atualizado_por ?? null,
        atualizado_em: dados.atualizado_em ?? null,
      };
    });
  });

export const gravarVisao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ empresa, ocultas: ocultasSchema }).parse(d ?? {}),
  )
  .handler(async ({ data, context }): Promise<VisaoEmpresa> => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      if (!sessao.perfil.superAdmin) {
        const { AcessoNegado } = await import("./gateway/modulo.server");
        throw new AcessoNegado("Só a plataforma altera a visão por papel.");
      }
      const t = await sessao.tenant(data.empresa);
      try {
        const { dados } = await t.chamar<VisaoEmpresa>("PUT", ["visao"], {
          corpo: { ocultas: data.ocultas as OcultasVisao },
        });
        return {
          telas: Array.isArray(dados.telas) ? dados.telas : [],
          ocultas: dados.ocultas && typeof dados.ocultas === "object" ? dados.ocultas : {},
          minhas: Array.isArray(dados.minhas) ? dados.minhas : [],
          atualizado_por: dados.atualizado_por ?? null,
          atualizado_em: dados.atualizado_em ?? null,
        };
      } catch (e) {
        const { GatewayErro } = await import("./gateway/erros");
        if (e instanceof GatewayErro) {
          const motivo =
            typeof e.detalhes["motivo"] === "string" ? e.detalhes["motivo"] : null;
          throw new Error(mensagemErroVisao(motivo) ?? e.message);
        }
        throw e;
      }
    });
  });

/** Confere se a sessão ainda vê a tela (para Usuários e outras rotas só do painel). */
export async function exigirTelaVisao(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: { papel: string; chamar: (m: "GET", p: string[]) => Promise<{ dados: VisaoEmpresa }> },
  id: string,
) {
  if (t.papel === "plataforma") return;
  const { dados } = await t.chamar("GET", ["visao"]);
  const minhas = Array.isArray(dados.minhas) ? dados.minhas : [];
  if (!minhas.includes(id)) throw new Error(AVISO_TELA_OCULTA);
}
