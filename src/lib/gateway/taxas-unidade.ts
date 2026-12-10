/** Taxa de entrega da unidade: regras do editor do painel. O cálculo de verdade é do gateway. */
export type ModoTaxa = "fixa" | "bairro" | "cep" | "distancia";

export type LinhaServidor = {
  id?: number;
  tipo: "bairro" | "cep" | "km";
  bairro?: string | null;
  apelidos?: string[];
  atendido?: boolean;
  cep_inicio?: string | null;
  cep_fim?: string | null;
  km_ate?: number | null;
  taxa: number | null;
  ativo: boolean;
};
export type VisaoTaxas = {
  modo: ModoTaxa | null;
  taxa_fixa: number | null;
  frete_gratis_acima: number | null;
  itens: LinhaServidor[];
  /** FRETE-KM: chave do Google da empresa e o ponto de partida da unidade no mapa. */
  distancia?: {
    google: { configurada: boolean; final: string | null; ok: boolean };
    local: {
      latitude: number;
      longitude: number;
      endereco: string | null;
      localizada_em: string | null;
    } | null;
  };
};

export type Bairro = {
  chave: number;
  nome: string;
  apelidos: string;
  atendido: boolean;
  taxa: string;
  ativo: boolean;
};
export type Faixa = { chave: number; inicio: string; fim: string; taxa: string; ativo: boolean };
/** "Até `ate` km, taxa `taxa`." Acima da maior faixa ativa, a unidade não entrega. */
export type FaixaKm = { chave: number; ate: string; taxa: string; ativo: boolean };

export type EditorTaxas = {
  modo: ModoTaxa;
  taxaFixa: string;
  freteGratis: string;
  bairros: Bairro[];
  faixas: Faixa[];
  kms: FaixaKm[];
};

let proxima = 1;
const chave = () => (proxima += 1);
const texto = (v: number | null | undefined) =>
  v === null || v === undefined ? "" : v.toFixed(2).replace(".", ",");

export const mascaraCep = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

export const bairroNovo = (): Bairro => ({
  chave: chave(),
  nome: "",
  apelidos: "",
  atendido: true,
  taxa: "",
  ativo: true,
});
export const faixaNova = (): Faixa => ({
  chave: chave(),
  inicio: "",
  fim: "",
  taxa: "",
  ativo: true,
});

export const faixaKmNova = (ate = ""): FaixaKm => ({ chave: chave(), ate, taxa: "", ativo: true });

/** "2,5", "10" e "" (vazio). null quando não é um número aceito (até 1 casa). */
export function lerKm(t: string): number | "" | null {
  const v = t.trim().replace(",", ".");
  if (!v) return "";
  if (!/^\d+(\.\d)?$/.test(v)) return null;
  return Number(v);
}

const textoKm = (v: number | null | undefined) =>
  v === null || v === undefined ? "" : String(v).replace(".", ",");

/** Faixas ativas e válidas, da menor para a maior distância. */
export function faixasKmOrdenadas(e: Pick<EditorTaxas, "kms">) {
  return e.kms
    .filter((k) => k.ativo && typeof lerKm(k.ate) === "number")
    .sort((a, b) => (lerKm(a.ate) as number) - (lerKm(b.ate) as number));
}

export function doServidor(v: VisaoTaxas): EditorTaxas {
  return {
    modo: v.modo ?? "fixa",
    taxaFixa: texto(v.taxa_fixa),
    freteGratis: texto(v.frete_gratis_acima),
    bairros: v.itens
      .filter((i) => i.tipo === "bairro")
      .map((i) => ({
        chave: chave(),
        nome: i.bairro ?? "",
        apelidos: (i.apelidos ?? []).join(", "),
        atendido: i.atendido !== false,
        taxa: texto(i.taxa),
        ativo: i.ativo,
      })),
    faixas: v.itens
      .filter((i) => i.tipo === "cep")
      .map((i) => ({
        chave: chave(),
        inicio: mascaraCep(i.cep_inicio ?? ""),
        fim: mascaraCep(i.cep_fim ?? ""),
        taxa: texto(i.taxa),
        ativo: i.ativo,
      })),
    kms: v.itens
      .filter((i) => i.tipo === "km")
      .map((i) => ({ chave: chave(), ate: textoKm(i.km_ate), taxa: texto(i.taxa), ativo: i.ativo }))
      .sort((a, b) => (lerKm(a.ate) || 0) - (lerKm(b.ate) || 0)),
  };
}

/** "4,50", "4.5" e "" (vazio). null quando não é um valor aceito. */
export function lerValor(t: string): number | "" | null {
  const v = t.trim().replace(",", ".");
  if (!v) return "";
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
  return Number(v);
}

const apelidos = (t: string) =>
  t
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

/** O que impede salvar, em palavras. O gateway confere de novo (sobreposição de faixas, por exemplo). */
export function problemaNasTaxas(e: EditorTaxas) {
  if (lerValor(e.taxaFixa) === null) return "Taxa fixa inválida. Use, por exemplo, 7,50.";
  const frete = lerValor(e.freteGratis);
  if (frete === null || frete === 0) return "Frete grátis: informe um valor maior que zero.";
  for (const b of e.bairros) {
    const nome = b.nome.trim();
    if (nome.length < 2) return "Dê um nome a cada bairro.";
    if (!b.atendido) continue;
    const v = lerValor(b.taxa);
    if (v === "" || v === null) return `${nome}: informe a taxa.`;
    if (v > 999.99) return `${nome}: a taxa vai até R$ 999,99.`;
  }
  for (const f of e.faixas) {
    const i = f.inicio.replace(/\D/g, "");
    const fim = f.fim.replace(/\D/g, "");
    if (i.length !== 8 || fim.length !== 8) return "Informe os 8 dígitos de cada CEP.";
    if (i > fim) return `Faixa ${f.inicio}: o CEP inicial precisa vir antes do final.`;
    const v = lerValor(f.taxa);
    if (v === "" || v === null) return `Faixa ${f.inicio}: informe a taxa.`;
    if (v > 999.99) return `Faixa ${f.inicio}: a taxa vai até R$ 999,99.`;
  }
  const vistos = new Set<number>();
  for (const k of e.kms) {
    const km = lerKm(k.ate);
    if (km === "" || km === null || km <= 0 || km > 100)
      return "Distância: use de 0,1 a 100 km (uma casa decimal).";
    const v = lerValor(k.taxa);
    if (v === "" || v === null) return `Até ${k.ate} km: informe a taxa.`;
    if (v > 999.99) return `Até ${k.ate} km: a taxa vai até R$ 999,99.`;
    if (k.ativo && vistos.has(km)) return `Há duas faixas ativas de até ${k.ate} km.`;
    if (k.ativo) vistos.add(km);
  }
  if (e.modo === "distancia" && !e.kms.some((k) => k.ativo))
    return "Inclua ao menos uma faixa de distância ativa, ou use valor fixo.";
  if (e.modo === "bairro" && !e.bairros.some((b) => b.ativo))
    return "Inclua ao menos um bairro ativo, ou use valor fixo.";
  if (e.modo === "cep" && !e.faixas.some((f) => f.ativo))
    return "Inclua ao menos uma faixa de CEP ativa, ou use valor fixo.";
  return null;
}

export function linhasParaEnvio(e: EditorTaxas) {
  return [
    ...e.bairros.map((b) => ({
      tipo: "bairro" as const,
      bairro: b.nome.trim(),
      apelidos: apelidos(b.apelidos),
      atendido: b.atendido,
      taxa: b.atendido ? (lerValor(b.taxa) as number) : null,
      ativo: b.ativo,
    })),
    ...e.faixas.map((f) => ({
      tipo: "cep" as const,
      cep_inicio: f.inicio.replace(/\D/g, ""),
      cep_fim: f.fim.replace(/\D/g, ""),
      taxa: lerValor(f.taxa) as number,
      ativo: f.ativo,
    })),
    ...e.kms.map((k) => ({
      tipo: "km" as const,
      km_ate: lerKm(k.ate) as number,
      taxa: lerValor(k.taxa) as number,
      ativo: k.ativo,
    })),
  ];
}

export function camposDaUnidade(e: EditorTaxas) {
  const fixa = lerValor(e.taxaFixa);
  const frete = lerValor(e.freteGratis);
  return {
    taxa_modo: e.modo,
    taxa_entrega: fixa === "" || fixa === null ? null : fixa,
    frete_gratis_acima: frete === "" || frete === null ? null : frete,
  };
}
