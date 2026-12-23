// Chamado uma vez por dia pela Vercel (veja "crons" no vercel.json).
// No plano gratuito, o Supabase pausa projetos sem atividade por cerca de 7 dias.
// Faz uma leitura mínima em cada tabela; não grava nada e não devolve dados.
const URL_BANCO = process.env.VITE_SUPABASE_URL || 'https://dsstgsxgsljrrjcbptkv.supabase.co';
const CHAVE = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_GGTxq7wsgdxUtZEN1nmVPA_WQ10ZJ9H';

export default async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const respostas = await Promise.all(
      ['veiculos', 'motoristas', 'reservas'].map((t) =>
        fetch(`${URL_BANCO}/rest/v1/${t}?select=id&limit=1`, { headers: { apikey: CHAVE }, signal: AbortSignal.timeout(20000) }),
      ),
    );
    const situacoes = respostas.map((r) => r.status);
    const ok = respostas.every((r) => r.ok);
    if (!ok) console.error('Supabase respondeu', situacoes);
    res.status(ok ? 200 : 502).json({ ok, situacoes });
  } catch (e) {
    console.error('Supabase não respondeu:', e);
    res.status(502).json({ ok: false });
  }
};
