/**
 * Contas sem e-mail real: login por usuario@empresa.
 * E-mail interno no Auth: <usuario>@<empresa>.usuarios.luxbrain.local
 */

export const SUFIXO_EMAIL_LOCAL = ".usuarios.luxbrain.local";

/** Nome de usuário: 3–30, minúsculas, letras, números, ponto, hífen e sublinhado. */
export const NOME_USUARIO_RE = /^[a-z0-9._-]{3,30}$/;

export const MSG_USUARIO_REPETIDO =
  "Este nome de usuário já existe nesta empresa. Escolha outro.";

export const MSG_ESQUECI_SEM_EMAIL = "Peça ao gestor para trocar sua senha.";

/** Depois de falha de login sem "@" no identificador. */
export const MSG_DICA_LOGIN_SEM_EMAIL =
  "Se for um usuário sem e-mail, entre com usuário@empresa (ex.: celina@bykoji).";

export function validarNomeUsuario(valor: string): string | null {
  const u = valor.trim().toLowerCase();
  if (!NOME_USUARIO_RE.test(u)) {
    return "Use 3 a 30 caracteres: letras minúsculas, números, ponto, hífen ou sublinhado.";
  }
  return null;
}

/** E-mail interno gravado no Supabase Auth. */
export function emailInternoLocal(usuario: string, empresa: string): string {
  const u = usuario.trim().toLowerCase();
  const e = empresa.trim().toLowerCase();
  return `${u}@${e}${SUFIXO_EMAIL_LOCAL}`;
}

/** É e-mail interno de conta sem e-mail real? */
export function ehEmailInternoLocal(email: string): boolean {
  return email.trim().toLowerCase().endsWith(SUFIXO_EMAIL_LOCAL);
}

/**
 * Mostra usuario@empresa a partir do e-mail interno.
 * Ex.: joao@bykoji.usuarios.luxbrain.local → joao@bykoji
 */
export function rotuloLoginLocal(email: string): string {
  const e = email.trim().toLowerCase();
  if (!ehEmailInternoLocal(e)) return e;
  return e.slice(0, -SUFIXO_EMAIL_LOCAL.length);
}

/**
 * Login: se for usuario@empresa (tem @ e o domínio não tem ponto),
 * troca pelo e-mail interno. E-mail comum permanece igual.
 */
export function emailDeIdentificadorLogin(texto: string): string {
  const t = texto.trim().toLowerCase();
  const i = t.indexOf("@");
  if (i <= 0) {
    // Sem @: mantém o comportamento antigo (@luxbrain.local) no chamador, se quiser.
    return t;
  }
  const local = t.slice(0, i);
  const dominio = t.slice(i + 1);
  if (local && dominio && !dominio.includes(".")) {
    return emailInternoLocal(local, dominio);
  }
  return t;
}
