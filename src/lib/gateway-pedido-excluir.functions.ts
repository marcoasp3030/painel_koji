/** PED-EXC: excluir pedido (sistema, iFood ou 99Food). Papel mínimo: supervisor. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { empresa } from "./gateway/esquemas";
import {
  mensagemErroExcluirPedido,
  normalizarMotivoExclusao,
  type OrigemExclusaoPedido,
} from "./pedido-excluir";

const motivo = z
  .string()
  .transform(normalizarMotivoExclusao)
  .pipe(z.string().min(3).max(300));

const numeroSistema = z.string().regex(/^[0-9]{1,20}$/);
const orderIdIfood = z.string().regex(/^[A-Za-z0-9-]{8,80}$/);
const orderIdFood99 = z.string().regex(/^[0-9]{1,30}$/);

export type ResultadoExcluirPedido = {
  ok: true;
  origem: OrigemExclusaoPedido | string;
  pedido: string;
  excluido_em: string;
};

async function chamarExclusao(
  context: unknown,
  empresaId: string | null | undefined,
  caminho: string[],
  motivoTexto: string,
): Promise<ResultadoExcluirPedido> {
  const g = await import("./gateway/painel.server");
  return g.executar(context, async (sessao) => {
    const t = await sessao.tenant(empresaId);
    try {
      const { dados } = await t.chamar<ResultadoExcluirPedido>("POST", caminho, {
        corpo: { motivo: motivoTexto },
      });
      return dados;
    } catch (e) {
      const { GatewayErro, mensagemParaUsuario } = await import("./gateway/erros");
      if (e instanceof GatewayErro) {
        throw new Error(
          mensagemErroExcluirPedido({
            mensagem: e.message,
            status: e.status,
            detalhes: e.detalhes,
          }) || mensagemParaUsuario(e),
        );
      }
      throw e;
    }
  });
}

export const excluirPedidoSistema = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ empresa, numero: numeroSistema, motivo }).parse(d),
  )
  .handler(async ({ data, context }) =>
    chamarExclusao(context, data.empresa, ["pedidos", data.numero, "excluir"], data.motivo),
  );

export const excluirPedidoIfood = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ empresa, order_id: orderIdIfood, motivo }).parse(d),
  )
  .handler(async ({ data, context }) =>
    chamarExclusao(
      context,
      data.empresa,
      ["ifood", "pedidos", data.order_id, "excluir"],
      data.motivo,
    ),
  );

export const excluirPedidoFood99 = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ empresa, order_id: orderIdFood99, motivo }).parse(d),
  )
  .handler(async ({ data, context }) =>
    chamarExclusao(
      context,
      data.empresa,
      ["99food", "pedidos", data.order_id, "excluir"],
      data.motivo,
    ),
  );
