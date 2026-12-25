// Personalização do cartão: nome de quem recebe, nome de quem envia e a janela "presentear alguém".
// Link:  #para-marcia   ou   #para-marcia--de-luiz   (no site próprio também vale ?para=Márcia&de=Luiz)
(() => {
  const AC = 'Márcia Márcio João José Antônio Antônia Lúcia Lúcio Cláudia Cláudio Patrícia Patrício Fábio Fabrício Flávio Flávia Sérgio Mônica Verônica André Andréia Andréa César Vitória Vinícius Júlia Júlio Sônia Tânia Vânia Célia Célio Letícia Otávio Inês Hélio Mário Luís Luísa Estér Mércia Rogério Aurélio Amélia Emília Cecília Virgínia Lívia Lília Natália Débora Fátima Ângela Ângelo Ítalo Íris Sofía Conceição Aparecída Simão Sebastião Adão Jéssica Érica Érika Éverton Zé Moisés Isaías Elías Tomás Nicolás Valéria Valério Glória Vó Vô Mãe Irmã Irmão Família Caíque Taís Thaís Laís Raíssa Heloísa Loíse Raquél Gérson Édson Wálter Vítor Régis'.split(' ');
  const cru = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const fora = new Set(['Estér', 'Sofía', 'Aparecída', 'Elías', 'Nicolás', 'Raquél', 'Wálter', 'Loíse']);
  const MAPA = new Map(AC.filter((n) => !fora.has(n)).map((n) => [cru(n), n]));
  const nome = (s) => s.split('-').filter(Boolean).slice(0, 4).map((p, i) => MAPA.get(p) || (i && /^(de|da|do|das|dos|e)$/.test(p) ? p : p[0].toUpperCase() + p.slice(1))).join(' ').slice(0, 26);
  const apelido = (s) => cru(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28);
  const limpo = (s) => (s || '').replace(/[<>&"]/g, '').trim().slice(0, 26);
  function ler() {
    const q = new URLSearchParams(location.search), h = location.hash.match(/^#para-([a-z0-9-]+?)(?:--de-([a-z0-9-]+))?$/i);
    return { para: limpo(q.get('para')) || (h ? nome(h[1].toLowerCase()) : ''), de: limpo(q.get('de')) || (h && h[2] ? nome(h[2].toLowerCase()) : '') };
  }
  const cfg = { artefato: '', texto: () => '' };
  // dentro do Claude o endereço da página é interno: usa o link do artefato; no site próprio, o do site
  const base = () => (/claude|localhost|127\.0/.test(location.hostname) || location.protocol === 'file:' ? cfg.artefato : location.origin + location.pathname);

  let dlg;
  function montar() {
    const st = document.createElement('style');
    st.textContent = `#dlg{position:fixed;inset:0;margin:auto;width:min(92vw,25rem);max-height:94vh;overflow:auto;padding:22px;border:2px solid #ffae1f;border-radius:14px;background:#0a2824;color:#f5f4ef;font:400 16px/1.45 system-ui,Arial,sans-serif;text-align:left}
#dlg::backdrop{background:#020c0ae0}#dlg h2{margin:0 0 4px;font:inherit;font-size:22px;line-height:1.2;letter-spacing:0;color:#ffca68}#dlg p{margin:0 0 14px;font-size:15px;line-height:1.45;max-width:none;color:#d9e2dc}
#dlg label{display:block;margin-top:10px;font-size:15px}#dlg input{display:block;width:100%;height:46px;margin-top:4px;padding:0 12px;border:1px solid #6f958c;border-radius:9px;background:#051816;color:#fff;font:inherit;font-size:16px}
#dlg input:focus-visible,#dlg a:focus-visible,#dlg button:focus-visible{outline:2px solid #ffae1f;outline-offset:2px}
#dlg .ac{display:grid;gap:9px;margin-top:18px}#dlg .ac>*{display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;height:auto;padding:0 14px;border:0;border-radius:10px;box-shadow:none;font:600 16px/1.2 system-ui,Arial,sans-serif;text-decoration:none;cursor:pointer}
#dlg .zap{background:#ffae1f;color:#10211d}#dlg .cop{background:#17483f;color:#fff}#dlg .fec{background:none;color:#cfdad4;font-weight:400;min-height:44px}
#dlg output{display:block;margin-top:10px;font-size:14px;color:#ffd98a;overflow-wrap:anywhere;user-select:all}`;
    document.head.append(st);
    dlg = document.createElement('dialog'); dlg.id = 'dlg'; dlg.setAttribute('aria-labelledby', 'dlg-t');
    dlg.innerHTML = `<h2 id="dlg-t">Faça para alguém</h2><p>O nome da pessoa aparece no cartão. Só para ela.</p>
<label for="dlg-para">Para quem?<input id="dlg-para" maxlength="26" autocomplete="off" placeholder="Nome de quem vai receber"></label>
<label for="dlg-de">De quem?<input id="dlg-de" maxlength="26" autocomplete="off" placeholder="Seu nome (se quiser)"></label>
<div class="ac"><a class="zap" target="_blank" rel="noopener">Enviar pelo WhatsApp</a><button type="button" class="cop">Copiar mensagem com o link</button><button type="button" class="fec">Fechar</button></div><output></output>`;
    document.body.append(dlg);
    const q = (s) => dlg.querySelector(s), p = q('#dlg-para'), d = q('#dlg-de'), o = q('output');
    const msg = () => { const a = apelido(p.value), b = apelido(d.value); return cfg.texto(limpo(p.value)) + ' ' + base() + (a ? '#para-' + a + (b ? '--de-' + b : '') : ''); };
    const at = () => { q('.zap').href = 'https://wa.me/?text=' + encodeURIComponent(msg()); o.textContent = ''; };
    dlg.addEventListener('input', at); dlg.atualizar = at;
    q('.zap').addEventListener('click', (e) => { if (!apelido(p.value)) { e.preventDefault(); o.textContent = 'Escreva o nome de quem vai receber.'; p.focus(); } });
    q('.cop').onclick = async () => {
      if (!apelido(p.value)) { o.textContent = 'Escreva o nome de quem vai receber.'; p.focus(); return; }
      try { await navigator.clipboard.writeText(msg()); o.textContent = 'Copiado! Agora é só colar na conversa.'; } catch { o.textContent = msg(); }
    };
    q('.fec').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }
  window.Presente = { ler, cfg, abrir() { if (!dlg) montar(); dlg.atualizar(); dlg.showModal(); } };
})();
