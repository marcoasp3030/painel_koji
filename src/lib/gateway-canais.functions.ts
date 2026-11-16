/** Canais do gateway. Criar, ativar, rotacionar e excluir são do admin da plataforma. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { ResultadoExcluirCanal } from "./canal-excluir";
import { empresa, idRecurso } from "./gateway/esquemas";
import type { CanalGateway, Pagina } from "./gateway/tipos";

export const listarCanais = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const { dados } = await t.chamar<Pagina<CanalGateway>>("GET", ["canais"], {
        query: { limite: 99 },
      });
      const o = await import("./gateway/ocultos");
      return { ...dados, itens: o.filtrarCanais(t.papel, dados.itens, await o.agentesOcultos(t)) };
    });
  });

const credenciaisUazapi = z.object({
  base_url: z.string().url().max(500),
  token: z.string().min(1).max(500),
});
const credenciaisMeta = z.object({
  phone_number_id: z.string().regex(/^[0-9]{5,30}$/),
  waba_id: z.string().regex(/^[0-9]{5,30}$/),
  token: z.string().regex(/^[A-Za-z0-9_\-.|]{20,1000}$/),
});

export const criarCanal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        tipo: z.enum(["api", "uazapi", "meta"]),
        nome: z.string().trim().min(1).max(200),
        agente_id: idRecurso,
        publico: z.enum(["clientes", "interno"]),
        ativo: z.boolean(),
        credenciais: z.union([credenciaisUazapi, credenciaisMeta]).nullish(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const { empresa: _empresa, credenciais, ...corpo } = data;
      try {
        // A resposta traz webhook_url (uazapi/api) ou meta {numero,…}. Segredos não voltam.
        const { dados } = await t.chamar<CanalGateway & { webhook_url?: string }>(
          "POST",
          ["canais"],
          {
            corpo: credenciais ? { ...corpo, credenciais } : corpo,
          },
        );
        return dados;
      } catch (e) {
        const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
        const { mensagemErroMeta } = await import("./meta");
        if (e instanceof GatewayErro) {
          throw new Error(
            mensagemErroMeta({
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

export const alterarCanal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        canal: idRecurso,
        // CANAL-EDITAR: nome e/ou agente_id; ativo continua no interruptor da lista.
        dados: z
          .object({
            ativo: z.boolean(),
            nome: z.string().trim().min(1).max(200),
            agente_id: z.string().min(1).max(100),
          })
          .partial()
          .strict(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      try {
        const { dados } = await t.chamar<CanalGateway>("PATCH", ["canais", data.canal], {
          corpo: data.dados,
        });
        return dados;
      } catch (e) {
        const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
        const { mensagemErroEditarCanal } = await import("./canal-editar");
        if (e instanceof GatewayErro) {
          // CANAL-EDITAR: 404/400 só no fluxo nome/agente; ativo usa mensagem padrão.
          const edicao = "nome" in data.dados || "agente_id" in data.dados;
          throw new Error(
            (edicao
              ? mensagemErroEditarCanal({
                  mensagem: e.message,
                  status: e.status,
                  detalhes: e.detalhes,
                })
              : null) || mensagemParaUsuario(e),
          );
        }
        throw e;
      }
    });
  });

export const rotacionarSegredoCanal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, canal: idRecurso }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const { dados } = await t.chamar<{
        id: string;
        webhook_url: string;
        webhook_uazapi?: import("./gateway/tipos").WebhookUazapi;
      }>("POST", ["canais", data.canal, "rotacionar-segredo"]);
      return dados;
    });
  });

/** Refaz o cadastro do webhook na instância uazapi (não devolve a URL). */
export const refazerWebhookCanal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, canal: idRecurso }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const { dados } = await t.chamar<{
        id: string;
        webhook_uazapi: import("./gateway/tipos").WebhookUazapi;
      }>("POST", ["canais", data.canal, "webhook"], { corpo: {} });
      return dados;
    });
  });

export const MOTIVO_WEBHOOK_UAZAPI: Record<string, string> = {
  sem_credenciais: "Faltam o endereço e o token da instância.",
  provedor_recusou: "A uazapi recusou o cadastro do webhook.",
  provedor_inacessivel: "Não foi possível falar com a uazapi.",
  endereco_publico_ausente: "O gateway não tem endereço público para o webhook.",
};

export function textoWebhookUazapi(w: import("./gateway/tipos").WebhookUazapi | undefined) {
  if (!w) return null;
  if (w.registrado) return "Webhook cadastrado na instância uazapi.";
  const motivo = w.motivo ? (MOTIVO_WEBHOOK_UAZAPI[w.motivo] ?? w.motivo) : "Motivo não informado.";
  return `Webhook não cadastrado: ${motivo}`;
}

export type ErroExcluirCanal = {
  ok: false;
  motivo: "ativo" | "confirmacao" | "nao_encontrado";
  mensagem: string;
};

/** CANAL-EXC: apaga o canal desativado e o histórico das conversas. Só plataforma. */
export const excluirCanal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        canal: idRecurso,
        confirmacao: z.string().trim().min(1).max(255),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<ResultadoExcluirCanal | ErroExcluirCanal> => {
    const g = await import("./gateway/painel.server");
    const { GatewayErro } = await import("./gateway/erros");
    const { AcessoNegado } = await import("./gateway/modulo.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      if (t.papel !== "plataforma") {
        throw new AcessoNegado("Só a plataforma pode excluir um canal.");
      }
      try {
        const { dados } = await t.chamar<ResultadoExcluirCanal>("DELETE", ["canais", data.canal], {
          corpo: { confirmacao: data.confirmacao },
        });
        return dados;
      } catch (e) {
        if (!(e instanceof GatewayErro)) throw e;
        if (e.status === 409 && e.detalhes["campo"] === "ativo") {
          return { ok: false, motivo: "ativo", mensagem: "Desative o canal antes de excluir." };
        }
        if (e.status === 400 && e.detalhes["campo"] === "confirmacao") {
          return { ok: false, motivo: "confirmacao", mensagem: "O nome não confere." };
        }
        if (e.status === 404) {
          return { ok: false, motivo: "nao_encontrado", mensagem: "Canal não encontrado" };
        }
        throw e;
      }
    });
  });
