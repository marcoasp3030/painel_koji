/**
 * CANAL-EDITAR: trocar nome e agente que responde no canal (PATCH).
 * Credenciais e tipo ficam fora deste diálogo.
 */

export type DadosEditarCanal = {
  nome?: string;
  agente_id?: string;
};

/** Só os campos que mudaram em relação ao canal atual. */
export function dadosPatchCanal(opts: {
  nomeAtual: string;
  agenteAtual: string | null;
  nome: string;
  agente_id: string;
}): DadosEditarCanal | null {
  const nome = opts.nome.trim();
  const dados: DadosEditarCanal = {};
  if (nome !== opts.nomeAtual.trim()) dados.nome = nome;
  if (opts.agente_id && opts.agente_id !== (opts.agenteAtual ?? "")) {
    dados.agente_id = opts.agente_id;
  }
  return Object.keys(dados).length > 0 ? dados : null;
}

/** Aviso quando o canal está ativo e o agente muda. */
export function avisoTrocaAgenteCanal(ativo: boolean, nomeNovoAgente: string): string | null {
  if (!ativo) return null;
  return `As conversas deste canal passam a ser respondidas por ${nomeNovoAgente} a partir da próxima mensagem.`;
}

export function mensagemErroEditarCanal(erro: {
  mensagem?: string | null;
  status?: number;
  detalhes?: Record<string, unknown> | null;
}): string {
  if (erro.status === 404) return "Agente não encontrado";
  const campo = erro.detalhes?.["campo"];
  const m = erro.mensagem?.trim();
  if (erro.status === 400) {
    if (m) return m;
    if (campo === "nome") return "Informe um nome de 1 a 200 caracteres.";
    if (campo === "agente_id") return "Escolha o agente que responde.";
    return "Confira os campos informados.";
  }
  return m || "Não foi possível salvar o canal.";
}

/** Texto da linha "Responde: …" na lista. */
export function textoRespondeCanal(nomeAgente: string | null | undefined): string {
  return `Responde: ${nomeAgente?.trim() || "—"}`;
}
