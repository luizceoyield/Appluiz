import type { Backend } from './types';

export * from './types';

export type Inicio =
  | { ok: true; backend: Backend; somenteLeitura: boolean }
  | { ok: false; motivo: 'config' | 'sem-acesso' }
  /** Precisa entrar com e-mail e senha. `entrar` lança um erro com mensagem pronta para a tela. */
  | { ok: false; motivo: 'login'; entrar: (email: string, senha: string) => Promise<Inicio> };

/**
 * Escolhe onde os dados ficam, conforme o build:
 * - VITE_BACKEND=claude  → banco de dados do Artifact no claude.ai
 * - padrão               → Supabase, com login por e-mail e senha
 */
export async function iniciarBackend(): Promise<Inicio> {
  if (import.meta.env.VITE_BACKEND === 'claude') {
    const { obterDb, podeEscrever, criarBackendClaude } = await import('./claude');
    const db = await obterDb();
    if (!db) return { ok: false, motivo: 'sem-acesso' };
    return { ok: true, backend: criarBackendClaude(db), somenteLeitura: (await podeEscrever()) === false };
  }
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const chave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !chave) return { ok: false, motivo: 'config' };

  const { criarBackendSupabase, criarCliente } = await import('./supabase');
  const sb = criarCliente(url, chave);
  type Sessao = Parameters<typeof criarBackendSupabase>[1];
  const abrir = (sessao: Sessao): Inicio => {
    // Se a sessão terminar (expirou ou saiu em outra aba), volta para a tela de login.
    sb.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT') location.reload();
    });
    return { ok: true, backend: criarBackendSupabase(sb, sessao), somenteLeitura: false };
  };

  const { data } = await sb.auth.getSession();
  if (data.session) return abrir(data.session);
  return {
    ok: false,
    motivo: 'login',
    async entrar(email, password) {
      const { data: r, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !r.session) {
        if (error?.status === 400) throw new Error('E-mail ou senha incorretos.');
        if (error?.status === 429) throw new Error('Muitas tentativas. Espere alguns minutos e tente de novo.');
        throw new Error('Não foi possível entrar. Verifique sua internet e tente de novo.');
      }
      return abrir(r.session);
    },
  };
}
