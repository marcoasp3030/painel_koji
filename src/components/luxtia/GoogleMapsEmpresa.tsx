/**
 * FRETE-KM: chave do Google Maps da empresa, usada para calcular a taxa de entrega pela distância (km rodado).
 * Cada empresa cadastra a sua. A chave fica cifrada no gateway e nunca volta para a tela: só os 4 últimos caracteres.
 */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, CircleAlert, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import type { PedidoGestao } from "@/lib/gateway/gestao";
import type { ContextoGateway } from "./Gateway";
import { useGestao } from "./gestao-base";

type Teste = { geocoding: string; rotas: string; ok: boolean; google?: string | null };
type Situacao = {
  configurada: boolean;
  final: string | null;
  teste: Teste | null;
  testada_em: string | null;
  atualizado_em: string | null;
};

const RESULTADO: Record<string, string> = {
  ok: "Funcionando",
  chave_recusada: "Chave inválida",
  faturamento: "Faturamento não ativado no projeto",
  restricao_site: "Chave restrita a sites (troque para Nenhum ou IP)",
  restricao_ip: "IP deste servidor não está liberado na chave",
  restricao_app: "Chave restrita a apps Android/iOS",
  restricao_api: "API fora da lista de APIs permitidas da chave",
  api_desligada: "API não ativada no projeto",
  limite: "Cota esgotada ou faturamento inativo",
  nao_encontrado: "Endereço de teste não encontrado",
  sem_rota: "Sem rota de teste",
  indisponivel: "Google não respondeu",
  nao_testado: "Não testada (a anterior falhou)",
};

const PASSOS: { titulo: string; texto: string; link?: string }[] = [
  {
    titulo: "Crie um projeto no Google Cloud",
    texto: "Entre com a conta Google da empresa e crie um projeto (por exemplo, “Entregas”).",
    link: "https://console.cloud.google.com/projectcreate",
  },
  {
    titulo: "Ative o faturamento",
    texto:
      "O Google exige uma conta de faturamento, mesmo dentro da cota gratuita mensal. Defina um alerta de orçamento.",
    link: "https://console.cloud.google.com/billing",
  },
  {
    titulo: "Ative a Geocoding API",
    texto: "Transforma o endereço do cliente em um ponto no mapa.",
    link: "https://console.cloud.google.com/apis/library/geocoding-backend.googleapis.com",
  },
  {
    titulo: "Ative a Routes API",
    texto: "Mede a distância de carro (km rodado) entre a unidade e o cliente.",
    link: "https://console.cloud.google.com/apis/library/routes.googleapis.com",
  },
  {
    titulo: "Crie a chave de API",
    texto: "Em Credenciais → Criar credenciais → Chave de API. Ela começa com “AIza”.",
    link: "https://console.cloud.google.com/apis/credentials",
  },
  {
    titulo: "Restrinja a chave",
    texto:
      "Em Restrições de API, deixe só Geocoding API e Routes API. Em Restrições de aplicativo, use “Nenhum” ou “Endereços IP” (com o IP do servidor). “Sites (referenciadores HTTP)” não funciona: quem consulta é o servidor, não o navegador.",
  },
  {
    titulo: "Cole a chave aqui e salve",
    texto: "O painel testa as duas APIs na hora e mostra o que falta, se algo falhar.",
  },
];

function quando(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

function LinhaTeste({ nome, valor }: { nome: string; valor: string }) {
  const ok = valor === "ok";
  return (
    <li className="flex items-center gap-2 text-sm">
      {ok ? (
        <CheckCircle2 className="size-4 text-emerald-700" aria-hidden />
      ) : (
        <CircleAlert className="size-4 text-amber-700" aria-hidden />
      )}
      <span className="text-ink-900">{nome}:</span>
      <span className={ok ? "text-emerald-800" : "text-amber-800"}>
        {RESULTADO[valor] ?? valor}
      </span>
    </li>
  );
}

export function GoogleMapsEmpresa({ ctx }: { ctx: ContextoGateway }) {
  const g = useGestao(ctx);
  const podeEditar = ctx.papel === "plataforma" || ctx.papel === "gestor";
  const q = useQuery({
    queryKey: ["gestao", ctx.empresa, "google-maps"],
    queryFn: () => g.ler<Situacao>({ acao: "google_maps" } as PedidoGestao),
  });
  const [chave, setChave] = useState("");
  const [confirmarRemocao, setConfirmarRemocao] = useState(false);

  async function salvar() {
    const r = await g.executar({ acao: "salvar_google_maps", chave: chave.trim() });
    if (!r.ok) return;
    setChave("");
    const teste = (r.dados as Situacao).teste;
    if (teste?.ok) toast.success("Chave salva e testada.");
    else toast.warning("Chave salva, mas uma das APIs ainda falha. Veja o resultado do teste.");
  }
  async function testar() {
    const r = await g.executar({ acao: "testar_google_maps" });
    if (r.ok)
      toast[(r.dados as Situacao).teste?.ok ? "success" : "warning"](
        (r.dados as Situacao).teste?.ok ? "As duas APIs responderam." : "Uma das APIs falhou.",
      );
  }
  async function remover() {
    const r = await g.executar({ acao: "remover_google_maps" });
    setConfirmarRemocao(false);
    if (r.ok) toast.success("Chave removida. A taxa por distância volta a ficar “a confirmar”.");
  }

  if (q.isLoading) return <Skeleton className="h-48 rounded-lg" />;
  if (q.isError)
    return (
      <p role="alert" className="text-sm text-destructive">
        {q.error.message}
      </p>
    );
  const s = q.data as Situacao;
  const chaveOk = /^AIza[0-9A-Za-z_-]{35}$/.test(chave.trim());

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section
        className="space-y-4 rounded-lg border border-base-200 bg-card p-4"
        aria-labelledby="gm-situacao"
      >
        <div>
          <h2 id="gm-situacao" className="text-sm font-medium text-ink-900">
            Chave da empresa
          </h2>
          <p className="text-xs text-ink-500">
            Usada só para calcular a taxa de entrega por distância nas unidades que escolherem “Por
            distância”. Os endereços consultados ficam guardados por 30 dias, para não pagar duas
            vezes pela mesma consulta.
          </p>
        </div>

        {s.configurada ? (
          <div className="space-y-2 rounded-md border border-base-200 p-3">
            <p className="text-sm text-ink-900">
              Chave cadastrada, terminando em{" "}
              <span className="font-mono font-medium">{s.final}</span>
            </p>
            {s.teste ? (
              <ul className="space-y-1">
                <LinhaTeste nome="Geocoding API" valor={s.teste.geocoding} />
                <LinhaTeste nome="Routes API" valor={s.teste.rotas} />
                {s.teste.google ? (
                  <li className="rounded bg-base-100 p-2 text-xs text-ink-700">
                    Resposta do Google: {s.teste.google}
                  </li>
                ) : null}
              </ul>
            ) : null}
            <p className="text-xs text-ink-500">
              Último teste: {quando(s.testada_em)} · Alterada em {quando(s.atualizado_em)}
            </p>
            {podeEditar ? (
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={g.busy}
                  onClick={() => void testar()}
                >
                  {g.busy ? "Aguarde…" : "Testar de novo"}
                </Button>
                {confirmarRemocao ? (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={g.busy}
                      onClick={() => void remover()}
                    >
                      Confirmar remoção
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={g.busy}
                      onClick={() => setConfirmarRemocao(false)}
                    >
                      Cancelar
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    disabled={g.busy}
                    onClick={() => setConfirmarRemocao(true)}
                  >
                    Remover chave
                  </Button>
                )}
              </div>
            ) : null}
          </div>
        ) : (
          <p role="status" className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            Nenhuma chave cadastrada. Sem ela, a taxa por distância fica “a confirmar” e a unidade
            confirma com o cliente.
          </p>
        )}

        {podeEditar ? (
          <form
            className="space-y-2"
            onSubmit={(ev) => {
              ev.preventDefault();
              if (chaveOk && !g.busy) void salvar();
            }}
          >
            <Label htmlFor="gm-chave">{s.configurada ? "Trocar a chave" : "Colar a chave"}</Label>
            <Input
              id="gm-chave"
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="AIza…"
              className="font-mono"
              value={chave}
              disabled={g.busy}
              onChange={(ev) => setChave(ev.target.value)}
            />
            {chave && !chaveOk ? (
              <p className="text-xs text-amber-800">
                A chave do Google começa com AIza e tem 39 caracteres.
              </p>
            ) : null}
            <Button type="submit" disabled={g.busy || !chaveOk}>
              {g.busy ? "Testando…" : "Salvar e testar"}
            </Button>
          </form>
        ) : (
          <p className="text-xs text-ink-500">Só o gestor da empresa cadastra ou troca a chave.</p>
        )}
        {g.erro ? (
          <p role="alert" className="text-sm text-destructive">
            {g.erro.mensagem}
          </p>
        ) : null}
      </section>

      <section
        className="space-y-3 rounded-lg border border-base-200 bg-card p-4"
        aria-labelledby="gm-passos"
      >
        <h2 id="gm-passos" className="text-sm font-medium text-ink-900">
          Como criar a chave
        </h2>
        <ol className="space-y-3">
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-purple-50 text-xs font-medium text-purple-800 tabular-nums">
                {i + 1}
              </span>
              <div className="text-sm">
                <p className="font-medium text-ink-900">{p.titulo}</p>
                <p className="text-xs text-ink-500">{p.texto}</p>
                {p.link ? (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-0.5 inline-flex items-center gap-1 text-xs text-purple-800 underline"
                  >
                    Abrir no Google Cloud <ExternalLink className="size-3" aria-hidden />
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <p className="text-xs text-ink-500">
          Depois, em Unidades e horários → Entrega, escolha “Por distância”, clique em “Localizar no
          mapa” e monte as faixas (por exemplo: até 3 km R$ 5, até 10 km R$ 9; acima de 10 km não
          entrega).
        </p>
      </section>
    </div>
  );
}
