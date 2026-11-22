/**
 * CONT2: lista de contatos (ordem, canal, paginação) + helpers de UI.
 * Contrato: gateway/docs/ESPEC_CONT2.md.
 */
import type { ContatoPainel } from "./conversas";

export type OrdemContatos = "recentes" | "nome";
export type CanalFiltroContatos = "" | "uazapi" | "meta" | "api";

export type PaginaContatos = {
  itens: ContatoPainel[];
  total: number;
  bloqueados: number;
  proximo: number | null;
};

export const CANAIS_FILTRO: { valor: CanalFiltroContatos; rotulo: string }[] = [
  { valor: "", rotulo: "Todos" },
  { valor: "uazapi", rotulo: "WhatsApp" },
  { valor: "meta", rotulo: "WhatsApp oficial" },
  { valor: "api", rotulo: "API" },
];

export const ORDENS_CONTATOS: { valor: OrdemContatos; rotulo: string }[] = [
  { valor: "recentes", rotulo: "Mais recentes" },
  { valor: "nome", rotulo: "Nome A–Z" },
];

/** Tempo relativo para a coluna "última conversa". */
export function tempoRelativoContato(iso: string | null | undefined, agora = Date.now()): string {
  if (!iso) return "—";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "—";
  const min = Math.max(0, Math.floor((agora - t) / 60_000));
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const horas = Math.floor(min / 60);
  if (horas < 24) return horas === 1 ? "há 1 h" : `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  if (dias === 1) return "ontem";
  if (dias < 7) return `há ${dias} dias`;
  return new Date(t).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

/** Cor estável do avatar a partir do id. */
export function corAvatarContato(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const cores = [
    "bg-purple-100 text-purple-800",
    "bg-gold-300/40 text-gold-700",
    "bg-sky-100 text-sky-800",
    "bg-emerald-100 text-emerald-800",
    "bg-rose-100 text-rose-800",
    "bg-amber-100 text-amber-900",
  ];
  return cores[h % cores.length]!;
}

export function resumoCabecalhoContatos(total: number, bloqueados: number): string {
  const t = Number.isFinite(total) ? total : 0;
  const b = Number.isFinite(bloqueados) ? bloqueados : 0;
  return `${t} contato${t === 1 ? "" : "s"} · ${b} bloqueado${b === 1 ? "" : "s"}`;
}
