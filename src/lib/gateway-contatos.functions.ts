/** Contatos CONT2 + BLOQ1: listar (paginação), bloqueados, bloquear, desbloquear, nome, exportar, anonimizar. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { LIMITE_MOTIVO_BLOQUEIO } from "./contato-bloquear";
import { empresa, idRecurso } from "./gateway/esquemas";
import type { ContatoPainel } from "./gateway/conversas";
import { MOTIVO_NOME, validarNomeCadastro } from "./gateway/conversas";
import type { CanalFiltroContatos, OrdemContatos, PaginaContatos } from "./gateway/contatos";

const contatoId = idRecurso;

export const listarContatos = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        busca: z.string().max(200).optional(),
        ordem: z.enum(["recentes", "nome"]).optional(),
        canal: z.enum(["uazapi", "meta", "api"]).optional(),
        limite: z.number().int().min(1).max(100).optional(),
        deslocamento: z.number().int().min(0).max(100_000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<PaginaContatos> => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const query: Record<string, string | number> = {
        ordem: (data.ordem ?? "recentes") as OrdemContatos,
        limite: data.limite ?? 100,
        deslocamento: data.deslocamento ?? 0,
      };
      if (data.busca?.trim()) query["busca"] = data.busca.trim();
      if (data.canal) query["canal"] = data.canal as Exclude<CanalFiltroContatos, "">;
      const { dados } = await t.chamar<PaginaContatos>("GET", ["contatos"], { query });
      return {
        itens: Array.isArray(dados.itens) ? dados.itens : [],
        total: typeof dados.total === "number" ? dados.total : 0,
        bloqueados: typeof dados.bloqueados === "number" ? dados.bloqueados : 0,
        proximo: typeof dados.proximo === "number" ? dados.proximo : null,
      };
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

/** PATCH do nome de cadastro a partir da tela Contatos (sem conversa). */
export const alterarNomeContato = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ empresa, contato: contatoId, nome: z.string().max(200).nullable() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    const { GatewayErro } = await import("./gateway/erros");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const validado = validarNomeCadastro(data.nome ?? "");
      if (!validado.ok) {
        throw new GatewayErro({
          codigo: "VALIDATION_ERROR",
          status: 400,
          mensagem: MOTIVO_NOME[validado.motivo] ?? "Nome inválido.",
          detalhes: { campo: "nome", motivo: validado.motivo },
        });
      }
      try {
        const { dados } = await t.chamar<ContatoPainel>("PATCH", ["contatos", data.contato], {
          corpo: { nome: validado.nome },
        });
        return dados;
      } catch (e) {
        if (!(e instanceof GatewayErro)) throw e;
        if (e.status === 409) {
          throw new Error("Este contato foi anonimizado; o nome não pode ser alterado.");
        }
        throw new Error(e.message);
      }
    });
  });

/** LGPD: exportar dados do contato (gestor+). */
export const exportarContato = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ empresa, contato: contatoId }).parse(d))
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      const { dados } = await t.chamar<Record<string, unknown>>("GET", [
        "contatos",
        data.contato,
        "exportar",
      ]);
      return dados as Record<string, unknown>;
    });
  });

/** LGPD: anonimizar (gestor+). Confirmação = telefone ou e-mail do contato. */
export const anonimizarContato = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        empresa,
        contato: contatoId,
        confirmacao: z.string().trim().min(1).max(255),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const g = await import("./gateway/painel.server");
    return g.executar(context, async (sessao) => {
      const t = await sessao.tenant(data.empresa);
      try {
        const { dados } = await t.chamar<{ ok: true; anonimizado: true }>(
          "DELETE",
          ["contatos", data.contato],
          { corpo: { confirmacao: data.confirmacao } },
        );
        return dados;
      } catch (e) {
        const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
        if (e instanceof GatewayErro) {
          if (e.status === 400) throw new Error("Confirmação inválida. Digite o telefone ou o e-mail.");
          if (e.status === 409) throw new Error("Contato já anonimizado.");
          throw new Error(mensagemParaUsuario(e));
        }
        throw e;
      }
    });
  });
