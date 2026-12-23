// Chamado uma vez por dia pela Vercel (veja "crons" no vercel.json).
// No plano gratuito, o Supabase pausa projetos sem atividade por cerca de 7 dias.
// Chama a função manter_ativo do banco (supabase/migrations/20261223100000_manter_ativo.sql),
// que lê uma tabela por dentro e devolve só "true". Não grava nada e não expõe dados.
const URL_BANCO = process.env.VITE_SUPABASE_URL || 'https://dsstgsxgsljrrjcbptkv.supabase.co';
const CHAVE = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_GGTxq7wsgdxUtZEN1nmVPA_WQ10ZJ9H';

export default async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const r = await fetch(`${URL_BANCO}/rest/v1/rpc/manter_ativo`, { method: 'POST', headers: { apikey: CHAVE }, signal: AbortSignal.timeout(20000) });
    const ok = r.ok && (await r.json()) === true;
    if (!ok) console.error('Supabase respondeu', r.status, '- confira se a função manter_ativo existe no banco');
    res.status(ok ? 200 : 502).json({ ok, situacao: r.status });
  } catch (e) {
    console.error('Supabase não respondeu:', e);
    res.status(502).json({ ok: false });
  }
};
