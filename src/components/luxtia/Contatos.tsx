/** BLOQ1: lista de contatos + aba Bloqueados com desbloquear. */
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Ban, Search } from "lucide-react";
import { toast } from "sonner";
import { dataHora, type ContextoGateway } from "@/components/luxtia/Gateway";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { telefoneParaPapel } from "@/lib/acesso/papeis";
import {
  desbloquearContato,
  listarContatos,
  listarContatosBloqueados,
} from "@/lib/gateway-contatos.functions";
import type { ContatoPainel } from "@/lib/gateway/conversas";
import { podeBloquearCliente } from "@/lib/contato-bloquear";

type Aba = "todos" | "bloqueados";

export function Contatos({ ctx }: { ctx: ContextoGateway }) {
  const [aba, setAba] = useState<Aba>("todos");
  const [busca, setBusca] = useState("");
  const [buscaFinal, setBuscaFinal] = useState("");
  const cache = useQueryClient();
  const listar = useServerFn(listarContatos);
  const bloqueadosFn = useServerFn(listarContatosBloqueados);
  const desbloquear = useServerFn(desbloquearContato);
  const pode = podeBloquearCliente(ctx.papel);

  const todos = useQuery({
    queryKey: ["contatos", ctx.empresa, buscaFinal],
    queryFn: () => listar({ data: { empresa: ctx.empresa, busca: buscaFinal || undefined } }),
    enabled: aba === "todos" && Boolean(ctx.empresa),
  });

  const bloqueados = useQuery({
    queryKey: ["contatos-bloqueados", ctx.empresa],
    queryFn: () => bloqueadosFn({ data: { empresa: ctx.empresa } }),
    enabled: aba === "bloqueados" && Boolean(ctx.empresa) && pode,
  });

  const mutDesbloquear = useMutation({
    mutationFn: (id: string) => desbloquear({ data: { empresa: ctx.empresa, contato: id } }),
    onSuccess: async () => {
      toast.success("Cliente desbloqueado.");
      await cache.invalidateQueries({ queryKey: ["contatos-bloqueados", ctx.empresa] });
      await cache.invalidateQueries({ queryKey: ["contatos", ctx.empresa] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const itens = aba === "todos" ? (todos.data?.itens ?? []) : (bloqueados.data?.itens ?? []);
  const carregando = aba === "todos" ? todos.isLoading : bloqueados.isLoading;
  const erro =
    aba === "todos"
      ? todos.error instanceof Error
        ? todos.error.message
        : null
      : bloqueados.error instanceof Error
        ? bloqueados.error.message
        : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-base-200 bg-card px-4 py-2">
        <div role="tablist" aria-label="Lista de contatos" className="flex gap-1">
          {(
            [
              ["todos", "Todos"],
              ["bloqueados", "Bloqueados"],
            ] as const
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              role="tab"
              aria-selected={aba === valor}
              className={`rounded px-2.5 py-1 text-sm transition-colors ${
                aba === valor
                  ? "bg-purple-100 font-semibold text-purple-800"
                  : "text-ink-500 hover:text-ink-900"
              }`}
              onClick={() => setAba(valor)}
            >
              {rotulo}
            </button>
          ))}
        </div>
        {aba === "todos" ? (
          <form
            className="ml-auto flex min-w-[12rem] max-w-sm flex-1 items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              setBuscaFinal(busca.trim());
            }}
          >
            <Input
              value={busca}
              maxLength={200}
              placeholder="Buscar nome ou telefone"
              aria-label="Buscar contatos"
              className="h-8"
              onChange={(e) => setBusca(e.target.value)}
            />
            <Button type="submit" size="sm" variant="outline" className="h-8 shrink-0">
              <Search className="size-3.5" aria-hidden />
              Buscar
            </Button>
          </form>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {carregando ? (
          <p className="p-6 text-sm text-ink-500">Carregando…</p>
        ) : erro ? (
          <p role="alert" className="p-6 text-sm text-destructive">
            {erro}
          </p>
        ) : itens.length === 0 ? (
          <p className="p-6 text-sm text-ink-500">
            {aba === "bloqueados" ? "Nenhum cliente bloqueado." : "Nenhum contato encontrado."}
          </p>
        ) : aba === "bloqueados" ? (
          <ul className="divide-y divide-base-200">
            {itens.map((c) => (
              <li key={c.id} className="flex flex-wrap items-start gap-3 px-4 py-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink-900">
                    <span className="truncate">{c.nome_exibicao || "Sem nome"}</span>
                    <SeloBloqueado />
                  </p>
                  <p className="text-xs text-ink-500">
                    {telefoneParaPapel(ctx.papel, c.telefone_formatado || c.telefone) || "—"}
                  </p>
                  <dl className="mt-1 grid gap-x-4 gap-y-0.5 text-xs text-ink-700 sm:grid-cols-2">
                    <div>
                      <dt className="inline text-ink-500">Desde </dt>
                      <dd className="inline">{dataHora(c.bloqueado_em)}</dd>
                    </div>
                    <div>
                      <dt className="inline text-ink-500">Por </dt>
                      <dd className="inline">{c.bloqueado_por || "—"}</dd>
                    </div>
                    {c.bloqueio_motivo ? (
                      <div className="sm:col-span-2">
                        <dt className="inline text-ink-500">Motivo </dt>
                        <dd className="inline">{c.bloqueio_motivo}</dd>
                      </div>
                    ) : null}
                    <div>
                      <dt className="inline text-ink-500">Mensagens barradas </dt>
                      <dd className="inline tabular-nums">{c.mensagens_bloqueadas ?? 0}</dd>
                    </div>
                    {c.ultima_bloqueada_em ? (
                      <div>
                        <dt className="inline text-ink-500">Última barrada </dt>
                        <dd className="inline">{dataHora(c.ultima_bloqueada_em)}</dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
                {pode ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={mutDesbloquear.isPending}
                    onClick={() => {
                      if (window.confirm("Desbloquear este cliente?")) mutDesbloquear.mutate(c.id);
                    }}
                  >
                    Desbloquear
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <ul className="divide-y divide-base-200">
            {itens.map((c) => (
              <LinhaContato key={c.id} c={c} papel={ctx.papel} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function LinhaContato({
  c,
  papel,
}: {
  c: ContatoPainel;
  papel: ContextoGateway["papel"];
}) {
  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium text-ink-900">
          <span className="min-w-0 truncate">{c.nome_exibicao || "Sem nome"}</span>
          {c.bloqueado ? <SeloBloqueado /> : null}
        </p>
        <p className="truncate text-xs text-ink-500">
          {telefoneParaPapel(papel, c.telefone_formatado || c.telefone) || "—"}
          {typeof c.conversas === "number" ? ` · ${c.conversas} conversa(s)` : ""}
        </p>
      </div>
    </li>
  );
}

function SeloBloqueado() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded border border-destructive/30 bg-destructive/10 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-destructive">
      <Ban className="size-2.5" aria-hidden />
      Bloqueado
    </span>
  );
}
