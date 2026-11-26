/**
 * VIS1: grade Visão por papel na página da empresa (admin da plataforma).
 */
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { dataHora } from "@/components/luxtia/Gateway";
import { gravarVisao, obterVisao } from "@/lib/gateway-visao.functions";
import {
  GRUPOS_VISAO,
  ocultasDoRascunho,
  PAPEIS_VISAO,
  rascunhoDeOcultas,
  ROTULO_PAPEL_VISAO,
  type OcultasVisao,
  type PapelVisao,
  type TelaVisao,
} from "@/lib/gateway/visao";

export function VisaoPorPapel({ empresa }: { empresa: string }) {
  const cache = useQueryClient();
  const ler = useServerFn(obterVisao);
  const gravar = useServerFn(gravarVisao);
  const q = useQuery({
    queryKey: ["gateway", "visao", empresa],
    queryFn: () => ler({ data: { empresa } }),
    staleTime: 15_000,
  });
  const [rascunho, setRascunho] = useState<Record<PapelVisao, Set<string>> | null>(null);

  useEffect(() => {
    if (!q.data) return;
    setRascunho(rascunhoDeOcultas(q.data.telas, q.data.ocultas));
  }, [q.data]);

  const salvado = useMemo(() => {
    if (!q.data || !rascunho) return true;
    return (
      JSON.stringify(ocultasDoRascunho(q.data.telas, rascunho)) ===
      JSON.stringify(normalizarOcultas(q.data.ocultas))
    );
  }, [q.data, rascunho]);

  const mut = useMutation({
    mutationFn: (ocultas: OcultasVisao) => gravar({ data: { empresa, ocultas } }),
    onSuccess: async (dados) => {
      toast.success("Visão por papel salva.");
      setRascunho(rascunhoDeOcultas(dados.telas, dados.ocultas));
      await cache.invalidateQueries({ queryKey: ["gateway", "visao", empresa] });
      await cache.invalidateQueries({ queryKey: ["gateway", "visao-menu"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (q.isLoading) {
    return (
      <section aria-label="Visão por papel" className="space-y-2 border-t border-base-200 pt-3">
        <h2 className="text-sm font-medium text-ink-900">Visão por papel</h2>
        <p className="text-xs text-ink-500">Carregando…</p>
      </section>
    );
  }
  if (q.error || !q.data || !rascunho) {
    return (
      <section aria-label="Visão por papel" className="space-y-2 border-t border-base-200 pt-3">
        <h2 className="text-sm font-medium text-ink-900">Visão por papel</h2>
        <p role="alert" className="text-sm text-destructive">
          {q.error instanceof Error ? q.error.message : "Não foi possível carregar a visão."}
        </p>
      </section>
    );
  }

  const telas = q.data.telas;
  const porId = new Map(telas.map((t) => [t.id, t]));

  function alternar(papel: PapelVisao, id: string, marcado: boolean) {
    setRascunho((prev) => {
      if (!prev) return prev;
      const prox = {
        gestor: new Set(prev.gestor),
        supervisor: new Set(prev.supervisor),
        funcionario: new Set(prev.funcionario),
      };
      if (marcado) prox[papel].add(id);
      else prox[papel].delete(id);
      return prox;
    });
  }

  return (
    <section aria-label="Visão por papel" className="space-y-3 border-t border-base-200 pt-3">
      <div>
        <h2 className="text-sm font-medium text-ink-900">Visão por papel</h2>
        <p className="mt-0.5 text-xs text-ink-500">
          Só dá para tirar telas do padrão de cada papel. Caixas desabilitadas estão fora do
          padrão.
        </p>
        {q.data.atualizado_em ? (
          <p className="mt-1 text-xs text-ink-500">
            Última alteração
            {q.data.atualizado_por ? ` por ${q.data.atualizado_por}` : ""} ·{" "}
            {dataHora(q.data.atualizado_em)}
          </p>
        ) : (
          <p className="mt-1 text-xs text-ink-500">Ainda no padrão desta empresa.</p>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-base-200">
        <table className="w-full min-w-[28rem] text-left text-xs">
          <thead className="bg-base-50 text-ink-500">
            <tr>
              <th className="px-2 py-1.5 font-medium">Tela</th>
              {PAPEIS_VISAO.map((p) => (
                <th key={p} className="px-2 py-1.5 text-center font-medium">
                  {ROTULO_PAPEL_VISAO[p]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-base-200">
            {GRUPOS_VISAO.map((grupo) => (
              <GrupoLinhas
                key={grupo.nome}
                nome={grupo.nome}
                ids={grupo.ids}
                porId={porId}
                rascunho={rascunho}
                onAlternar={alternar}
                ocupado={mut.isPending}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={salvado || mut.isPending}
          onClick={() => mut.mutate(ocultasDoRascunho(telas, rascunho))}
        >
          {mut.isPending ? "Salvando…" : "Salvar"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={mut.isPending}
          onClick={() => {
            if (
              window.confirm(
                "Voltar ao padrão? Gestor, supervisor e funcionário voltam a ver todas as telas do menu.",
              )
            )
              mut.mutate({});
          }}
        >
          Voltar ao padrão
        </Button>
      </div>
    </section>
  );
}

function GrupoLinhas({
  nome,
  ids,
  porId,
  rascunho,
  onAlternar,
  ocupado,
}: {
  nome: string;
  ids: string[];
  porId: Map<string, TelaVisao>;
  rascunho: Record<PapelVisao, Set<string>>;
  onAlternar: (papel: PapelVisao, id: string, marcado: boolean) => void;
  ocupado: boolean;
}) {
  const linhas = ids.map((id) => porId.get(id)).filter(Boolean) as TelaVisao[];
  if (!linhas.length) return null;
  return (
    <>
      <tr className="bg-base-50/80">
        <td colSpan={4} className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink-500">
          {nome}
        </td>
      </tr>
      {linhas.map((t) => (
        <tr key={t.id}>
          <td className="px-2 py-1.5 text-ink-900">{t.rotulo}</td>
          {PAPEIS_VISAO.map((papel) => {
            const noPadrao = t.padrao.includes(papel);
            const marcado = rascunho[papel].has(t.id);
            return (
              <td key={papel} className="px-2 py-1.5 text-center">
                {noPadrao ? (
                  <input
                    type="checkbox"
                    className="size-3.5 accent-purple-800"
                    aria-label={`${t.rotulo} para ${ROTULO_PAPEL_VISAO[papel]}`}
                    checked={marcado}
                    disabled={ocupado}
                    onChange={(e) => onAlternar(papel, t.id, e.target.checked)}
                  />
                ) : (
                  <span className="text-[10px] text-ink-500" title="Fora do padrão deste papel">
                    fora do padrão
                  </span>
                )}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

function normalizarOcultas(o: OcultasVisao): OcultasVisao {
  const out: OcultasVisao = {};
  for (const papel of PAPEIS_VISAO) {
    const lista = o[papel];
    if (Array.isArray(lista) && lista.length) out[papel] = [...lista].sort();
  }
  return out;
}
