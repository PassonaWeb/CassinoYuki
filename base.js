// ================== base: estado, dinheiro, títulos, janela dos jogos ==================
window.Y = {};
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = (n) => { n = Math.round(n); const a = Math.abs(n), s = n < 0 ? '-' : ''; const t = (v, d) => v.toFixed(d).replace('.', ',').replace(/,?0+$/, ''); if (a >= 1e6) return s + t(a / 1e6, a >= 1e7 ? 1 : 2) + 'M'; if (a >= 1e3) return s + t(a / 1e3, a >= 1e4 ? 1 : 2) + 'k'; return s + a; };
const lerValor = (t) => { t = String(t || '').trim().toLowerCase().replace(/\s/g, ''); if (!t) return NaN; const m = t.match(/^([\d.,]+)(k|m)?$/); if (!m) return NaN; let n = m[1]; if (m[2]) n = n.replace(',', '.'); else n = n.replace(/[.,]/g, ''); return Math.round(parseFloat(n) * (m[2] === 'k' ? 1e3 : m[2] === 'm' ? 1e6 : 1)); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
Object.assign(Y, { $, $$, rnd, pick, shuffle, fmt, lerValor, esc });

// ---------- estado (fica só neste aparelho) ----------
const KEY = 'yukiapp-v2';
// jogadores de verdade vêm do servidor; por enquanto não tem ninguém além de você
const BOTS0 = {};
const novo = () => ({
  saldo: 1000, cofre: 0, daily: 0, semanal: 0, trab: 0, trabN: 0, esmola: 0, roubo: 0,
  inv: {}, perm: {}, ativos: {}, titulos: ['novato'], titulo: 'novato', titulo2: null,
  st: { seq: 0, melhorSeq: 0, ganho: 0, perdido: 0, apostas: 0, maior: 0, roubos: 0, desafios: 0, quiz: 0, numRoleta: 0 },
  vit: {}, loteria: { dia: '', bil: 0 },
  bots: { ...BOTS0 },
  perfil: { nome: 'Você', av: '😎', foto: null },
  grupos: [],
  notif: [], pend: {},
  temCofre: false, compras: {}, lim: { dia: '' }, sessao: null, avisos: {},
});
let S = novo();
try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (x) S = Object.assign(novo(), x, { st: Object.assign(novo().st, x.st || {}) }); } catch (e) {}
const hot = window.claude?.hot; if (hot?.data?.saldo != null) S = Object.assign(novo(), hot.data);
// versão antiga: grupo único vira lista de grupos; amigos novos entram
// tira os jogadores de mentira da versão de teste
S.bots = {}; S.grupos = (S.grupos || []).map((g) => ({ ...g, membros: g.membros.filter((m) => m === '@eu'), lider: '@eu' })).filter((g) => g.membros.length); S.notif = (S.notif || []).filter((n) => !n.de || n.de === 'Yuki'); S.pend = {}; S.sessao = null; delete S.duelVivo;
if (S.cofre > 0) S.temCofre = true;
if (S.grupo) { const g = S.grupo; S.grupos = S.grupos.map((x) => ({ ...x, membros: x.membros.filter((m) => !g.membros.includes(m)) })).filter((x) => x.membros.length); S.grupos.push({ id: 'g' + Date.now(), nome: g.nome, lider: '@eu', membros: ['@eu', ...g.membros] }); delete S.grupo; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} try { Y.aoSalvar && Y.aoSalvar(); } catch (e) {} };
hot?.snapshot?.(() => S);
Y.S = S; Y.save = save; Y.novo = novo;
const EU = '@eu'; Y.EU = EU;

// ---------- títulos (só o equipado vale; Realeza deixa 2) ----------
Y.TIT = {
  novato: ['🐣', 'Novato', 100, '', { daily: 0.05 }, '+5% no daily e semanal'],
  palhaco: ['🤡', 'Palhaço do Grupo', 300, '', { rapid: 0.1 }, '+10% nas rapidinhas'],
  apostador: ['🎰', 'Apostador', 1000, '', { jogo: 0.03 }, '+3% em tudo que ganhar'],
  magnata: ['💼', 'Magnata', 5000, '', { trab: 0.15 }, '+15% no trabalhar'],
  queridinho: ['🐱', 'Queridinho da Yuki', 10000, '', { daily: 0.1 }, '+10% no daily e semanal'],
  gastador: ['💸', 'Gastador', 50000, '', { loja: 0.05 }, '5% de desconto na loja'],
  realeza: ['👑', 'Realeza', 1000000, '', {}, 'deixa usar 2 títulos ao mesmo tempo'],
  sortudo: ['🍀', 'Sortudo', 0, 'Ganhar 5 apostas seguidas', { sorte: 0.03 }, '+3% de sorte'],
  encrenqueiro: ['😈', 'Encrenqueiro', 0, 'Roubar com sucesso 10 vezes', { roubo: 0.05 }, '+5% de chance no roubo'],
  cdf: ['🤓', 'Gênio do Quiz', 0, 'Acertar 50 quizzes', { quiz: 0.1 }, '+10% no quiz e no milhão'],
  enciclopedia: ['🧠', 'Enciclopédia', 0, 'Ganhar o milhão (8 perguntas)', { quiz: 0.15 }, '+15% no quiz e no milhão'],
  raposa: ['🦊', 'Raposa Esperta', 0, 'Vencer 10 desafios', { multa: 0.25 }, 'multa de roubo 25% menor'],
  baleia: ['🐋', 'Baleia', 0, 'Fazer uma aposta de 100k ou mais', { jogo: 0.08, sorte: 0.03 }, '+8% em tudo e +3% de sorte'],
  milionario: ['💎', 'Milionário', 0, 'Chegar a 1M (saldo + cofre)', { jogo: 0.08, sorte: 0.04 }, '+8% em tudo e +4% de sorte'],
  cartas: ['🃏', 'Mestre das Cartas', 0, 'Chegar a 8× no maior ou menor', { cartas: 0.2, sorte: 0.03 }, '+20% nas cartas e +3% de sorte'],
  desarmador: ['💣', 'Desarmador', 0, 'Sacar 10× no campo minado', { minas: 0.25, sorte: 0.03 }, '+25% no campo minado e +3% de sorte'],
  rei7: ['🎰', 'Rei do Caça-níquel', 0, 'Tirar 7️⃣7️⃣7️⃣', { slots: 0.25, sorte: 0.05 }, '+25% nos slots e +5% de sorte'],
  sniper: ['🎯', 'Sniper', 0, 'Acertar o número na roleta 3 vezes', { roleta: 0.25, sorte: 0.03 }, '+25% na roleta e +3% de sorte'],
  astronauta: ['🚀', 'Astronauta', 0, 'Ganhar no foguete em 10× ou mais', { foguete: 0.25, jogo: 0.05 }, '+25% no foguete e +5% em tudo'],
  imparavel: ['🔥', 'Imparável', 0, 'Ganhar 10 apostas seguidas', { jogo: 0.1, sorte: 0.06 }, '+10% em tudo e +6% de sorte'],
  reidocrime: ['🦹', 'Rei do Crime', 0, 'Roubar com sucesso 50 vezes', { roubo: 0.15, roubPct: 0.08, multa: 0.5 }, 'rouba 18%, +15% de chance e multa pela metade'],
  workaholic: ['💼', 'Workaholic', 0, 'Fazer 500 bicos', { trab: 0.5, jogo: 0.05 }, '+50% no trabalhar e +5% em tudo'],
};
const usados = () => [S.titulo, S.titulos.includes('realeza') ? S.titulo2 : null].filter((t) => t && S.titulos.includes(t));
Y.tit = (k) => usados().reduce((a, t) => a + ((Y.TIT[t] || [])[4]?.[k] || 0), 0);
Y.nomeTit = () => usados().map((t) => Y.TIT[t][0] + ' ' + Y.TIT[t][1]).join(' · ') || 'Sem título';
Y.ganhaTit = (k) => { if (S.titulos.includes(k)) return; S.titulos.push(k); save(); setTimeout(() => Y.notifica({ tipo: 'info', cor: 'tit', tit: `🏆 Título novo: ${Y.TIT[k][0]} ${Y.TIT[k][1]}!`, txt: `${Y.TIT[k][5]} · borda nova liberada no perfil` }), 700); };

// ---------- eventos (15 min de evento, 10 de pausa) ----------
Y.EVENTOS = [
  ['dobro', '🎰', 'Prêmios em Dobro', 'Todo lucro vale 2×'], ['sorte', '🍀', 'Hora da Sorte', '+25% de sorte pra todos'],
  ['chuva', '🌧️', 'Chuva de Yukoins', 'Daily, semanal, trabalhar e esmola pagam 3×'], ['ladroes', '🦹', 'Noite dos Ladrões', 'Roubo com +20% de chance levando 20%'],
  ['quiz', '🧠', 'Maratona do Saber', 'Quiz, milhão e rapidez pagam 3×'], ['roleta', '🎡', 'Roleta Turbinada', 'Número paga 50× e cor 2,5×'],
  ['blackfriday', '🛒', 'Black Friday', 'Loja com 40% de desconto'], ['cashback', '💸', 'Cashback', 'Perdeu? 20% volta na hora'], ['paz', '🕊️', 'Trégua', 'Ninguém rouba ninguém'],
];
Y.evento = () => { const m = Math.floor(Date.now() / 60000), ciclo = Math.floor(m / 25), dentro = m % 25; if (dentro >= 15) return { off: true, falta: 25 - dentro }; const e = Y.EVENTOS[ciclo % Y.EVENTOS.length]; return { id: e[0], em: e[1], nome: e[2], desc: e[3], falta: 15 - dentro }; };
Y.ev = (id) => Y.evento().id === id;

// ---------- sorte e bônus ----------
const ativo = (k) => S.ativos[k] && S.ativos[k] > Date.now();
Y.ativo = ativo;
Y.sorte = () => Math.min(Y.ev('sorte') ? 0.4 : 0.25, Y.tit('sorte') + (ativo('trevo') ? 0.1 : 0) + (S.perm.trevo ? 0.05 : 0) + (Y.ev('sorte') ? 0.25 : 0));
Y.escala = () => Math.max(1, Math.sqrt(Math.max(0, (S.saldo || 0) + (S.cofre || 0)) / 20000)); // prêmios e preços crescem com o patrimônio
Y.bonusPct = (ctx) => (S.estrelas || 0) * 0.05 + Y.tit('jogo') + (ctx ? Y.tit(ctx) : 0) + (ativo('amuleto') ? 0.1 : 0) + (S.perm.amuleto ? 0.05 : 0);
Y.evMult = (ctx) => (Y.ev('dobro') ? 2 : 1) * (Y.ev('quiz') && (ctx === 'quiz' || ctx === 'rapid') ? 3 : 1) * (Y.ev('chuva') && (ctx === 'trab' || ctx === 'daily') ? 3 : 1);
Y.bonus = (v, ctx) => Math.round(v * (1 + Y.bonusPct(ctx)) * Y.evMult(ctx));
Y.comSorte = (f, ok) => { let r = f(); if (!ok(r) && Math.random() < Y.sorte() * 0.5) r = f(); return r; };

// ---------- saldo, toast ----------
let shown = S.saldo;
function pinta(delta) {
  const w = $('#wallet'), el = $('#saldo'); w.classList.remove('up', 'down'); void w.offsetWidth; if (delta) w.classList.add(delta > 0 ? 'up' : 'down');
  const de = shown, ate = S.saldo, t0 = performance.now();
  const ms = document.getElementById('msaldo'); const passo = (t) => { const k = Math.min(1, (t - t0) / 450), e = 1 - (1 - k) ** 3; el.textContent = fmt(de + (ate - de) * e); if (ms) ms.textContent = '🪙 ' + fmt(de + (ate - de) * e); if (k < 1) requestAnimationFrame(passo); else shown = ate; };
  requestAnimationFrame(passo);
  if (S.saldo + S.cofre >= 1e6) Y.ganhaTit('milionario');
}
Y.pinta = pinta;
// dinheiro de jogo: no modo grupo, divide com os membros
Y.sessaoAtiva = () => { const se = S.sessao, g = Y.meuGrupo(); return !!(se && se.ate > Date.now() && g && g.id === se.grupo); };
Y.timeAtual = () => (Y.sessaoAtiva() ? S.sessao.membros.filter((m) => m !== EU) : []);
// dinheiro: pessoal; só divide no jogo do time (proposto pelo líder) ou num desafio com time
// livro-caixa: tudo que mexe no saldo vira um registro que o servidor confere (ninguém edita o saldo na mão)
S._ev = S._ev || [];
const reg = (e) => { try { Y.aoReg && Y.aoReg(e); } catch (x) {} S._ev.push(e); if (S._ev.length > 400) S._ev.splice(0, S._ev.length - 400); };
Y.reg = reg;
Y.devolve = (v) => { v = Math.round(v); if (!(v > 0)) return; S.saldo += v; reg({ k: 'devolve', v }); save(); };
Y.mexe = (v, opt = {}) => {
  v = Math.round(v);
  const os = opt.time || (opt.pessoal ? [] : Y.timeAtual());
  if (os.length && v) { const n = os.length + 1, parte = Math.round(v / n); if (Y.nuvem && Y.nuvem.call) Y.nuvem.call('cy_g_res', { p_parte: parte }).catch(() => {}); else os.forEach((m) => { S.bots[m] = Math.max(0, (S.bots[m] || 0) + parte); }); v = parte; }
  const antes = S.saldo; S.saldo = Math.max(0, S.saldo + v); const d = S.saldo - antes;
  if (d) { if (opt.stake) reg({ k: 'stake', v: -d }); else if (opt.devolve) reg({ k: 'devolve', v: d }); else if (Y._fim) reg({ k: 'fim', j: Y._fim.j, a: Y._fim.a, l: d }); else if (d < 0) reg({ k: 'gasto', v: -d }); else reg({ k: 'premio', j: opt.j || Y._tag || Y.mesaAtual || 'outro', v: d }); }
  save(); pinta(v); return v;
};
let tt; const toast = (t) => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2400); };
Y.toast = toast;

// fim de uma aposta: aplica bônus no lucro, conta estatística, sequência e títulos
const pct = (x) => String(Math.round(x * 1000) / 10).replace('.', ',') + '%';
Y.detBonus = (ctx) => { const p = [];
  usados().forEach((t) => { const b = Y.TIT[t][4] || {}, x = (b.jogo || 0) + (ctx ? b[ctx] || 0 : 0); if (x) p.push(`${Y.TIT[t][0]} ${Y.TIT[t][1]} +${pct(x)}`); });
  if (ativo('amuleto')) p.push('🧿 Amuleto +10%'); if (S.perm.amuleto) p.push('🧿 Amuleto ♾️ +5%');
  if (Y.ev('dobro')) p.push('🎰 Prêmios em Dobro ×2'); if (Y.ev('quiz') && (ctx === 'quiz' || ctx === 'rapid')) p.push('🧠 Maratona ×3'); if (Y.ev('chuva') && (ctx === 'trab' || ctx === 'daily')) p.push('🌧️ Chuva ×3');
  return p; };
Y._det = '';
Y.fim = (lucro, jogo, aposta, ctx) => {
  S.st.apostas++; if (aposta >= 100000) Y.ganhaTit('baleia');
  const det = [];
  if (lucro > 0) { const base = lucro; lucro = Y.bonus(lucro, ctx); const p = Y.detBonus(ctx); if (p.length && lucro !== base) det.push(`Lucro ${fmt(base)} → ${fmt(lucro)} · ${p.join(' · ')}`);
    const taxa = Math.round(lucro * 0.05); if (taxa > 0) { lucro -= taxa; det.push(`🏦 Taxa da casa (5%): -${fmt(taxa)}`); }
    S.st.seq++; S.st.melhorSeq = Math.max(S.st.melhorSeq, S.st.seq); S.vit[jogo] = (S.vit[jogo] || 0) + 1; S.st.ganho += lucro; S.st.maior = Math.max(S.st.maior, lucro); if (S.st.seq >= 5) Y.ganhaTit('sortudo'); if (lucro >= Math.max(aposta * 3, 5000)) setTimeout(() => Y.chuva(), 150); if ([2, 4, 6, 8, 10, 15].includes(S.st.seq)) setTimeout(() => toast(`🔥 ${S.st.seq} vitórias seguidas!`), 1200); }
  else if (lucro < 0) {
    S.st.seq = 0; S.st.perdido -= lucro;
    if (S.inv.curativoUsos > 0) { const dev = Math.min(25000, Math.round(-lucro / 2)); S.inv.curativoUsos--; det.push(`🩹 Curativo devolve ${fmt(dev)}`); setTimeout(() => { Y.mexe(dev, { pessoal: true, j: 'curativo' }); toast(`🩹 Curativo devolveu ${fmt(dev)}`); }, 900); }
    if (Y.ev('cashback')) { const cb = Math.round(-lucro * 0.2); det.push(`💸 Cashback devolve ${fmt(cb)}`); setTimeout(() => { Y.mexe(cb, { pessoal: true, j: 'cashback' }); toast(`💸 Cashback: +${fmt(cb)}`); }, 900); }
  }
  const time = Y.timeAtual(); if (time.length && lucro) { const n = time.length + 1; det.push(`👯 Jogo do time: ${fmt(Math.abs(lucro))} ÷ ${n} = ${fmt(Math.abs(Math.round(lucro / n)))} pra cada (${[Y.nome(EU), ...time].join(', ')})`); }
  Y._det = det.join('<br>'); Y.rodada(false);
  Y._fim = { j: jogo, a: aposta }; try { return Y.mexe(lucro); } finally { Y._fim = null; }
};
Y.podeApostar = (v) => { if (!(v > 0)) { toast('✍️ Escolha quanto apostar'); return false; } if (v > S.saldo) { toast('💸 Saldo insuficiente'); return false; } if (Y.timeAtual().length) { const os = Y.timeAtual(), n = os.length + 1, falta = os.filter((m) => ((Y.REAIS && Y.REAIS[m] ? Y.REAIS[m].saldo : S.bots[m]) || 0) < v / n); if (falta.length) { toast(`👯 Sem saldo no grupo: ${falta.join(', ')}`); return false; } } Y.rodada(true); return true; };
// durante a rodada some a aposta e o ✕ (quem apostou não sai no meio)
const TMO = ['minas', 'mm', 'poker', 'blackjack', 'velha'];
let tmo = null, tmoFim = 0;
Y.rodada = (on) => { const m = $('#mesa'); if (!m || !m.classList.contains('on')) return; m.classList.toggle('rodando', on); clearInterval(tmo); const tm = $('#mtimer'); if (tm) tm.className = 'atimer';
  if (on && TMO.includes(Y.mesaId)) { S.apostaViva = { v: Y.aposta(), jogo: Y.mesaId }; save(); tmoFim = Date.now() + 30e3;
    tmo = setInterval(() => { if (Y.pausado) { tmoFim += 500; return; } const r = tmoFim - Date.now(), t = $('#mtimer'); if (t) { t.textContent = `⏳ ${Math.ceil(r / 1000)} s pra jogar`; t.className = 'atimer' + (r < 15e3 ? ' on' : '') + (r < 6e3 ? ' urg' : ''); }
      if (r <= 0) { clearInterval(tmo); m.classList.remove('rodando'); Y.fecha(true); Y.confirma({ tit: '⏳ Tempo esgotado', html: '<p class="sec" style="margin:8px 0">Você ficou 30 s sem jogar e saiu da mesa. A aposta voltou pra sua carteira.</p>', sim: 'Ok', nao: null }); } }, 500); }
  else if (!on && S.apostaViva) { delete S.apostaViva; save(); } };
document.addEventListener('pointerdown', (e) => { if (e.target.closest('#mesa')) tmoFim = Date.now() + 30e3; }, true);
// fechou o app no meio de uma aposta contra a Yuki: devolve
if (S.apostaViva) { const a = S.apostaViva; delete S.apostaViva; Y.devolve(a.v); save(); setTimeout(() => Y.notifica({ tipo: 'info', tit: '↩️ Aposta devolvida', txt: `Você saiu no meio de ${Y.GAMES[a.jogo]?.nome || 'um jogo'}: os ${fmt(a.v)} voltaram pra carteira` }), 1500); }

// ---------- janela dos jogos ----------
const sheet = $('#sheet'), scrim = $('#scrim');
Y.GAMES = {};
Y.jogo = (id, def) => { Y.GAMES[id] = def; };
let cur = sheet;
Object.defineProperty(Y, 'sheetEl', { get: () => cur });
Y.fecha = (forca) => {
  const mesa0 = $('#mesa'); if (!forca && cur === mesa0 && mesa0.classList.contains('rodando')) return toast('🎲 Termine a rodada primeiro: quem apostou não sai no meio');
  if (sheet.classList.contains('on') && cur === sheet && Y._mesaAo) { sheet.classList.remove('on'); scrim.classList.remove('on'); Y.ao?.fecha?.(); cur = mesa0; Y.ao = Y._mesaAo; Y._mesaAo = null; document.body.classList.remove('folha-cima'); return Y.render?.(); }
  if (!forca && Y.ao?.sair && Y.ao.sair() === false) return;
  const mesa = $('#mesa'), eraMesa = mesa.classList.contains('on') && cur === mesa;
  Y.ao?.fecha?.(); Y.ao = null;
  if (eraMesa) { Y.golpe(); mesa.dataset.fechando = '1'; clearTimeout(Y._mt); Y._mt = setTimeout(() => { mesa.classList.remove('on', 'rodando'); clearInterval(tmo); if (S.apostaViva) { delete S.apostaViva; save(); } mesa.innerHTML = ''; delete mesa.dataset.fechando; if (!$('#arena').classList.contains('on')) document.body.style.overflow = ''; }, 260); cur = sheet; }
  else { sheet.classList.remove('on'); scrim.classList.remove('on'); document.body.classList.remove('folha-cima'); }
  Y.render?.(); };
scrim.onclick = () => Y.fecha(); document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (sheet.classList.contains('on') || $('#mesa').classList.contains('on'))) Y.fecha(); });
const CONTRA_YUKI = ['moeda', 'dado', 'jokenpo', 'mm', 'blackjack', 'poker', 'roleta', 'quiz', 'milhao', 'adivinha'];
const FALA = { win: ['😾 Sorte sua...', '🙀 Como assim?!', '😿 Leva, vai...', '😤 Isso não vai ficar assim!'], lose: ['😼 Essa é minha!', '😹 Tenta de novo', '💅 A casa sempre ganha', '😽 Obrigada pelos Yukoins'], oi: ['😼 Bora, quanto vai ser?', '🐱 Escolhe aí que eu te pego', '😏 Tá com sorte hoje?'] };
Y.abre = (id) => {
  const g = Y.GAMES[id]; if (!g) return;
  if (Y.bloqueado && g.cat) return toast('🎫 Espera o sorteio da loteria acabar');
  if (g.cat) return abreMesa(id, g);
  const sobre = ($('#mesa').classList.contains('on') && cur === $('#mesa')) || $('#arena').classList.contains('on');
  if (sobre) { if (cur === $('#mesa')) Y._mesaAo = Y.ao; document.body.classList.add('folha-cima'); } else { Y.ao?.fecha?.(); document.body.classList.remove('folha-cima'); }
  if (cur === sheet && Y._mesaAo === undefined) {} Y.ao = {};
  cur = sheet;
  const c = g.tela();
  sheet.innerHTML = `<div class="grab"></div><div class="sh"><em>${g.em}</em><b id="sh-t">${g.nome}</b><button class="x press" aria-label="Fechar">✕</button></div>` + c.html;
  sheet.classList.add('on'); scrim.classList.add('on'); sheet.scrollTop = 0;
  $('.x', sheet).onclick = () => Y.fecha();
  ligaAposta(); c.boot && c.boot();
};
function abreMesa(id, g) { Y.mesaAtual = id;
  const mesa = $('#mesa'); if (mesa.dataset.fechando) { clearTimeout(Y._mt); mesa.classList.remove('on'); mesa.innerHTML = ''; delete mesa.dataset.fechando; } const ja = mesa.classList.contains('on');
  if (ja && Y.ao?.sair && Y.ao.sair() === false) return;
  Y.ao?.fecha?.(); Y.ao = {};
  if (sheet.classList.contains('on')) { sheet.classList.remove('on'); scrim.classList.remove('on'); }
  Y._mesaAo = null; document.body.classList.remove('folha-cima');
  cur = mesa; Y.mesaId = id;
  const contra = CONTRA_YUKI.includes(id);
  const top = contra ? `<div class="pl">${Y.pfp('Yuki', 70, { cor: ['#ffd43b', '#b86b00'] })}<b>Yuki</b><span class="fala" id="yfala">${pick(FALA.oi)}</span></div>` : `<div class="gart"><em>${g.em}</em><b>${g.nome}</b></div>`;
  const pintar = () => { const c = g.tela();
    mesa.innerHTML = `<div class="ahead"><button class="x press" id="mx" aria-label="Sair">✕</button><b>${g.em} ${g.nome}</b><span class="pot num" id="msaldo">🪙 ${fmt(S.saldo)}</span></div><div class="aviso" id="maviso" role="alert"></div><div class="atimer" id="mtimer"></div>
      <div class="mtop">${top}</div><div class="mbody">${c.html}</div>
      <div class="mfoot"><span class="pfp-me">${Y.pfp(EU, 50)}</span><b>${esc(Y.nome(EU))}</b>${Y.sessaoAtiva() ? '<span class="pill gold">👯 jogo do time</span>' : ''}</div><div id="bagbox"></div>`;
    $('#mx', mesa).onclick = () => Y.fecha();
    ligaAposta(); c.boot && c.boot(); Y.bag(id); };
  if (!ja) { Y.golpe(); mesa.innerHTML = ''; mesa.classList.add('on'); document.body.style.overflow = 'hidden'; clearTimeout(Y._mp); Y._mp = setTimeout(pintar, 220); } else pintar();
}
Y.yuki = (tipo) => { const f = $('#yfala'); if (!f) return; f.textContent = pick(FALA[tipo]); f.classList.remove('bump'); void f.offsetWidth; f.classList.add('bump'); };
Y.aviso = (txt) => { const a = $('#maviso'); if (!a) return; a.innerHTML = txt; a.classList.toggle('on', !!txt); };
Y.chances = (linhas, titulo = '📊 Chances') => `<div class="chance"><b>${titulo}</b>${linhas.map((l) => `<div><span>${l[0]}</span><b>${l[1]}</b></div>`).join('')}</div>`;
Y.res = (txt, ok) => { const r = $('.res', cur); if (!r) return; r.className = 'res ' + (ok === true ? 'win' : ok === false ? 'lose' : ''); r.textContent = txt; if (Y._det && ok !== null) { r.insertAdjacentHTML('beforeend', `<small class="det">${Y._det}</small>`); } Y._det = ''; if (ok === true) Y.yuki('win'); else if (ok === false) Y.yuki('lose'); };

// ---------- caixa de aposta: valores prontos + campo livre ----------
let aposta = 100;
Y.apostaBox = (txt = 'Quanto apostar?') => `<div class="apostabox"><p class="lbl">${txt}</p><div class="chips">${[100, 1000, 5000, 10000].map((v) => `<button class="chip press num" data-bv="${v}">${fmt(v)}</button>`).join('')}<button class="chip press" data-bv="metade">½</button><button class="chip press" data-bv="tudo">Tudo</button></div><div class="betin"><input id="bet" inputmode="decimal" autocomplete="off" aria-label="Valor da aposta" placeholder="Ou digite: 2500, 2,5k, 1M"><span id="betv" class="num"></span></div></div>`;
function ligaAposta() {
  const inp = $('#bet', cur); if (!inp) return;
  const chips = $$('[data-bv]', cur);
  const mostra = () => { chips.forEach((c) => c.classList.toggle('on', c.dataset.bv !== 'tudo' && c.dataset.bv !== 'metade' && +c.dataset.bv === aposta)); $('#betv', cur).textContent = aposta > 0 ? '🪙 ' + fmt(aposta) : ''; };
  chips.forEach((c) => (c.onclick = () => { aposta = c.dataset.bv === 'tudo' ? S.saldo : c.dataset.bv === 'metade' ? Math.floor(S.saldo / 2) : +c.dataset.bv; inp.value = fmt(aposta); mostra(); }));
  inp.oninput = () => { const v = lerValor(inp.value); aposta = v > 0 ? v : 0; mostra(); };
  if (aposta > S.saldo) aposta = Math.min(100, S.saldo); inp.value = aposta ? fmt(aposta) : ''; mostra();
}
Y.aposta = () => aposta;

// ---------- abas ----------
Y.VIEWS = {};
Y.view = (nome, fn) => { Y.VIEWS[nome] = fn; };
let atual = 'inicio';
Y.render = () => { Y.VIEWS[atual]?.($('#v-' + atual)); Y.topo(); const g = $('#gbar'), on = Y.sessaoAtiva(); g.classList.toggle('on', on); if (on) { g.innerHTML = `👯 <b>Jogo do time</b> (${Y.GAMES[S.sessao.jogo]?.nome || ''}): lucro e prejuízo divididos com ${S.sessao.membros.filter((m) => m !== EU).join(', ')} · acaba em ${Y.tempo(S.sessao.ate - Date.now())} <button class="pill press" id="gfim">Encerrar</button>`; $('#gfim').onclick = Y.fimSessao; } };
Y.vai = (v) => { if (!Y.VIEWS[v]) v = 'inicio'; atual = v; $$('.view').forEach((s) => s.classList.toggle('on', s.id === 'v-' + v)); $$('nav button').forEach((b) => b.classList.toggle('on', b.dataset.v === v)); Y.render(); window.scrollTo({ top: 0 }); if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v); };
$$('nav button').forEach((b) => (b.onclick = () => Y.vai(b.dataset.v)));
$('#wallet').onclick = () => Y.vai('perfil');
addEventListener('hashchange', () => Y.vai(location.hash.slice(1)));
document.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) Y.abre(b.dataset.g); });
Y.tile = (id) => { const g = Y.GAMES[id], l = Y.LIM[id] ? Y.lim(id) : null; return `<button class="tile press ${l && l.resta <= 0 ? 'lock' : ''}" data-g="${id}"><em>${g.em}</em><b>${g.nome}</b><small>${l ? (l.resta > 0 ? `${l.resta} de ${l.max} hoje` : '⏳ volta amanhã') : g.tag}</small></button>`; };
Y.tempo = (ms) => { if (ms <= 0) return 'agora'; const m = Math.ceil(ms / 60000); return m >= 1440 ? Math.ceil(m / 1440) + ' dia(s)' : m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '') : m + ' min'; };

// ================== identidade: nomes, fotos com moldura de ficha ==================
Y.AV = { Yuki: ['🐱', '#ffe3ee'], Silva: ['🦁', '#ffe2b8'], Henri: ['🐺', '#d9e2f2'], Mel: ['🐰', '#ffd9e6'], Ana: ['🦋', '#dff0ff'], Biel: ['🐯', '#ffe7c7'], Duda: ['🦊', '#ffdcc8'], Rafa: ['🐼', '#e8e8e8'], Lari: ['🐱', '#f3e1ff'], Theo: ['🐸', '#dcf7d9'] };
Y.nome = (id) => (id === EU ? S.perfil.nome || 'Você' : id);
Y.saldoDe = (id) => (id === EU ? S.saldo : S.bots[id] || 0);
const SUIT = ['M0-6c3 4 6 5 6 8a3 3 0 0 1-6 1 3 3 0 0 1-6-1c0-3 3-4 6-8z', 'M0 6c-3-3-6-5-6-8a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 3-3 5-6 8z'];
let pid = 0;
Y.ficha = (cor = '#d4162b', escura = '#7a0a14') => { const id = 'fc' + pid++;
  const spots = Array.from({ length: 8 }, (_, i) => `<rect x="-5" y="-49" width="10" height="13" rx="2.5" fill="#fff" transform="rotate(${i * 45 + 22.5})"/>`).join('');
  const suits = [0, 1, 2, 3].map((i) => `<path d="${SUIT[i % 2]}" fill="#fff" transform="rotate(${i * 90}) translate(0 -42.5) scale(.62)"/>`).join('');
  return `<svg viewBox="-52 -52 104 104" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor}"/><stop offset="1" stop-color="${escura}"/></linearGradient></defs><circle r="50" fill="#1b0b0d"/><circle r="47.5" fill="url(#${id})"/>${spots}${suits}<circle r="35" fill="none" stroke="#1b0b0d" stroke-width="3"/><circle r="32" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`; };
// ---------- bordas (molduras de ficha) ----------
// básicas: 12 cores · de título: uma por título, no mesmo estilo de ficha
Y.BORDAS = {
  vermelho: { n: 'Vermelha', g: ['#d4162b', '#7a0a14'] }, preto: { n: 'Preta', g: ['#2b2b30', '#0e0e10'] }, azul: { n: 'Azul', g: ['#2f6bff', '#0f2f86'] }, verde: { n: 'Verde', g: ['#1fa35c', '#0b4d2a'] },
  roxo: { n: 'Roxa', g: ['#8a3ffc', '#3b1580'] }, rosa: { n: 'Rosa', g: ['#ff4d8d', '#9e1450'] }, laranja: { n: 'Laranja', g: ['#ff8a1f', '#a84a00'] }, amarelo: { n: 'Amarela', g: ['#ffd43b', '#b38600'], s: '#7a5a00' },
  ciano: { n: 'Ciano', g: ['#19c9e0', '#06606e'] }, branco: { n: 'Branca', g: ['#f4efe9', '#bdb3ab'], s: '#c8243b' }, marrom: { n: 'Marrom', g: ['#8a5a2b', '#4a2a12'] }, cinza: { n: 'Cinza', g: ['#9aa0aa', '#4a4e55'] },
  // títulos
  novato: { g: ['#ffe58a', '#e0a800'], s: '#fff', f: 'circ', ico: '🐣' }, palhaco: { seg: ['#ff3b3b', '#ffd43b', '#2fd27a', '#2f6bff'], s: '#fff', f: 'circ', ico: '🤡' },
  apostador: { g: ['#1f9d5a', '#0b4d2a'], s: '#fff', su: '#fff', ico: '🎰' }, magnata: { g: ['#1e2a4a', '#0b1224'], s: '#ffd43b', rim: '#ffd43b', ico: '💼' },
  queridinho: { g: ['#ffb3cf', '#e05a8a'], s: '#fff', f: 'heart', ico: '🐱' }, gastador: { g: ['#3ccf6e', '#137a3a'], s: '#eaffd6', f: 'txt', t: '$', ico: '💸' },
  realeza: { g: ['#7b2cbf', '#3a0d6b'], s: '#ffd43b', f: 'dia', rim: '#ffd43b', glow: '#ffd43b', ico: '👑' }, sortudo: { g: ['#2fd27a', '#0d6b3a'], s: '#fff', f: 'clover', n: 8, ico: '🍀' },
  encrenqueiro: { g: ['#5a0d14', '#1b0408'], s: '#ff3b4e', f: 'tri', ico: '😈' }, cdf: { g: ['#2f8cff', '#0a3a80'], s: '#fff', n: 12, ico: '🤓' },
  enciclopedia: { g: ['#0f766e', '#053b37'], s: '#ffd43b', f: 'star', rim: '#c9a45c', ico: '🧠' }, raposa: { g: ['#ff7a1f', '#8a3200'], s: '#fff3e0', f: 'tri', ico: '🦊' },
  baleia: { g: ['#19a0e0', '#073a66'], s: '#c8f0ff', f: 'circ', n: 12, glow: '#19a0e0', ico: '🐋' }, milionario: { g: ['#7fe7ff', '#1689b8'], s: '#fff', f: 'dia', n: 12, rim: '#e8faff', glow: '#7fe7ff', ico: '💎' },
  cartas: { g: ['#1d1716', '#000'], s: '#fff', su: '#ff3b4e', ico: '🃏' }, desarmador: { seg: ['#ffd43b', '#1d1716'], s: '#ff3b4e', f: 'circ', ico: '💣' },
  rei7: { g: ['#ff4d8d', '#3a1230'], s: '#ffd43b', f: 'txt', t: '7', glow: '#ff4d8d', ico: '🎰' }, sniper: { g: ['#4a4e55', '#1b1d21'], s: '#ff3b4e', f: 'cross', ico: '🎯' },
  astronauta: { g: ['#3a2350', '#120a1f'], s: '#fff', f: 'star', n: 10, glow: '#a78bfa', ico: '🚀' }, imparavel: { g: ['#ffb02e', '#e0162b'], s: '#fff8d6', f: 'flame', n: 10, glow: '#ff7a2f', ico: '🔥' },
  reidocrime: { g: ['#111', '#000'], s: '#ffd43b', f: 'dia', rim: '#ffd43b', ico: '🦹' }, workaholic: { g: ['#8a5a2b', '#3b200d'], s: '#ffe2b8', n: 12, ico: '☕' },
  ouro: { g: ['#ffd43b', '#b86b00'], s: '#fff6c9', f: 'star', rim: '#fff2b3', glow: '#ffd43b' },
};
Y.BASICAS = ['vermelho', 'preto', 'azul', 'verde', 'roxo', 'rosa', 'laranja', 'amarelo', 'ciano', 'branco', 'marrom', 'cinza'];
const FORMA = { rect: '<rect x="-5" y="-49" width="10" height="13" rx="2.5"/>', circ: '<circle cy="-43" r="5"/>', dia: '<path d="M0-50l6 7-6 7-6-7z"/>', star: '<path d="M0-51c1 5 3 7 8 8-5 1-7 3-8 8-1-5-3-7-8-8 5-1 7-3 8-8z"/>',
  tri: '<path d="M0-50l6 11H-6z"/>', heart: '<path d="M0-37c-3-3-7-5-7-8a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 3-4 5-7 8z"/>', clover: '<g><circle cx="-3" cy="-46" r="3.2"/><circle cx="3" cy="-46" r="3.2"/><circle cy="-41" r="3.2"/></g>',
  cross: '<g fill="none" stroke-width="2.5"><circle cy="-43" r="5"/><path d="M0-50v14M-7-43h14"/></g>', flame: '<path d="M0-51c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-6 1-8z"/>' };
Y.moldura = (k = 'preto') => { const d = Y.BORDAS[k] || Y.BORDAS.preto, id = 'mb' + pid++, n = d.n || 8, f = d.f || 'rect', s = d.s || '#fff';
  const ring = d.seg ? d.seg.length && Array.from({ length: 16 }, (_, i) => { const a0 = (i * 22.5 - 90) * Math.PI / 180, a1 = ((i + 1) * 22.5 - 90) * Math.PI / 180, R = 47.5, r = 35;
      return `<path d="M${Math.cos(a0) * R} ${Math.sin(a0) * R}A${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R}L${Math.cos(a1) * r} ${Math.sin(a1) * r}A${r} ${r} 0 0 0 ${Math.cos(a0) * r} ${Math.sin(a0) * r}Z" fill="${d.seg[i % d.seg.length]}"/>`; }).join('')
    : `<circle r="47.5" fill="url(#${id})"/>`;
  const spot = f === 'txt' ? `<text y="-38" font-size="13" font-weight="900" text-anchor="middle" font-family="Arial">${d.t}</text>` : FORMA[f];
  const spots = Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n + 180 / n})" fill="${s}" stroke="${s}">${spot}</g>`).join('');
  const suits = d.su || (!d.f && !d.seg && n === 8) ? [0, 1, 2, 3].map((i) => `<path d="${SUIT[i % 2]}" fill="${d.su || '#fff'}" transform="rotate(${i * 90}) translate(0 -42.5) scale(.62)"/>`).join('') : '';
  return `<svg viewBox="-56 -56 112 112" aria-hidden="true" class="${d.glow ? 'glow' : ''}" style="${d.glow ? `--gl:${d.glow}` : ''}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${(d.g || [])[0]}"/><stop offset="1" stop-color="${(d.g || [])[1]}"/></linearGradient></defs><circle r="50" fill="#1b0b0d"/>${ring}${spots}${suits}${d.rim ? `<circle r="49.5" fill="none" stroke="${d.rim}" stroke-width="2.5"/><circle r="45.5" fill="none" stroke="${d.rim}" stroke-width="1" opacity=".7"/>` : ''}<circle r="35" fill="none" stroke="#1b0b0d" stroke-width="3"/><circle r="32" fill="none" stroke="${d.rim || '#fff'}" stroke-width="2.5"/>${d.ico ? `<circle cx="36" cy="36" r="12" fill="#1b0b0d"/><circle cx="36" cy="36" r="10" fill="${(d.g || d.seg)[0]}"/><text x="36" y="40" font-size="12" text-anchor="middle">${d.ico}</text>` : ''}</svg>`; };
const BOT_BORDA = { Silva: 'milionario', Mel: 'queridinho', Rafa: 'baleia', Duda: 'raposa' };
Y.bordaDe = (id) => (id === EU ? S.perfil.borda || 'vermelho' : id === 'Yuki' ? 'ouro' : (Y.REAIS && Y.REAIS[id] && Y.REAIS[id].perfil.borda) || BOT_BORDA[id] || 'preto');
Y.pfp = (id, s = 48, o = {}) => { const eu = id === EU, a = Y.AV[id] || ['🙂', '#eee'];
  const rp = !eu && Y.REAIS && Y.REAIS[id] ? Y.REAIS[id].perfil : null;
  const inner = eu && S.perfil.foto ? `<img src="${S.perfil.foto}" alt="">` : eu ? S.perfil.av : id === 'Yuki' ? '<img src="yuki.jpg" alt="Yuki">' : rp ? (rp.foto ? `<img src="${rp.foto}" alt="">` : rp.av || '🙂') : a[0];
  return `<span class="pfp ${o.dead ? 'dead' : ''}" style="--s:${s}px;--bgp:${eu ? '#fff3ee' : a[1]}">${Y.moldura(o.cor ? 'ouro' : o.borda || Y.bordaDe(id))}<span class="in">${inner}</span>${o.crown ? '<span class="crown">👑</span>' : ''}</span>`; };
// ================== grupos ==================
Y.meuGrupo = () => S.grupos.find((g) => g.membros.includes(EU));
Y.grupoDe = (id) => S.grupos.find((g) => g.membros.includes(id));
// ================== chama da sequência (6 cores) ==================
const CH = [[2, '#ff9a1f', '#ffe25a', '#ff5a1f'], [4, '#ff3d7f', '#ffd23f', '#ff7a2f'], [6, '#ff2a8a', '#ffb04d', '#ff3d5e'], [8, '#ff4a6e', '#ffd36b', '#ff2a3d'], [10, '#7a5cff', '#c8b8ff', '#ff4fd8'], [15, '#19d3b0', '#c8fff0', '#2ee8c2']];
Y.flame = (n, cls = '') => { const t = [...CH].reverse().find((c) => n >= c[0]); if (!t) return ''; const id = 'fl' + pid++;
  return `<svg class="flame ${cls}" style="--fg:${t[1]}" viewBox="0 0 40 48" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${t[2]}"/><stop offset=".55" stop-color="${t[3]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient></defs><path d="M20 2c3 9 14 14 14 27a14 14 0 0 1-28 0c0-6 3-10 6-13 0 5 2 8 5 9-2-8 0-16 3-23z" fill="url(#${id})" stroke="#1b0b0d" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 24c2 4 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 1 2 2 3 3 3-1-3 0-6 1-9z" fill="#fff8d6" opacity=".9"/></svg>`; };
// ================== chuva de fichas ==================
Y.chuva = (n = 26) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box = document.createElement('div'); box.className = 'chipfall';
  const cores = [['#d4162b', '#7a0a14'], ['#2b2b30', '#0e0e10'], ['#f4efe9', '#bdb3ab'], ['#ffd43b', '#c98a00']];
  for (let i = 0; i < n; i++) { const w = document.createElement('div'); w.innerHTML = Y.ficha(...cores[i % 4]); const sv = w.firstChild; sv.style.left = rnd(-5, 95) + 'vw'; sv.style.setProperty('--w', rnd(30, 58) + 'px'); sv.style.setProperty('--d', (1.4 + Math.random() * 1.2).toFixed(2) + 's'); sv.style.setProperty('--x', rnd(-60, 60) + 'px'); sv.style.setProperty('--r', rnd(-720, 720) + 'deg'); sv.style.setProperty('--rx', rnd(360, 1080) + 'deg'); sv.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's'; box.appendChild(sv); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3400); };
Y.golpe = (cor) => { const d = document.createElement('div'); d.className = 'slash' + (cor ? ' ' + cor : ''); d.innerHTML = '<i></i><i></i><i></i>'; document.body.appendChild(d); setTimeout(() => d.remove(), 900); };
// ================== notificações ==================
// abriu o app: limpa as notificações antigas e não mostra o que "aconteceu" enquanto estava fechado
S.notif = []; const ABRIU = Date.now();
Y.notifica = (n) => { if (Date.now() - ABRIU < 6000 && !n.agora) return n; n = { id: 'n' + Date.now() + rnd(1, 999), t: Date.now(), lida: false, ...n }; S.notif.unshift(n); S.notif = S.notif.slice(0, 40); save(); Y.topo(); Y.banner(n); return n; };
let bt; Y.banner = (n) => { const b = $('#banner'); b.innerHTML = `${n.de ? Y.pfp(n.de, 42) : '<span style="font-size:30px">🔔</span>'}<div><b>${n.tit || 'Cassino da Yuki'}</b><small>${n.txt}</small></div>`; b.className = 'banner on c-' + (n.cor || n.tipo || ''); clearTimeout(bt); bt = setTimeout(() => { b.className = 'banner'; }, 4200); b.onclick = () => { b.classList.remove('on'); Y.abre('notifs'); }; };
Y.topo = () => { const nl = S.notif.filter((n) => !n.lida).length, i = $('#bell i'); if (i) { i.textContent = nl; i.classList.toggle('on', nl > 0); }
  const t = $('#titulo'); if (t) t.innerHTML = Y.nomeTit() + (S.st.seq >= 2 ? ` ${Y.flame(S.st.seq, 'go2')}<b class="num" style="font:inherit;font-weight:800">${S.st.seq}</b>` : '');
  const me = $('#mepfp'); if (me) me.innerHTML = Y.pfp(EU, 44); };

// ================== relógio que pausa (pra loteria não estragar partida) ==================
let pausaTot = 0, pausaIni = 0;
Y.pausado = false;
Y.agora = () => performance.now() - pausaTot - (Y.pausado ? performance.now() - pausaIni : 0);
Y.pausa = (on) => { if (on && !Y.pausado) { Y.pausado = true; pausaIni = performance.now(); } else if (!on && Y.pausado) { pausaTot += performance.now() - pausaIni; Y.pausado = false; } };
Y.espera2 = (ms) => new Promise((res) => { let falta = ms, t = performance.now(); const tick = () => { const n = performance.now(); if (!Y.pausado) falta -= n - t; t = n; if (falta <= 0) res(); else setTimeout(tick, Math.min(120, falta)); }; setTimeout(tick, Math.min(120, ms)); });

// ================== jogos com limite por dia ==================
const DIA = () => new Date().toLocaleDateString('pt-BR');
Y.LIM = { milhao: 1, termo: 1, adivinha: 3 };
Y.lim = (id) => { if (S.lim.dia !== DIA()) S.lim = { dia: DIA() }; const max = Y.LIM[id], usados = S.lim[id] || 0; const m = new Date(); m.setHours(24, 0, 0, 0); return { max, usados, resta: max - usados, volta: m - Date.now() }; };
Y.gastaLim = (id) => { Y.lim(id); S.lim[id] = (S.lim[id] || 0) + 1; save(); };
Y.relogio = (ms) => { const t = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map((n) => String(n).padStart(2, '0')).join(':'); };
// tela de "volta amanhã" com contador
Y.cooldown = (id) => ({ html: `<div class="cool"><div class="huge">⏳</div><b>Você já jogou hoje</b><p class="sec">${Y.LIM[id] > 1 ? `Foram ${Y.LIM[id]} de ${Y.LIM[id]} partidas.` : 'É 1 partida por dia.'} Volta em:</p><div class="clock num" id="cdclk">${Y.relogio(Y.lim(id).volta)}</div></div>`,
  boot: () => { const t = setInterval(() => { const e = $('#cdclk'); if (!e) return clearInterval(t); e.textContent = Y.relogio(Y.lim(id).volta); }, 1000); Y.ao.fecha = () => clearInterval(t); } });
// aviso em vermelho antes de sair no meio
Y.guardaSaida = (id, emJogo) => { let avisou = false;
  Y.ao.sair = () => { if (!emJogo()) return true; if (avisou) { Y.aviso(''); return true; } avisou = true; const l = Y.lim(id);
    Y.aviso(Y.LIM[id] > 1 ? `⚠️ Você já usou ${l.usados} de ${l.max} partidas hoje (esta conta). Sobram ${l.resta}. Toque no ✕ de novo pra sair.` : '⚠️ Se sair agora, só poderá jogar de novo amanhã. Toque no ✕ de novo pra sair.');
    clearTimeout(Y._avt); Y._avt = setTimeout(() => { avisou = false; Y.aviso(''); }, 5000); return false; }; };

// ================== mochilinha dentro dos jogos ==================
const APOSTA_IT = ['trevo', 'amuleto', 'curativo'];
Y.BAG = {
  moeda: APOSTA_IT, jokenpo: APOSTA_IT, slots: APOSTA_IT, corrida: APOSTA_IT, minas: APOSTA_IT, foguete: APOSTA_IT, mm: APOSTA_IT, poker: APOSTA_IT, velha: APOSTA_IT,
  dado: ['dado', ...APOSTA_IT], roleta: ['dado', ...APOSTA_IT], blackjack: ['carta', ...APOSTA_IT],
  quiz: ['mira', 'lupa', 'amuleto'], milhao: ['lupa', 'amuleto'], forca: ['dica', 'amuleto'], termo: ['dica', 'amuleto'], adivinha: ['amuleto'],
  embaralha: ['bala', 'amuleto'], embaralha2: ['bala', 'amuleto'], conta: ['bala', 'amuleto'], conta2: ['bala', 'amuleto'], sequencia: ['bala', 'amuleto'], emoji: ['bala', 'amuleto'], bandeira: ['bala', 'amuleto'], capital: ['bala', 'amuleto'], digita: ['bala', 'amuleto'],
  'd:dado': ['dado'], 'd:quiz': ['mira', 'lupa'], 'd:forca': ['dica'], 'd:termo': ['dica'], 'd:blackjack': ['carta'],
};
// itens: { k: função que aplica na hora } (o jogo registra em Y.ao.itens ou no desafio)
Y.bag = (id, alvo, acoes) => { const box = alvo || $('#bagbox'); if (!box) return;
  const lista = (Y.BAG[id] || []).filter((k) => Y.tem(k));
  if (!lista.length) { box.innerHTML = ''; return; }
  const R = 96, n = lista.length, ang = (i) => (n === 1 ? 225 : 180 + (90 * i) / (n - 1)) * Math.PI / 180;
  box.innerHTML = `<div class="bag" tabindex="-1"><div class="ring"></div>${lista.map((k, i) => { const it = Y.ITENS[k]; return `<button class="bi press" data-bi="${k}" style="--x:${Math.round(Math.cos(ang(i)) * R)}px;--y:${Math.round(Math.sin(ang(i)) * R)}px" aria-label="${it[1]}"><span>${it[0]}</span><i class="num">${S.inv[k]}</i><span class="tip"><b>${it[1]}</b>${it[4]}<small>Você tem ${S.inv[k]}</small></span></button>`; }).join('')}<button class="bagbtn press" aria-label="Mochila">🎒</button></div>`;
  const bag = $('.bag', box), abre = (on) => bag.classList.toggle('on', on);
  let tf; bag.onmouseenter = () => { clearTimeout(tf); abre(true); }; bag.onmouseleave = () => { clearTimeout(tf); tf = setTimeout(() => abre(false), 220); };
  $('.bagbtn', bag).onclick = (e) => { e.stopPropagation(); abre(!bag.classList.contains('on')); };
  $$('[data-bi]', bag).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const k = b.dataset.bi, f = (acoes || Y.ao?.itens || {})[k];
    if (f) f(); else Y.usar(k);
    setTimeout(() => { Y.bag(id, alvo, acoes); const nb = $('.bag', box); if (nb && nb.matches(':hover')) nb.classList.add('on'); }, 60); }));
};

// ================== aviso no meio da tela (sim / não) ==================
Y.confirma = ({ tit, html, sim = 'Confirmar', nao = 'Cancelar', cor = '', simOff = '' }) => new Promise((res) => {
  const m = document.createElement('div'); m.className = 'modal ' + cor;
  m.innerHTML = `<div class="mbox" role="alertdialog" aria-modal="true"><b class="mt">${tit}</b>${html}${nao ? `<div class="two">${simOff ? `<button class="go press off" disabled>${simOff}</button>` : `<button class="go press" data-r="1">${sim}</button>`}<button class="go alt press" data-r="0">${nao}</button></div>` : `<button class="go press" data-r="1">${sim}</button>`}</div>`;
  document.body.appendChild(m); requestAnimationFrame(() => m.classList.add('on'));
  const fim = (v) => { m.classList.remove('on'); setTimeout(() => m.remove(), 220); res(v); };
  m.onclick = (e) => { const b = e.target.closest('[data-r]'); if (b) fim(b.dataset.r === '1'); else if (e.target === m) fim(false); };
});
}
