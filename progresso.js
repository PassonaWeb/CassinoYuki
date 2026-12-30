// ================== progressão: renascer ⭐, missões 🎯, temporada 🏆 e loja de luxo 💎 ==================
{
const { $, $$, S, save, toast, fmt, esc, EU } = Y;
const ON = !!(Y.nuvem && Y.nuvem.call);
const call = ON ? Y.nuvem.call : null;
const patri = () => (S.saldo || 0) + (S.cofre || 0);
const META = 10000000;
S.luxo = S.luxo || [];

// ---------- bordas novas ----------
const NB = { arcoiris: 'Arco-íris', fogo: 'Fogo', diamante: 'Diamante', galaxia: 'Galáxia', estrela: 'Renascido', campeao: 'Campeão', vice: 'Vice', terceiro: '3º lugar' };
Object.assign(Y.BORDAS, {
  arcoiris: { seg: ['#ff3b4e', '#ff9f1c', '#ffd43b', '#2fd27a', '#2f8cff', '#a855f7'], s: '#fff', f: 'circ', n: 12, glow: '#ff9f1c' },
  fogo: { g: ['#ffb02e', '#e0162b'], s: '#fff8d6', f: 'flame', n: 10, glow: '#ff7a2f' },
  diamante: { g: ['#e8faff', '#3aa8d8'], s: '#fff', f: 'dia', n: 12, rim: '#ffffff', glow: '#9be7ff' },
  galaxia: { g: ['#7b5cff', '#120a3a'], s: '#fff', f: 'star', n: 12, rim: '#c77dff', glow: '#c77dff' },
  estrela: { g: ['#ffd43b', '#ff7a00'], s: '#fff', f: 'star', n: 10, rim: '#fff2b3', glow: '#ffd43b' },
  campeao: { g: ['#ffd43b', '#b86b00'], s: '#fff6c9', f: 'txt', t: '1', rim: '#fff2b3', glow: '#ffd43b' },
  vice: { g: ['#f2f2f2', '#8a8f98'], s: '#fff', f: 'txt', t: '2', rim: '#ffffff' },
  terceiro: { g: ['#e0a060', '#7a4410'], s: '#fff', f: 'txt', t: '3' },
});
const LUXO = [['arcoiris', 2e6], ['fogo', 8e6], ['diamante', 25e6], ['galaxia', 100e6]];
const IMOVEIS = [['casa', '🏠', 'Casa', 1e6], ['apto', '🏢', 'Cobertura', 5e6], ['iate', '🛥️', 'Iate', 25e6], ['ilha', '🏝️', 'Ilha particular', 100e6], ['cassino', '🎰', 'Cassino próprio', 500e6]];
const trof = (n) => (n === EU ? S.trofeus || [] : (Y.REAIS[n] && Y.REAIS[n].perfil.trofeus) || []);
Y.trofeusHTML = (n) => { const t = trof(n); return t.length ? `<span class="trof">${t.slice(-3).map((x) => ['', '🏆', '🥈', '🥉'][x.p]).join('')}</span>` : ''; };
Y.bordasEspeciais = () => {
  const tp = (S.trofeus || []).map((x) => x.p), est = S.estrelas || 0;
  const it = [['estrela', est > 0, '🔒 Renasça uma vez pra liberar'], ['campeao', tp.includes(1), '🔒 Fique em 1º numa temporada'], ['vice', tp.includes(2), '🔒 Fique em 2º numa temporada'], ['terceiro', tp.includes(3), '🔒 Fique em 3º numa temporada'],
    ...LUXO.map(([k, p]) => [k, S.luxo.includes(k), `💎 Compre na Loja de Luxo (${fmt(p)})`])];
  return `<p class="lbl">Bordas especiais</p><div class="bordas">${it.map(([k, tem, msg]) => `<button class="press ${tem ? '' : 'lock'} ${S.perfil.borda === k ? 'on' : ''}" data-bd="${k}" ${tem ? '' : `data-lockmsg="${msg}"`}>${Y.moldura(k)}${NB[k]}</button>`).join('')}</div>`;
};

// ---------- renascer ----------
Y.renascerHTML = () => {
  const est = S.estrelas || 0, p = patri(), pct = Math.min(100, (p / META) * 100);
  return `<div class="box renasce"><div class="rtop"><em>⭐</em><div><b>${est ? `Renascido ${est}×` : 'Renascer'}</b><small>${est ? `+${est * 5}% em tudo pra sempre · ` : ''}Ao chegar em ${fmt(META)}, volte pra 1.000 e ganhe uma ⭐ (+5% em tudo pra sempre, borda dourada e topo do ranking).</small></div></div>
    <div class="rbar"><i style="width:${pct}%"></i><span class="num">${fmt(p)} / ${fmt(META)}</span></div>
    ${ON ? `<button class="go press ${p >= META ? '' : 'off'}" id="renascer" ${p >= META ? '' : 'disabled'}>${p >= META ? '⭐ Renascer agora' : `Faltam ${fmt(META - p)}`}</button>` : ''}</div>`;
};
const renascer = async () => {
  const est = (S.estrelas || 0) + 1;
  const ok = await Y.confirma({ tit: '⭐ Renascer?', cor: 'tit', html: `<p class="sec" style="margin:8px 0">Seu saldo, cofre, mochila e imóveis voltam a zero e você começa com <b>1.000</b>.</p><p class="sec">Em troca: <b>⭐ ${est}</b> pra sempre, <b>+${est * 5}% em tudo</b>, borda dourada e lugar no topo do ranking. Títulos e bordas ficam.</p>`, sim: '⭐ Renascer', nao: 'Agora não' });
  if (!ok) return;
  await Y.nuvem.sobe();
  const r = await call('cy_renascer', {}); if (!r || r.erro) return toast(r && r.erro === 'pouco' ? `Precisa de ${fmt(META)} (saldo + cofre)` : '📡 Não deu, tenta de novo');
  S.saldo = 1000; S.cofre = 0; S.inv = {}; S.flag = {}; S._ev = []; S.estrelas = r.estrelas; S.imoveis = {}; S.perfil.borda = 'estrela'; save();
  await Y.nuvem.sobe(); Y.chuva(60); Y.golpe && Y.golpe('ouro'); toast(`⭐ Você renasceu! Agora tem ${r.estrelas} estrela${r.estrelas > 1 ? 's' : ''}`); Y.render();
};

// ---------- missões ----------
const hoje = () => { const d = new Date(Date.now() - 3 * 3600e3); return d.toISOString().slice(0, 10); };
const semana = () => { const d = new Date(Date.now() - 3 * 3600e3), x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); x.setUTCDate(x.getUTCDate() + 4 - (x.getUTCDay() || 7)); const a = new Date(Date.UTC(x.getUTCFullYear(), 0, 1)); return x.getUTCFullYear() + '-' + String(Math.ceil(((x - a) / 864e5 + 1) / 7)).padStart(2, '0'); };
const D = {
  aposte10: ['🎲', 'Faça 10 apostas', 10, 'ap'], ganhe5: ['🏆', 'Ganhe 5 apostas', 5, 'vit'], slots3: ['🎰', 'Ganhe 3 vezes no caça-níquel', 3, 'v:slots'],
  roleta2: ['🎡', 'Ganhe 2 vezes na roleta', 2, 'v:roleta'], minas3: ['💣', 'Saque 3 vezes no campo minado', 3, 'v:minas'], quiz5: ['❓', 'Acerte 5 perguntas no quiz', 5, 'p:quiz'],
  rap5: ['⚡', 'Acerte 5 desafios de rapidez', 5, 'rap'], trab3: ['💼', 'Trabalhe 3 vezes', 3, 'p:trab'], duelo1: ['⚔️', 'Vença 1 desafio na arena', 1, 'duelo'], cartas3: ['🃏', 'Ganhe 3 vezes em jogos de cartas', 3, 'cartas'],
};
const W = { ganhe40: ['🔥', 'Ganhe 40 apostas', 40, 'vit'], aposte100: ['🎲', 'Faça 100 apostas', 100, 'ap'], duelo5: ['⚔️', 'Vença 5 desafios na arena', 5, 'duelo'], trab20: ['💼', 'Trabalhe 20 vezes', 20, 'p:trab'], quiz30: ['🧠', 'Acerte 30 no quiz', 30, 'p:quiz'], rap30: ['⚡', 'Acerte 30 de rapidez', 30, 'rap'] };
const sorteia = (obj, n, seed) => { let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; const ks = Object.keys(obj); const out = []; while (out.length < n) { h = (h * 1103515245 + 12345) >>> 0; const k = ks[h % ks.length]; if (!out.includes(k)) out.push(k); } return out; };
const RAP = ['embaralha', 'embaralha2', 'conta', 'conta2', 'sequencia', 'emoji', 'bandeira', 'capital', 'digita'];
const CARTAS = ['maiormenor', 'poker', 'blackjack'];
const prog = () => { const d = hoje(), w = semana(); S.mp = S.mp || {}; if (S.mp.dia !== d) S.mp = { ...S.mp, dia: d, d: {}, fd: [] }; if (S.mp.sem !== w) S.mp = { ...S.mp, sem: w, s: {}, fs: [] }; return S.mp; };
const conta = (chave, n = 1) => { const m = prog(); m.d[chave] = (m.d[chave] || 0) + n; m.s[chave] = (m.s[chave] || 0) + n; };
Y.missaoEv = (k) => { conta(k); save(); };
Y.aoReg = (e) => {
  if (e.k === 'fim') { conta('ap'); if (e.l > 0) { conta('vit'); conta('v:' + e.j); if (CARTAS.includes(e.j)) conta('cartas'); } }
  else if (e.k === 'premio') { if (RAP.includes(e.j)) conta('rap'); else conta('p:' + e.j); }
};
const lista = () => { const m = prog(); return [...sorteia(D, 3, 'd' + m.dia).map((k) => ['d', k, D[k], m.d[D[k][3]] || 0, (m.fd || []).includes(k)]), ...sorteia(W, 2, 's' + m.sem).map((k) => ['s', k, W[k], m.s[W[k][3]] || 0, (m.fs || []).includes(k)])]; };
const premio = (t) => Math.round((t === 'd' ? 1500 : 8000) * Y.escala());
Y.missoesHTML = () => {
  if (!ON) return '';
  const l = lista(), prontas = l.filter(([, , m, v, f]) => !f && v >= m[2]).length;
  return `<h2>🎯 Missões ${prontas ? `<span class="pill gold">${prontas} pra resgatar</span>` : ''}</h2><div class="missoes">${l.map(([t, k, m, v, f]) => { const ok = v >= m[2];
    return `<div class="miss ${f ? 'feita' : ok ? 'pronta' : ''}"><em>${m[0]}</em><div><b>${m[1]}</b><small>${t === 'd' ? 'Hoje' : 'Semana'} · 🪙 ${fmt(premio(t))} · +${t === 'd' ? 5 : 15} pts</small><span class="mbar"><i style="width:${Math.min(100, (v / m[2]) * 100)}%"></i></span></div>${f ? '<span class="ok">✅</span>' : ok ? `<button class="btn press" data-miss="${t}:${k}">Resgatar</button>` : `<span class="num cnt">${Math.min(v, m[2])}/${m[2]}</span>`}</div>`; }).join('')}</div>`;
};
const resgata = async (t, k) => {
  const r = await call('cy_missao', { p_chave: k, p_tipo: t });
  const m = prog();
  if (!r || r.erro) { if (r && r.erro === 'ja') { (t === 'd' ? (m.fd = m.fd || []) : (m.fs = m.fs || [])).push(k); save(); Y.render(); } return toast(r && r.erro === 'ja' ? 'Essa missão já foi resgatada' : '📡 Não deu, tenta de novo'); }
  (t === 'd' ? (m.fd = m.fd || []) : (m.fs = m.fs || [])).push(k); save();
  await Y.nuvem.sobe(); Y.chuva(14); toast(`🎯 Missão cumprida! +${fmt(r.valor)} e pontos de temporada`); Y.render();
};

// ---------- temporada ----------
let T = null;
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const puxaT = async () => { if (!ON || document.hidden) return; try { const r = await call('cy_temporada', {}); if (r && !r.erro) { const mud = JSON.stringify(r.top) !== JSON.stringify(T && T.top); T = { ...r, ate: Date.now() + r.resta * 1000 };
  if (r.miss) { const m = prog(); if (r.miss.dia === m.dia) m.fd = (r.miss.d || []).slice(); if (r.miss.sem === m.sem) m.fs = (r.miss.s || []).slice(); save(); }
  if (mud && document.querySelector('#v-social.on') && !document.querySelector('#sheet.on')) Y.render(); } } catch (e) {} };
if (ON) { setInterval(puxaT, 30000); setTimeout(puxaT, 1200); }
const nomeT = (id) => { const [a, m] = (id || '').split('-'); return `${MESES[+m - 1] || ''} ${a || ''}`; };
const restaT = () => { const s = Math.max(0, (T.ate - Date.now()) / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600); return d ? `${d}d ${h}h` : `${h}h ${Math.floor((s % 3600) / 60)}min`; };
const linhaT = (x, i) => { const n = x.nick === Y.nuvem.nick ? EU : x.nick; return `<div class="row ${n === EU ? 'on' : ''}"><em style="width:30px;text-align:center">${['🥇', '🥈', '🥉'][i] || `<small class="num">${i + 1}º</small>`}</em>${Y.pfp(n, 38)}<div><b>${esc(Y.nome(n))} ${x.estrelas ? `<span class="estr">⭐${x.estrelas}</span>` : ''}</b><small class="num">${x.pts} pts</small></div></div>`; };
Y.temporadaHTML = () => {
  if (!ON || !T) return '';
  const top = T.top.slice(0, 3);
  return `<h2>🏆 Temporada de ${nomeT(T.id)}</h2><div class="box temp"><div class="ttop"><div><small>Termina em</small><b class="num">${restaT()}</b></div><div><small>Seus pontos</small><b class="num">${T.eu || 0}</b></div><button class="btn press" data-g="temporada">Ver tudo</button></div>
    ${top.length ? top.map(linhaT).join('') : '<p class="sec">Ninguém pontuou ainda. Ganhe apostas, desafios e missões!</p>'}
    <p class="sec" style="font-size:12.5px;margin-top:6px">🥇 1M + troféu · 🥈 500k · 🥉 250k. Todo mês os pontos zeram.</p></div>`;
};
Y.jogo('temporada', { em: '🏆', nome: 'Temporada', tag: '', tela: () => ({ html: !T ? '<p class="sec">Carregando…</p>' : `
  <p class="sec" style="margin-top:8px"><b>${nomeT(T.id)}</b> · termina em <b>${restaT()}</b></p>
  <div class="box"><b>Como ganhar pontos</b><small style="display:block;color:var(--soft);line-height:1.6">🎲 Aposta ganha contra a Yuki: +1<br>⚔️ Desafio vencido: +3<br>🎯 Missão do dia: +5 · da semana: +15<br>⭐ Renascer: +25</small></div>
  <div class="box"><b>Prêmios no fim do mês</b><small style="display:block;color:var(--soft);line-height:1.6">🥇 1º: 1.000.000 + troféu 🏆 + borda Campeão<br>🥈 2º: 500.000 + borda Vice<br>🥉 3º: 250.000 + borda 3º lugar</small></div>
  <h2>Ranking da temporada</h2>${T.top.length ? T.top.map(linhaT).join('') : '<p class="sec">Ninguém pontuou ainda.</p>'}
  ${T.ultima ? `<h2>Última temporada (${nomeT(T.ultima.id)})</h2>${(T.ultima.top || []).map((x, i) => `<div class="row"><em>${['🥇', '🥈', '🥉'][i]}</em><div><b>${esc(x.nick)}</b><small class="num">${x.pts} pts</small></div></div>`).join('') || '<p class="sec">Sem pódio.</p>'}` : ''}` }) });

// ---------- loja de luxo ----------
Y.luxoHTML = () => {
  if (!ON) return '';
  const im = S.imoveis || {};
  return `<h2>💎 Loja de luxo</h2><p class="sec">Pra quem tem milhões. Os imóveis rendem 0,2% do preço por hora (guardam até 24 h) e somem ao renascer.${S.rendaH ? ` Você ganha <b class="num">🪙 ${fmt(S.rendaH)}/h</b>.` : ''}</p>
  ${IMOVEIS.map(([k, e, n, p]) => { const q = im[k] || 0; return `<div class="row lux"><em>${e}</em><div><b>${n} ${q ? `<span class="pill">${q}/3</span>` : ''}</b><small>Rende 🪙 ${fmt(p / 500)}/h cada</small></div><button class="btn press num" data-imovel="${k}" ${q >= 3 || S.saldo < p ? 'disabled' : ''}>${q >= 3 ? 'Máximo' : '🪙 ' + fmt(p)}</button></div>`; }).join('')}
  <p class="lbl" style="margin-top:12px">Bordas de luxo (ficam pra sempre)</p>
  ${LUXO.map(([k, p]) => { const tem = S.luxo.includes(k); return `<div class="row lux"><em class="lpfp">${Y.moldura(k)}</em><div><b>Borda ${NB[k]}</b><small>${tem ? 'Já é sua · troque em Editar perfil' : 'Exclusiva e brilhante'}</small></div><button class="btn press num" data-luxo="${k}" ${tem || S.saldo < p ? 'disabled' : ''}>${tem ? '✅ Sua' : '🪙 ' + fmt(p)}</button></div>`; }).join('')}`;
};
const compraImovel = async (k) => { const it = IMOVEIS.find((x) => x[0] === k); const ok = await Y.confirma({ tit: `${it[1]} Comprar ${it[2]}?`, html: `<p class="sec" style="margin:8px 0">Custa <b>${fmt(it[3])}</b> e rende <b>${fmt(it[3] / 500)}/h</b>. Some se você renascer.</p>`, sim: 'Comprar', nao: 'Cancelar' }); if (!ok) return;
  await Y.nuvem.sobe(); const r = await call('cy_imovel', { p_tipo: k }); if (!r || r.erro) return toast({ saldo: '💸 Saldo insuficiente', max: 'Você já tem 3 desse' }[r && r.erro] || '📡 Não deu');
  await Y.nuvem.sobe(); Y.chuva(20); toast(`${it[1]} ${it[2]} comprado!`); Y.render(); };
const compraLuxo = (k) => { const p = LUXO.find((x) => x[0] === k)[1]; if (S.luxo.includes(k)) return; if (S.saldo < p) return toast('💸 Saldo insuficiente');
  Y.mexe(-p, { pessoal: true }); S.luxo.push(k); S.perfil.borda = k; save(); Y.chuva(24); toast(`💎 Borda ${NB[k]} é sua! Já coloquei no seu perfil`); Y.render(); Y.topo(); };

// ---------- cliques ----------
document.addEventListener('click', (ev) => {
  const t = ev.target.closest('#renascer, [data-miss], [data-imovel], [data-luxo]'); if (!t || t.disabled) return;
  if (t.id === 'renascer') return renascer();
  if (t.dataset.miss) { const [a, b] = t.dataset.miss.split(':'); t.disabled = true; return resgata(a, b); }
  if (t.dataset.imovel) return compraImovel(t.dataset.imovel);
  if (t.dataset.luxo) return compraLuxo(t.dataset.luxo);
});
}
