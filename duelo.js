// ================== desafios: escolher adversários, arena com VS e os jogos do zap ==================
{
const { $, $$, rnd, pick, shuffle, fmt, esc, S, save, toast, EU } = Y;
const DJ = { moeda: ['🪙', 'Cara ou coroa'], dado: ['🎲', 'Dado'], jokenpo: ['✊', 'Jokenpô'], corrida: ['🐎', 'Corrida'], minas: ['💣', 'Campo minado'], mm: ['🃏', 'Maior ou menor'], poker: ['♠️', 'Pôquer'], blackjack: ['🂡', 'Blackjack'], velha: ['⭕', 'Jogo da velha'], quiz: ['❓', 'Quiz'], forca: ['🪢', 'Forca'], adivinha: ['🔢', 'Adivinha'], rapidez: ['⚡', 'Rapidez'], rr: ['🔫', 'Roleta russa'] };
const MIN3 = ['rr'];
const SO2 = ['moeda', 'jokenpo', 'velha'];
Y.DJ = DJ;

const wait = (ms) => Y.espera2(ms);

// ---------- dado 3D (também usado no dado normal) ----------
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const FACE = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
Y.dieHTML = (id = '') => `<div class="die3" ${id ? `id="${id}"` : ''}>${[1, 2, 3, 4, 5, 6].map((n) => `<div class="f f${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n].includes(i) ? 'p' : ''}"></i>`).join('')}</div>`).join('')}</div>`;
Y.rola = (el, n) => { const k = (+(el.dataset.k || 0)) + 1; el.dataset.k = k; const [x, y] = FACE[n]; el.classList.remove('roll'); void el.offsetWidth; el.classList.add('roll'); el.style.transform = `rotateX(${x + 720 * k + rnd(-6, 6)}deg) rotateY(${y + 720 * k + rnd(-6, 6)}deg)`; };

// ---------- tela de escolher o desafio ----------
// quem divide o dinheiro de um lado: alguém de grupo divide com o time dele
Y.rateioDe = (id) => { const g = Y.grupoDe(id); return g ? [...g.membros] : [id]; };
const cabe = (l, v) => (l.rateio || l.membros).find((m) => (m === EU ? S.saldo : S.bots[m] || 0) < v / (l.rateio || l.membros).length);
Y.jogo('desafio', { em: '⚔️', nome: 'Desafiar', tag: '', tela: () => {
  const mg = Y.meuGrupo(), lider = mg && mg.lider === EU && mg.membros.length > 1;
  const jog = Object.keys(S.bots).filter((b) => !mg || !mg.membros.includes(b)), grupos = S.grupos.filter((g) => g !== mg);
  if (!jog.length && !grupos.length) return { html: '<div class="box vazio" style="margin-top:12px"><em>⚔️</em><b>Desafio entre amigos chega logo</b><small>O ranking, o pix e o roubo já funcionam com a galera de verdade. Os desafios na arena e os grupos são a próxima parte. Enquanto isso, desafie a Yuki nos jogos!</small></div>' };
  return { html: `
    ${lider ? `<p class="lbl">Jogar como</p><div class="two"><button class="chip press on" data-como="eu">🧍 Sozinho</button><button class="chip press" data-como="grupo">👯 ${esc(mg.nome)}</button></div><p class="sec" style="margin-top:6px" id="dcomo"></p>` : ''}
    ${mg && mg.membros.length > 1 && !lider ? `<p class="sec" style="margin-top:8px">👯 Você está no "${esc(mg.nome)}": o que ganhar ou perder no desafio divide com o time. Só o líder (${esc(Y.nome(mg.lider))}) desafia pelo grupo.</p>` : ''}
    <p class="lbl">Contra quem? (pode escolher vários)</p>
    <p class="sec" style="margin:0 0 6px">🧍 Jogadores</p>
    <div class="pick">${jog.map((b) => { const g = Y.grupoDe(b); return `<button class="press" data-sel="p:${b}">${Y.pfp(b, 48)}${b}<small class="num">${g ? '👯 ' + esc(g.nome) : '🪙 ' + fmt(S.bots[b])}</small></button>`; }).join('')}</div>
    <p class="sec" style="margin:12px 0 6px">👯 Grupos (o líder aceita pelo time)</p>
    <div class="pick g">${grupos.map((g) => `<button class="press" data-sel="g:${g.id}"><span class="pstack">${g.membros.slice(0, 3).map((m) => Y.pfp(m, 34)).join('')}</span><span>${esc(g.nome)}<small style="display:block">${g.membros.length} ${g.membros.length === 1 ? 'pessoa' : 'pessoas'} · líder ${esc(Y.nome(g.lider))}</small></span></button>`).join('') || '<p class="sec">Nenhum grupo pra desafiar.</p>'}</div>
    <p class="lbl">Qual jogo?</p><div class="games">${Object.entries(DJ).map(([k, [e, n]]) => `<button class="press" data-j="${k}"><em>${e}</em>${n}</button>`).join('')}</div>
    <div id="dmodo" hidden><p class="lbl">Modo do dado</p><div class="two"><button class="chip press on" data-modo="maior">⬆️ Maior número</button><button class="chip press" data-modo="exato">🎯 Acertar o número</button></div></div><p class="sec" id="dnota" style="margin-top:6px"></p>
    ${Y.apostaBox('Quanto cada lado aposta?')}
    <p class="sec num" id="dpote" style="margin-top:8px"></p>
    <button class="go press" id="dgo">⚔️ Desafiar</button>`,
    boot: () => { const sel = new Set(); let como = 'eu', jogo = 'moeda', modo = 'maior'; const el = Y.sheetEl;
      const ladoDe = (k) => { if (k.startsWith('p:')) { const b = k.slice(2); return { membros: [b], nome: b, rateio: Y.rateioDe(b) }; } const g = S.grupos.find((x) => x.id === k.slice(2)); return { membros: [...g.membros], nome: g.nome, rateio: [...g.membros], grupo: g.id, lider: g.lider }; };
      const pinta = () => {
        const time = como === 'grupo' || [...sel].some((k) => k.startsWith('g:') && ladoDe(k).membros.length > 1), n = sel.size + 1;
        $$('[data-sel]', el).forEach((b) => b.classList.toggle('on', sel.has(b.dataset.sel)));
        $$('[data-como]', el).forEach((b) => b.classList.toggle('on', b.dataset.como === como));
        if ($('#dcomo')) $('#dcomo').textContent = como === 'grupo' ? '👑 Todo mundo do time recebe uma notificação: quem aceitar joga e divide. Quem recusar fica de fora.' : '';
        $$('[data-j]', el).forEach((b) => { const k = b.dataset.j; b.hidden = (SO2.includes(k) && n > 2) || (MIN3.includes(k) && n < 3); b.classList.toggle('on', k === jogo); });
        if ($(`[data-j="${jogo}"]`, el).hidden) { jogo = 'moeda'; $$('[data-j]', el).forEach((b) => b.classList.toggle('on', b.dataset.j === jogo)); }
        $('#dnota').textContent = n > 2 ? '🪙 Moeda, ✊ jokenpô e ⭕ velha só dá pra jogar 1 contra 1 (ou grupo contra grupo).' : n === 2 ? '🔫 Roleta russa precisa de 3 lados ou mais.' : time ? '👯 No time: quem decide é a votação (todo mundo tem que concordar) e, nos jogos de vez, os integrantes revezam.' : ''; $('#dmodo').hidden = jogo !== 'dado'; $$('[data-modo]', el).forEach((b) => b.classList.toggle('on', b.dataset.modo === modo));
        $('#dpote').textContent = sel.size ? `🏆 Pote: ${fmt(Y.aposta() * n)} (${n} lados × ${fmt(Y.aposta())}) · quem ganhar leva tudo` : 'Escolha pelo menos um adversário';
      };
      $$('[data-sel]', el).forEach((b) => (b.onclick = () => { const k = b.dataset.sel; if (sel.has(k)) sel.delete(k); else { sel.add(k);
        // não dá pra desafiar a pessoa e o grupo dela juntos
        if (k.startsWith('p:')) { const g = Y.grupoDe(k.slice(2)); if (g && sel.delete('g:' + g.id)) toast(`Tirei o grupo ${g.nome}: ${k.slice(2)} joga sozinho(a)`); }
        else { const g = S.grupos.find((x) => x.id === k.slice(2)); g.membros.forEach((m) => { if (sel.delete('p:' + m)) toast(`${m} entra pelo grupo ${g.nome}`); }); } } pinta(); }));
      $$('[data-como]', el).forEach((b) => (b.onclick = () => { como = b.dataset.como; pinta(); }));
      $$('[data-j]', el).forEach((b) => (b.onclick = () => { jogo = b.dataset.j; pinta(); }));
      $$('[data-modo]', el).forEach((b) => (b.onclick = () => { modo = b.dataset.modo; pinta(); }));
      el.addEventListener('input', pinta); el.addEventListener('click', (e) => { if (e.target.closest('[data-bv]')) setTimeout(pinta); });
      pinta();
      $('#dgo').onclick = async () => {
        if (!sel.size) return toast('Escolha contra quem');
        const v = Y.aposta(); if (!(v > 0)) return toast('✍️ Escolha quanto apostar');
        let eu = como === 'grupo' ? { eu: true, membros: [...mg.membros], nome: mg.nome, time: true } : { eu: true, membros: [EU], nome: Y.nome(EU), rateio: Y.rateioDe(EU) };
        if (S.saldo < v / (eu.rateio || eu.membros).length) return toast('💸 Saldo insuficiente');
        let outros = [...sel].map(ladoDe);
        for (const l of outros) { const liso = cabe(l, v); if (liso) return Y.confirma({ tit: '💸 Sem dinheiro', html: `<p class="sec" style="margin:8px 0"><b>${esc(liso)}</b> não tem dinheiro pra uma aposta de ${fmt(v)}${l.membros.length > 1 ? ` (cada um do ${esc(l.nome)} paga ${fmt(v / (l.rateio || l.membros).length)})` : ''}. Tente um valor menor.</p>`, sim: 'Ok', nao: null }); }
        Y.fecha(); Y.desafiar({ jogo, v, modo, eu, outros, timeTodo: eu.time ? mg.membros.filter((m) => m !== EU) : [] });
      }; } }; } });

// ---------- sala de espera: você já entra na arena e quem aceita aparece ----------
Y.desafiar = async ({ jogo, v, modo, eu, outros, timeTodo }) => {
  const plW = (l, k, s) => `<div class="pl wait" data-w="${k}"><div class="pstack">${l.membros.slice(0, 3).map((m) => Y.pfp(m, l.membros.length > 1 ? Math.round(s * 0.78) : s)).join('')}</div><b>${esc(l.nome)}</b><small>${l.grupo ? `⏳ líder ${esc(Y.nome(l.lider))} vendo…` : '⏳ vendo o convite…'}</small></div>`;
  arena.innerHTML = `<div class="ahead"><b>${DJ[jogo][0]} ${DJ[jogo][1]}</b><span class="pot num">🪙 ${fmt(v)} cada</span></div>
    <div class="side top">${outros.map((l, k) => plW(l, k, outros.length > 3 ? 54 : 70)).join('')}</div>
    <div class="amid"><div class="msg">Esperando os jogadores…</div><p class="sub">Quem aceitar aparece aqui. Se não der gente suficiente, todo mundo volta.</p></div>
    <div class="side bot"><div class="pl"><div class="pstack">${Y.pfp(EU, 70)}${timeTodo.map((m) => `<span class="tw" data-t="${m}">${Y.pfp(m, 54)}</span>`).join('')}</div><b>${esc(eu.time ? eu.nome : Y.nome(EU))}</b><small>${timeTodo.length ? '👯 chamando o time…' : 'você'}</small></div></div>`;
  Y.golpe(); arena.classList.add('on'); document.body.style.overflow = 'hidden';
  $$('.tw', arena).forEach((e) => (e.style.opacity = '.35'));
  const part = [EU];
  for (const m of timeTodo) { await wait(rnd(450, 900)); const ok = Math.random() < 0.72 && (S.bots[m] || 0) >= v / (timeTodo.length + 1); const e = $(`.tw[data-t="${CSS.escape(m)}"]`, arena); if (ok) { part.push(m); e.style.opacity = '1'; e.classList.add('chegou'); } else e.remove(); toast(ok ? `👯 ${m} vai jogar` : `${m} não vai`); }
  const fica = [];
  for (let k = 0; k < outros.length; k++) { await wait(rnd(600, 1300)); const l = outros[k], ok = Math.random() < (l.grupo ? 0.82 : 0.9), p = $(`[data-w="${k}"]`, arena);
    if (ok) { fica.push(l); p.classList.remove('wait'); p.classList.add('chegou'); $('small', p).textContent = l.grupo ? '✓ líder aceitou · grupo avisado' : '✓ entrou'; }
    else { $('small', p).textContent = l.grupo ? '✕ o líder recusou' : '✕ recusou'; setTimeout(() => p.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.6)' }], { duration: 400, fill: 'forwards' }), 600); } }
  await wait(900);
  if (eu.time) eu = { ...eu, membros: part, rateio: part, nome: part.length > 1 ? eu.nome : Y.nome(EU), time: part.length > 1 };
  const n = fica.length + 1, falta = !fica.length ? 'Ninguém aceitou o desafio.' : SO2.includes(jogo) && n !== 2 ? `${DJ[jogo][1]} só dá pra jogar com 2 lados.` : MIN3.includes(jogo) && n < 3 ? `Só ${fica.map((l) => l.nome).join(' e ')} aceitou. A roleta russa precisa de pelo menos 3 lados.` : '';
  if (falta) { await Y.confirma({ tit: '😕 Desafio cancelado', html: `<p class="sec" style="margin:8px 0">${esc(falta)} Ninguém pagou nada.</p>`, sim: 'Ok', nao: null }); return sair(); }
  Y.duelo({ jogo, v, modo, lados: [eu, ...fica] });
};
// ---------- arena ----------
const arena = $('#arena');
let A = null;
Y.duelo = (cfg) => {
  const L = cfg.lados.map((l) => ({ ...l })), N = L.length, v = cfg.v, pote = v * N;
  // cada lado paga a aposta (no grupo, divide entre os membros)
  L.forEach((l) => { if (!l.rateio) l.rateio = l.membros; cobra(l, -v); });
  S.duelVivo = { v, jogo: cfg.jogo, lados: L.map(({ membros, rateio, nome }) => ({ membros, rateio, nome })) }; save();
  const big = N > 3 ? 54 : 70;
  const plHTML = (l, i, s) => `<div class="pl" data-i="${i}"><div class="pstack">${l.membros.slice(0, 3).map((m) => Y.pfp(m, l.membros.length > 1 ? Math.round(s * 0.78) : s, { crown: l.membros.length > 1 && (S.grupos.find((g) => g.membros.includes(m))?.lider === m) })).join('')}</div><b>${esc(l.eu && !l.time ? Y.nome(EU) : l.nome)}</b>${(l.rateio || l.membros).length > 1 && l.membros.length === 1 ? `<span class="pill" style="font-size:11px">👯 divide com ${(l.rateio.length - 1)}</span>` : ''}<span class="sc num"></span><small></small></div>`;
  arena.innerHTML = `<div class="ahead"><b>${DJ[cfg.jogo][0]} ${DJ[cfg.jogo][1]}</b><span class="pot num">🏆 ${fmt(pote)}</span></div>
    <div class="side top in-top">${L.slice(1).map((l, i) => plHTML(l, i + 1, big)).join('')}</div>
    <div class="atimer" id="atimer"></div><div class="amid" id="amid"></div>
    <div class="side bot in-bot">${plHTML(L[0], 0, 82)}</div><div id="abag"></div>
    <div class="vs"><div class="smoke"></div><div class="cut"></div><div class="t">VS</div>${Array.from({ length: 26 }, () => `<i style="left:${rnd(35, 65)}%;top:${rnd(40, 60)}%;--dx:${rnd(-180, 180)}px;--dy:${rnd(-220, 120)}px;animation-delay:${(0.3 + Math.random() * 0.4).toFixed(2)}s"></i>`).join('')}</div>`;
  Y.golpe(); arena.classList.add('on'); document.body.style.overflow = 'hidden';
  const me = { vivo: true, L, N, cfg, rounds: [] };
  A = me;
  const pl = (i) => $(`.pl[data-i="${i}"]`, arena);
  Object.assign(me, {
    mid: (h) => { const m = $('#amid'); m.innerHTML = h; return m; },
    st: (i, t) => { const p = pl(i); if (p) $('small', p).innerHTML = t; },
    sc: (i, t) => { const p = pl(i); if (p) $('.sc', p).textContent = t; },
    turn: (i) => $$('.pl', arena).forEach((p) => p.classList.toggle('turn', +p.dataset.i === i)),
    out: (i) => { const p = pl(i); if (p) p.classList.add('out'); },
    nome: (i) => (L[i].eu && !L[i].time ? Y.nome(EU) : L[i].nome),
    wait,
    minha: (on) => { me.prazo = on ? Date.now() + 30e3 : 0; },
    clique: (sel) => new Promise((res) => { me._res = res; me.minha(true); $$(sel, arena).forEach((b) => (b.onclick = () => { $$(sel, arena).forEach((x) => (x.disabled = true)); b.classList.add('sel'); me._res = null; me.minha(false); res(b); })); }),
    vm: L.map(() => 0),
    membro: (i) => { const m = L[i].membros; return m[me.vm[i]++ % m.length]; },
    escolha: (sel) => { me.minha(true); return escolhaTime(me, sel).then((v) => { me.minha(false); return v; }); },
    itens: {}, bag: () => Y.bag('d:' + cfg.jogo, $('#abag', arena), me.itens),
    acaba: (r) => fim(me, r),
  });
  me.vigia = setInterval(() => { if (!me.vivo) return clearInterval(me.vigia); const t = $('#atimer', arena); if (!me.prazo || Y.pausado) { if (Y.pausado && me.prazo) me.prazo += 500; if (t) t.className = 'atimer'; return; }
    const r = me.prazo - Date.now(); if (t) { t.textContent = `⏳ ${Math.ceil(r / 1000)} s pra você jogar`; t.className = 'atimer' + (r < 15e3 ? ' on' : '') + (r < 6e3 ? ' urg' : ''); } if (r <= 0) abandona(me, 'Você ficou 30 s sem jogar.'); }, 500);
  arena.addEventListener('pointerdown', () => { if (me.prazo) me.prazo = Date.now() + 30e3; });
  setTimeout(() => { $('.vs', arena)?.remove(); if (me.vivo) { JOGOS[cfg.jogo](me); me.bag(); } }, 2250);
};
// no time, a escolha é votada: todo mundo tem que concordar (alguém cede)
function escolhaTime(me, sel) {
  const box = $(sel, arena), btns = $$('[data-v]', box), time = me.L[0].membros.filter((m) => m !== EU);
  if (!time.length) return new Promise((res) => btns.forEach((b) => (b.onclick = () => { btns.forEach((x) => (x.disabled = true)); b.classList.add('sel'); res(b.dataset.v); })));
  const votos = {}, vals = btns.map((b) => b.dataset.v), cedeu = new Set(); let feito = false;
  box.insertAdjacentHTML('afterend', '<p class="sub vtxt">🗳️ Votação do time (10 s): todo mundo tem que escolher igual, senão vale a maioria</p>');
  return new Promise((res) => {
    const pinta = () => btns.forEach((b) => { let v = b.querySelector('.vt'); if (!v) { v = document.createElement('span'); v.className = 'vt'; b.appendChild(v); } v.innerHTML = Object.keys(votos).filter((m) => votos[m] === b.dataset.v).map((m) => Y.pfp(m, 20)).join(''); b.classList.toggle('sel', votos[EU] === b.dataset.v); });
    const confere = () => { const t = [EU, ...time].map((m) => votos[m]); if (!feito && t.every((x) => x != null && x === t[0])) { feito = true; btns.forEach((x) => (x.disabled = true)); $('.vtxt', arena)?.remove(); toast('🗳️ O time concordou!'); setTimeout(() => res(t[0]), 500); } };
    const cede = () => { if (votos[EU] == null) return; time.forEach((m) => { if (votos[m] != null && votos[m] !== votos[EU] && !cedeu.has(m)) { cedeu.add(m); wait(rnd(1300, 3000)).then(() => { if (feito || votos[m] === votos[EU]) return; votos[m] = votos[EU]; toast(`🗳️ ${m} cedeu e votou junto com você`); pinta(); confere(); cedeu.delete(m); }); } }); };
    time.forEach((m) => wait(rnd(700, 2400)).then(() => { if (feito) return; votos[m] = votos[EU] && Math.random() < 0.6 ? votos[EU] : pick(vals); pinta(); confere(); cede(); }));
    btns.forEach((b) => (b.onclick = () => { if (feito) return; votos[EU] = b.dataset.v; pinta(); confere(); cede(); }));
    // no máximo 10 s: vale a maioria; empate = o líder decide
    wait(10e3).then(() => { if (feito) return; const cont = {}; Object.values(votos).forEach((x) => (cont[x] = (cont[x] || 0) + 1)); const mx = Math.max(0, ...Object.values(cont)), tops = Object.keys(cont).filter((x) => cont[x] === mx);
      const lider = Y.meuGrupo()?.lider, esc2 = tops.length === 1 ? tops[0] : votos[lider] && tops.includes(votos[lider]) ? votos[lider] : votos[EU] && tops.includes(votos[EU]) ? votos[EU] : tops[0] || pick(vals);
      feito = true; btns.forEach((x) => (x.disabled = true)); $('.vtxt', arena)?.remove(); toast(tops.length > 1 ? `🗳️ Empate! O líder decidiu` : '🗳️ Acabou o tempo: valeu a maioria'); setTimeout(() => res(esc2), 500); });
  });
}
// saiu do desafio (30 s sem jogar ou fechou o app): 1v1 devolve pra todos · 3+ sozinho perde · no time, o time continua
function regraSaida(L, v, paga1) { const meu = L[0], time = meu.membros.length > 1;
  if (time) { meu.membros = meu.membros.filter((m) => m !== EU); meu.rateio = (meu.rateio || meu.membros).filter((m) => m !== EU); paga1([rnd(0, L.length - 1)]); return 'Você saiu e o seu time continuou sem você. O que você apostou ficou com o time.'; }
  if (L.length === 2) { paga1([]); return 'Todo mundo recebeu a aposta de volta.'; }
  paga1([rnd(1, L.length - 1)]); return 'Você perdeu a aposta e o desafio continuou entre os outros.'; }
function abandona(me, motivo) { if (!me.vivo) return; me.vivo = false; clearInterval(me.vigia); delete S.duelVivo; save();
  const msg = regraSaida(me.L, me.cfg.v, (win) => paga(me, win)); sair();
  Y.confirma({ tit: '⏳ Você saiu do desafio', html: `<p class="sec" style="margin:8px 0">${motivo} ${msg}</p>`, sim: 'Ok', nao: null }); }
// abriu o app de novo depois de fechar no meio de um desafio
setTimeout(() => { if (!S.duelVivo) return; const d = S.duelVivo; delete S.duelVivo; const L = d.lados; L[0].eu = true;
  const msg = regraSaida(L, d.v, (win) => { if (!win.length) win = L.map((_, i) => i); const parte = d.v * L.length / win.length; win.forEach((i) => cobra(L[i], parte)); });
  save(); setTimeout(() => Y.notifica({ tipo: 'info', cor: 'desafio', tit: '⚔️ Você saiu de um desafio', txt: `Fechou o app no meio de ${DJ[d.jogo]?.[1] || 'um desafio'}. ${msg}` }), 1800); }, 0);
const sair = () => { if (A) A.vivo = false; Y.golpe(); setTimeout(() => { arena.classList.remove('on'); arena.innerHTML = ''; if (!$('#mesa').classList.contains('on')) document.body.style.overflow = ''; Y.render(); }, 250); };
const cobra = (l, val) => { const r = l.rateio || l.membros, per = val / r.length; r.forEach((id) => { if (id === EU) Y.mexe(Math.round(per), { pessoal: true }); else S.bots[id] = Math.max(0, (S.bots[id] || 0) + per); }); save(); };
const paga = (me, win) => { const { L, cfg } = me, pote = cfg.v * L.length;
  if (!win.length) win = L.map((_, i) => i); // ninguém ganhou: devolve
  const parte = pote / win.length;
  win.forEach((i) => cobra(L[i], parte));
  return parte; };
const fim = (me, r) => {
  if (!me.vivo) return; me.vivo = false; me.turn(-1); clearInterval(me.vigia); delete S.duelVivo;
  const { L, cfg } = me, win = r.win || [], todos = !win.length || win.length === L.length, ganhei = !todos && win.includes(0), parte = paga(me, win);
  const nr = (L[0].rateio || L[0].membros).length, meu = Math.round(parte / nr), aposta = cfg.v / nr;
  S.st.apostas++; if (ganhei) { S.st.ganho += meu - aposta; S.st.maior = Math.max(S.st.maior, meu - aposta); } else if (!todos) S.st.perdido += aposta; save();
  if (ganhei) { S.st.desafios++; S.vit.desafio = (S.vit.desafio || 0) + 1; if (S.st.desafios >= 10) Y.ganhaTit('raposa'); save(); setTimeout(() => Y.chuva(34), 250); }
  const ttl = todos ? 'Empate' : ganhei ? (win.length > 1 ? 'Dividiu!' : 'Vitória!') : 'Derrota';
  const premio = todos ? 'Todo mundo recebeu a aposta de volta' : ganhei ? `+${fmt(meu - aposta)} pra você${nr > 1 ? ` (o pote foi dividido entre ${nr} do time)` : ''}` : `-${fmt(aposta)}${nr > 1 ? ` pra você (perda dividida entre ${nr} do time)` : ''}`;
  const vencedores = todos ? '' : win.map((i) => me.nome(i)).join(' e ');
  const box = document.createElement('div'); box.className = 'result';
  box.innerHTML = `<div class="ttl ${ganhei ? 'win' : todos ? '' : 'lose'}">${ttl}</div>
    <div class="card2">${r.placar ? `<div class="score num">${r.placar}</div>` : ''}<p class="sub" style="text-align:center;color:var(--soft);margin:6px 0">${vencedores ? `🏆 ${esc(vencedores)} ${win.length > 1 ? 'levaram' : 'levou'} o pote de ${fmt(cfg.v * L.length)}` : 'Ninguém levou o pote'}</p>
      <p class="res ${ganhei ? 'win' : todos ? '' : 'lose'} num" style="margin:4px 0">${premio}</p>
      ${me.rounds.length ? `<div class="rounds">${me.rounds.map((x) => `<div><span class="ck ${x[0] === null ? 'e' : x[0] ? 'y' : 'n'}">${x[0] === null ? '–' : x[0] ? '✓' : '✕'}</span><b>${esc(x[1])}</b><span class="ck ${x[2] === null ? 'e' : x[2] ? 'y' : 'n'}">${x[2] === null ? '–' : x[2] ? '✓' : '✕'}</span></div>`).join('')}</div>` : ''}
      ${r.extra || ''}</div>
    <div class="two" style="width:100%"><button class="go press" id="rev">🔁 Revanche</button><button class="go alt press" id="volta">Voltar</button></div>`;
  setTimeout(() => { arena.appendChild(box);
    $('#volta', box).onclick = sair;
    $('#rev', box).onclick = () => { const liso = L.map((l) => cabe(l, cfg.v)).find(Boolean); if (liso) return toast(`💸 ${liso === EU ? 'Você' : liso} ficou sem saldo pra revanche`);
      Y.duelo({ ...cfg, lados: L.map(({ eu, membros, nome, time, rateio, grupo, lider }) => ({ eu, membros, nome, time, rateio, grupo, lider })) }); }; }, 900);
};

// ---------- os jogos ----------
const ord = (me) => me.L.map((_, i) => i);
const vivosDe = (me, set) => ord(me).filter((i) => set.has(i));
const pfpLado = (me, i, s = 30) => `<span class="pstack">${me.L[i].membros.slice(0, 3).map((m) => Y.pfp(m, s)).join('')}</span>`;
const prox = (lista, atual) => lista[(lista.indexOf(atual) + 1) % lista.length];
const dieMini = (n) => '⚀⚁⚂⚃⚄⚅'[n - 1];
const placar2 = (p) => `<span>${p[0]}</span><span>:</span><span>${p[1]}</span>`;
const PIPS2 = (n) => n;
const JOGOS = {
  // 🪙 só 2 lados · melhor de 3 · quem escolhe vai alternando (o primeiro é sorteado)
  async moeda(me) {
    const p = [0, 0], ini = rnd(0, 1); ord(me).forEach((i) => me.sc(i, 0));
    for (let r = 0; me.vivo; r++) {
      const quem = (ini + r) % 2;
      me.mid(`<p class="sub">Rodada ${r + 1} · melhor de 3</p><div class="msg">${quem === 0 ? 'Você escolhe o lado' : `${esc(me.nome(quem))} escolhe…`}</div><div class="coin3" id="cn"><div>🙂</div><div>👑</div></div><div class="two" id="opc">${quem === 0 ? '<button class="go press" data-v="cara">🙂 Cara</button><button class="go press" data-v="coroa">👑 Coroa</button>' : ''}</div>`);
      me.turn(quem);
      const lado = quem === 0 ? await me.escolha('#opc') : (await wait(rnd(900, 1500)), pick(['cara', 'coroa']));
      if (!me.vivo) return; const outro = lado === 'cara' ? 'coroa' : 'cara';
      me.st(quem, lado === 'cara' ? '🙂 Cara' : '👑 Coroa'); me.st(1 - quem, outro === 'cara' ? '🙂 Cara' : '👑 Coroa');
      $('#opc').innerHTML = ''; $('.msg', arena).textContent = 'Girando…';
      const deu = Math.random() < 0.5 ? 'cara' : 'coroa';
      $('#cn').animate([{ transform: 'rotateY(0) translateY(0)' }, { transform: `rotateY(${900 + (deu === 'coroa' ? 90 : 0)}deg) translateY(-90px)`, offset: 0.5 }, { transform: `rotateY(${1800 + (deu === 'coroa' ? 180 : 0)}deg) translateY(0)` }], { duration: 1600, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
      await wait(1700); if (!me.vivo) return;
      const w = (deu === lado) ? quem : 1 - quem; p[w]++; me.sc(0, p[0]); me.sc(1, p[1]);
      $('.msg', arena).textContent = `Deu ${deu}! Ponto pra ${me.nome(w)}`; me.rounds.push([w === 0, `Rodada ${r + 1}: ${deu}`, w === 1]);
      await wait(1300); if (p[w] === 2) return me.acaba({ win: [w], placar: placar2(p) });
    } },
  // 🎲 dois modos: maior número ou acertar o número exato
  async dado(me) {
    if (me.cfg.modo === 'exato') {
      for (let r = 1; me.vivo; r++) {
        const fila = shuffle(ord(me)), pal = {};
        for (const i of fila) { me.turn(i);
          me.mid(`<p class="sub">Rodada ${r} · só ganha quem acertar o número exato</p><div class="msg">${i === 0 ? 'Qual número vai cair?' : `${esc(me.nome(i))} está escolhendo…`}</div><div class="three" id="opc" style="grid-template-columns:repeat(6,minmax(0,1fr))">${i === 0 ? [1, 2, 3, 4, 5, 6].map((n) => `<button class="go press" data-v="${n}" style="font-size:30px">${dieMini(n)}</button>`).join('') : ''}</div><div class="reveal">${fila.filter((j) => pal[j]).map((j) => `<div>${pfpLado(me, j)}<b>${esc(me.nome(j))}</b><span style="font-size:24px">${dieMini(pal[j])}</span></div>`).join('')}</div>`);
          pal[i] = +(i === 0 ? await me.escolha('#opc') : (await wait(rnd(800, 1400)), rnd(1, 6))); if (!me.vivo) return; me.st(i, `aposta no ${pal[i]}`); }
        me.turn(-1); me.mid(`<div class="msg">Rolando…</div><div class="dice">${Y.dieHTML('dx')}</div>`);
        const n = S.flag.dadoProx && pal[0] ? (() => { delete S.flag.dadoProx; save(); return pal[0]; })() : rnd(1, 6);
        await wait(150); Y.rola($('#dx'), n); await wait(1300); if (!me.vivo) return;
        const win = ord(me).filter((i) => pal[i] === n); me.rounds.push([pal[0] === n, `Rodada ${r}: caiu ${n}`, null]);
        $('.msg', arena).textContent = win.length ? `Caiu ${n}! ${win.map((i) => me.nome(i)).join(' e ')} acertou!` : `Caiu ${n}! Ninguém acertou, rola de novo`;
        await wait(1600); if (win.length) return me.acaba({ win });
      }
    }
    let vivos = shuffle(ord(me)), r = 0;
    while (me.vivo) { r++; const res = {};
      for (const i of vivos) { me.turn(i); const membro = me.membro(i);
        me.mid(`<p class="sub">${r === 1 ? 'Maior número leva' : 'Desempate! Os outros só assistem'}</p><div class="msg">${membro === EU ? 'Sua vez de rolar!' : `Vez de ${esc(membro)}${me.L[i].membros.length > 1 ? ` (${esc(me.nome(i))})` : ''}`}</div><div class="dice">${Y.dieHTML('dx')}</div>${membro === EU ? '<button class="go press" id="rolar">🎲 Rolar</button>' : ''}<div class="reveal">${vivos.filter((j) => res[j]).map((j) => `<div>${pfpLado(me, j)}<b>${esc(me.nome(j))}</b><span style="font-size:24px">${dieMini(res[j])} ${res[j]}</span></div>`).join('')}</div>`);
        if (membro === EU) await me.clique('#rolar'); else await wait(rnd(800, 1300)); if (!me.vivo) return;
        res[i] = membro === EU && S.flag.dadoProx ? (() => { const z = S.flag.dadoProx; delete S.flag.dadoProx; save(); return z; })() : membro === EU ? Y.comSorte(() => rnd(1, 6), (z) => z >= 5) : rnd(1, 6);
        Y.rola($('#dx'), res[i]); await wait(1200); me.st(i, `🎲 ${res[i]}`); }
      const mx = Math.max(...vivos.map((i) => res[i])), top = vivos.filter((i) => res[i] === mx);
      me.rounds.push([vivos.includes(0) ? res[0] === mx : null, `Rodada ${r}: maior ${mx}`, null]);
      if (top.length > 1) { me.mid(`<div class="msg">Empate no ${mx}! Desempate entre ${top.map((i) => esc(me.nome(i))).join(' e ')}</div>`); vivos = shuffle(top); await wait(1500); continue; }
      return me.acaba({ win: top });
    } },
  // ✊ só 2 lados · quem fizer 3 pontos primeiro
  async jokenpo(me) {
    const p = [0, 0], E = { pedra: '✊', papel: '✋', tesoura: '✌️' }, K = Object.keys(E); ord(me).forEach((i) => me.sc(i, 0));
    for (let r = 1; me.vivo; r++) {
      me.mid(`<p class="sub">Rodada ${r} · quem fizer 3 ganha</p><div class="msg">Escolha!</div><div class="three" id="opc">${K.map((k) => `<button class="go press" data-v="${k}" style="font-size:34px">${E[k]}</button>`).join('')}</div>`);
      me.st(1, '🤔'); me.turn(0); const a = await me.escolha('#opc'); if (!me.vivo) return; const b = pick(K);
      me.mid(`<div style="display:flex;gap:40px;justify-content:center;font-size:84px" class="huge"><span>${E[a]}</span><span>${E[b]}</span></div><div class="msg" id="jm"></div>`);
      const w = a === b ? -1 : (K.indexOf(a) - K.indexOf(b) + 3) % 3 === 1 ? 0 : 1; if (w >= 0) p[w]++;
      me.sc(0, p[0]); me.sc(1, p[1]); me.st(0, E[a]); me.st(1, E[b]); $('#jm').textContent = w < 0 ? 'Empate!' : `Ponto pra ${me.nome(w)}`; me.rounds.push([w < 0 ? null : w === 0, `Rodada ${r}`, w < 0 ? null : w === 1]);
      await wait(1400); if (w >= 0 && p[w] === 3) return me.acaba({ win: [w], placar: placar2(p) });
    } },
  // 🐎 cada lado aposta num cavalo · só ganha quem acertar · ninguém acertou = nova corrida
  async corrida(me) {
    const C = ['🐎', '🦄', '🦓', '🐴', '🐂'];
    for (let r = 1; me.vivo; r++) {
      const pal = {};
      me.mid(`<p class="sub">Corrida ${r} · pode repetir cavalo</p><div class="msg">Em qual cavalo você aposta?</div><div class="games" id="opc" style="grid-template-columns:repeat(5,minmax(0,1fr))">${C.map((c, i) => `<button class="press" data-v="${i}"><em>${c}</em>${i + 1}</button>`).join('')}</div>`);
      ord(me).slice(1).forEach((i) => { me.st(i, '🤔'); wait(rnd(900, 2600)).then(() => { if (!me.vivo) return; pal[i] = rnd(0, 4); me.st(i, `${C[pal[i]]} ${pal[i] + 1}`); }); });
      pal[0] = +(await me.escolha('#opc')); if (!me.vivo) return; me.st(0, `${C[pal[0]]} ${pal[0] + 1}`);
      while (me.vivo && ord(me).some((i) => pal[i] == null)) await wait(200); if (!me.vivo) return;
      me.mid(`<div class="msg">Valendo!</div><div class="track">${C.map((c, i) => `<div class="lane ${pal[0] === i ? 'me' : ''}"><span id="h${i}">${c}</span><i>${i + 1} ${ord(me).filter((j) => pal[j] === i).map((j) => Y.pfp(me.L[j].membros[0], 20)).join('')}</i></div>`).join('')}</div>`);
      const pos = [0, 0, 0, 0, 0]; let venc = -1;
      while (venc < 0 && me.vivo) { await wait(90); pos.forEach((_, i) => (pos[i] += Math.random() * 3.2)); pos.forEach((x, i) => { const h = $('#h' + i); if (h) h.style.left = `calc(${Math.min(100, x)}% - ${Math.min(100, x) * 0.32}px)`; }); const mx = Math.max(...pos); if (mx >= 100) venc = pick(pos.map((x, i) => (x === mx ? i : -1)).filter((i) => i >= 0)); }
      if (!me.vivo) return;
      const win = ord(me).filter((i) => pal[i] === venc); me.rounds.push([pal[0] === venc, `Corrida ${r}: ganhou o ${venc + 1}`, null]);
      $('.msg', arena).textContent = win.length ? `${C[venc]} ${venc + 1} venceu!` : `${C[venc]} ${venc + 1} venceu… ninguém acertou, nova corrida!`;
      await wait(1600); if (win.length) return me.acaba({ win });
    } },
  // 💣 3 bombas, cada um clica na sua vez · bomba = fora · limpou tudo ou sobrou só um = ganha
  async minas(me) {
    const bombas = new Set(shuffle([...Array(25).keys()]).slice(0, 3)), aberto = new Set(), vivos = new Set(ord(me)); let vez = pick(ord(me));
    const falta = () => 25 - 3 - [...aberto].filter((c) => !bombas.has(c)).length;
    while (me.vivo) {
      if (vivos.size === 1) return me.acaba({ win: [...vivos] });
      me.turn(vez); const membro = me.membro(vez), eu = membro === EU;
      me.mid(`<div class="msg">${eu ? 'Sua vez! Escolha um quadrado' : `Vez de ${esc(membro)}${me.L[vez].membros.length > 1 ? ` (${esc(me.nome(vez))})` : ''}…`}</div><p class="sub">💎 faltam ${falta()} · 💣 ${[...bombas].filter((b) => !aberto.has(b)).length} escondidas</p><div class="mines">${[...Array(25).keys()].map((c) => `<button class="press ${aberto.has(c) ? (bombas.has(c) ? 'b' : 's') : ''}" data-v="${c}" ${aberto.has(c) || !eu ? 'disabled' : ''}>${aberto.has(c) ? (bombas.has(c) ? '💥' : '💎') : ''}</button>`).join('')}</div>`);
      const c = eu ? +(await me.clique('[data-v]:not([disabled])')).dataset.v : (await wait(rnd(800, 1500)), pick([...Array(25).keys()].filter((x) => !aberto.has(x))));
      if (!me.vivo) return; aberto.add(c);
      if (bombas.has(c)) { vivos.delete(vez); me.out(vez); me.st(vez, '💥 explodiu'); $('.msg', arena).textContent = `💥 ${membro} achou uma bomba!`; arena.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 280 }); await wait(1300); }
      else { me.st(vez, '💎 achou diamante'); if (!falta()) { me.mid(`<div class="msg">💎 ${esc(membro)} limpou o campo!</div>`); await wait(1300); return me.acaba({ win: [vez] }); } await wait(400); }
      const fila = ord(me).filter((i) => vivos.has(i) || i === vez); vez = prox(fila, vez); while (!vivos.has(vez)) vez = prox(ord(me), vez);
    } },
  // 🃏 maior ou menor na sua vez · errou = fora · o último que sobrar leva
  async mm(me) {
    const b = Y.baralho(); let carta = b.pop(); const vivos = new Set(ord(me)); let vez = pick(ord(me));
    while (me.vivo) {
      if (vivos.size === 1) return me.acaba({ win: [...vivos] });
      if (b.length < 3) b.push(...Y.baralho());
      me.turn(vez); const membro = me.membro(vez), eu = membro === EU;
      me.mid(`<div class="msg">${eu ? 'A próxima é maior ou menor?' : `Vez de ${esc(membro)}…`}</div><div class="hand" style="margin:10px 0">${Y.cartaHTML(carta, false, 'big')}${Y.cartaHTML(null, true, 'big')}</div>${eu ? '<div class="two" id="opc"><button class="go press" data-v="maior">⬆️ Maior</button><button class="go press" data-v="menor">⬇️ Menor</button></div>' : ''}`);
      const g = eu ? (await me.clique('#opc [data-v]')).dataset.v : (await wait(rnd(900, 1500)), carta.v <= 7 ? (Math.random() < 0.85 ? 'maior' : 'menor') : (Math.random() < 0.85 ? 'menor' : 'maior'));
      if (!me.vivo) return; const nova = b.pop();
      const ok = nova.v === carta.v ? null : (nova.v > carta.v) === (g === 'maior');
      me.mid(`<div class="msg">${ok === null ? 'Igual! Passa a vez' : ok ? `${esc(membro)} acertou!` : `${esc(membro)} errou e saiu!`}</div><div class="hand" style="margin:10px 0">${Y.cartaHTML(carta, false, 'big')}${Y.cartaHTML(nova, false, 'big')}</div>`);
      me.st(vez, `${g === 'maior' ? '⬆️' : '⬇️'} ${ok === false ? '✕ fora' : '✓'}`);
      if (ok === false) { vivos.delete(vez); me.out(vez); }
      carta = nova; await wait(1400);
      do { vez = prox(ord(me), vez); } while (!vivos.has(vez));
    } },
  // ♠️ cada pessoa na mesa joga a sua mão · melhor mão = 1 ponto · 3 pontos leva
  async poker(me) { return mesaDePontos(me, 'poker'); },
  async blackjack(me) { return mesaDePontos(me, 'blackjack'); },
  // ⭕ 1 contra 1 · no time, os integrantes revezam
  async velha(me) {
    const LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const ganha = (t, p) => LN.find((l) => l.every((i) => t[i] === p));
    me.st(0, '❌'); me.st(1, '⭕');
    for (let rod = 0; rod < 3 && me.vivo; rod++) {
      const t = Array(9).fill(''); let vez = rod % 2;
      while (me.vivo) { me.turn(vez); const membro = me.membro(vez), eu = membro === EU;
        me.mid(`<div class="msg">${eu ? 'Sua vez!' : `Vez de ${esc(membro)}…`}</div><div class="ttt">${t.map((c, i) => `<button class="press ${c === 'X' ? 'mx' : c === 'O' ? 'mo' : ''}" data-c="${i}" ${c || !eu ? 'disabled' : ''}>${c === 'X' ? '✕' : c === 'O' ? '○' : ''}</button>`).join('')}</div>${rod ? `<p class="sub">Rodada ${rod + 1} de 3</p>` : ''}`);
        const sim = vez === 0 ? 'X' : 'O', nao = vez === 0 ? 'O' : 'X';
        if (eu) { const b = await me.clique('[data-c]:not([disabled])'); if (!me.vivo) return; t[+b.dataset.c] = sim; }
        else { await wait(rnd(700, 1200)); if (!me.vivo) return; const livres = t.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0), tenta = (p) => livres.find((i) => { t[i] = p; const g = ganha(t, p); t[i] = ''; return g; });
          let j = tenta(sim); if (j == null && Math.random() < 0.8) j = tenta(nao); if (j == null && !t[4] && Math.random() < 0.7) j = 4; if (j == null) j = pick(livres); t[j] = sim; }
        const g = ganha(t, 'X') || ganha(t, 'O');
        if (g) { const w = t[g[0]] === 'X' ? 0 : 1; me.turn(-1); me.mid(`<div class="msg">${w === 0 ? 'Três em linha! 🎉' : `${esc(me.nome(1))} fez a linha`}</div><div class="ttt">${t.map((c, i) => `<button class="${c === 'X' ? 'mx' : c === 'O' ? 'mo' : ''} ${g.includes(i) ? 'w' : ''}" disabled>${c === 'X' ? '✕' : c === 'O' ? '○' : ''}</button>`).join('')}</div>`); me.rounds.push([w === 0, `Rodada ${rod + 1}`, w === 1]); await wait(1500); return me.acaba({ win: [w] }); }
        if (t.every(Boolean)) { me.turn(-1); me.mid('<div class="msg">Deu velha! De novo</div>'); me.rounds.push([null, `Rodada ${rod + 1}: velha`, null]); await wait(1400); break; }
        vez = 1 - vez; }
    }
    if (me.vivo) me.acaba({ win: [] });
  },
  // ❓ 5 perguntas · no time vale a resposta votada · empate = morte súbita com perguntas difíceis
  async quiz(me) {
    const pts = ord(me).map(() => 0), usadas = new Set(); let mira = false;
    const pega = (dif) => { const l = Y.QUIZ.filter((q, i) => !usadas.has(i) && (!dif || q[1] === dif)); const q = pick(l.length ? l : Y.QUIZ); usadas.add(Y.QUIZ.indexOf(q)); return q; };
    const pergunta = async (rot, quem, dif) => { const q = pega(dif), resp = {};
      me.itens.mira = () => { Y.gasta('mira'); mira = true; toast('🎯 A próxima que você acertar vale 2 pontos'); };
      me.itens.lupa = () => { if (resp[0] != null) return toast('🔍 Use na próxima pergunta'); Y.gasta('lupa'); shuffle([0, 1, 2, 3].filter((z) => z !== q[4])).slice(0, 2).forEach((z) => { const o = $$('#opc [data-v]', arena)[z]; if (o) { o.classList.add('gone'); o.disabled = true; } }); toast('🔍 Sumiram 2 erradas'); };
      me.mid(`<p class="sub">${rot} · ${q[0]}</p><div class="msg" style="font-size:21px;text-transform:none;font-style:normal;font-family:Barlow,system-ui,sans-serif;font-weight:700">${esc(q[2])}</div><div class="opts" id="opc" style="margin-top:10px">${q[3].map((o, i) => `<button class="opt press" data-v="${i}">${esc(o)}</button>`).join('')}</div><p class="sub" id="qst">As respostas aparecem quando todos responderem</p>`);
      const ac = [0, 0.75, 0.58, 0.42][q[1]];
      quem.filter((i) => i).forEach((i) => { me.st(i, '🤔'); wait(rnd(1800, 7000)).then(() => { if (!me.vivo) return; resp[i] = Math.random() < ac ? q[4] : pick([0, 1, 2, 3].filter((z) => z !== q[4])); me.st(i, '✓ respondeu'); }); });
      if (quem.includes(0)) { me.st(0, '🤔'); resp[0] = +(await me.escolha('#opc')); me.st(0, '✓ respondeu'); }
      while (me.vivo && quem.some((i) => resp[i] == null)) await wait(250); if (!me.vivo) return null;
      const os = $$('#opc [data-v]', arena); os[q[4]].classList.add('ok'); if (resp[0] != null && resp[0] !== q[4]) os[resp[0]].classList.add('bad');
      $('#qst').textContent = 'Resposta certa: ' + q[3][q[4]];
      const certo = {}; quem.forEach((i) => { certo[i] = resp[i] === q[4]; me.st(i, certo[i] ? '✓ acertou' : '✕ errou'); });
      me.rounds.push([quem.includes(0) ? certo[0] : null, rot, me.N === 2 && quem.includes(1) ? certo[1] : null]);
      await wait(1900); return certo; };
    ord(me).forEach((i) => me.sc(i, 0));
    for (let r = 1; r <= 5 && me.vivo; r++) { const c = await pergunta(`Pergunta ${r} de 5`, ord(me)); if (!c) return; ord(me).forEach((i) => { if (c[i]) { pts[i] += i === 0 && mira ? 2 : 1; if (i === 0) { if (mira) { mira = false; toast('🎯 Mira: +2 pontos!'); } S.st.quiz++; save(); } } me.sc(i, pts[i]); }); }
    let top = (() => { const mx = Math.max(...pts); return ord(me).filter((i) => pts[i] === mx); })();
    for (let k = 1; top.length > 1 && me.vivo; k++) {
      me.mid(`<div class="msg">Empate! Morte súbita</div><p class="sub">Perguntas difíceis: quem errar enquanto o outro acerta, perde</p>`); await wait(1500);
      const c = await pergunta(`Morte súbita ${k}`, top, 3); if (!c) return; const certos = top.filter((i) => c[i]); if (certos.length && certos.length < top.length) top = certos;
    }
    if (me.vivo) me.acaba({ win: top, placar: me.N === 2 ? placar2(pts) : '' });
  },
  // 🪢 forca: 1v1 cada um escolhe a palavra do outro · 3+ palavra única com vidas
  async forca(me) {
    const FREQ = 'aeosrinmtdculpvgbfhqjxzkwy', PAL = Y.PALAVRAS.filter((p) => !p.includes('-'));
    if (me.N === 2) {
      const pal = {}, op = [shuffle(PAL).slice(0, 3), shuffle(PAL).slice(0, 3)];
      me.mid(`<div class="msg">Escolha a palavra que ${esc(me.nome(1))} vai ter que descobrir</div><div class="opts" id="opc" style="grid-template-columns:1fr">${op[0].map((w) => `<button class="opt press" data-v="${w}" style="text-align:center;font-size:20px;text-transform:uppercase">${w}</button>`).join('')}</div>`);
      me.st(1, '🤔 escolhendo a sua'); wait(rnd(1200, 3000)).then(() => { pal[0] = pick(op[1]); me.st(1, '✓ escolheu'); });
      pal[1] = await me.escolha('#opc'); if (!me.vivo) return; me.st(0, '✓ escolheu');
      while (me.vivo && !pal[0]) await wait(200);
      const us = [new Set(), new Set()], vidas = [6, 6]; let vez = rnd(0, 1);
      const falta = (i) => [...new Set(pal[i])].filter((c) => !us[i].has(c));
      while (me.vivo) { me.turn(vez); const membro = me.membro(vez), eu = membro === EU, w = pal[vez];
        me.mid(`<p class="sub">Vidas: você ${'❤️'.repeat(vidas[0])}${'🖤'.repeat(6 - vidas[0])} · ${esc(me.nome(1))} ${'❤️'.repeat(vidas[1])}${'🖤'.repeat(6 - vidas[1])}</p><div class="msg">${eu ? 'Sua vez! Descubra a sua palavra' : `Vez de ${esc(membro)}…`}</div><div class="word" style="margin:10px 0">${w.split('').map((l) => `<span>${us[vez].has(l) ? l.toUpperCase() : ''}</span>`).join('')}</div>${eu ? `<div class="keys">${'abcdefghijklmnopqrstuvwxyz'.split('').map((l) => `<button class="press ${us[0].has(l) ? (w.includes(l) ? 'y' : 'n') : ''}" data-k="${l}" ${us[0].has(l) ? 'disabled' : ''}>${l.toUpperCase()}</button>`).join('')}</div><div class="betin"><input id="fp" autocomplete="off" autocapitalize="none" placeholder="Chutar a palavra inteira"><button class="btn press" id="fpg">Chutar</button></div>` : ''}`);
        let r;
        if (eu) r = await new Promise((res) => { me.minha(true); me.itens.dica = () => res({ d: 1 }); $$('[data-k]', arena).forEach((b) => (b.onclick = () => res({ l: b.dataset.k }))); $('#fpg').onclick = () => res({ p: $('#fp').value.trim().toLowerCase() }); });
        else { await wait(rnd(900, 1600)); r = falta(vez).length <= 2 && Math.random() < 0.5 ? { p: w } : { l: [...FREQ].find((c) => !us[vez].has(c)) }; }
        me.minha(false); if (!me.vivo) return;
        if (r.d) { Y.gasta('dica'); us[0].add(pick(falta(0))); me.bag(); if (!falta(0).length) return me.acaba({ win: [0] }); continue; }
        if (r.p != null) { if (!r.p) continue; if (r.p === w) { me.st(vez, '🎯 acertou a palavra'); await wait(900); return me.acaba({ win: [vez] }); } vidas[vez] = 0; }
        else { us[vez].add(r.l); if (!w.includes(r.l)) vidas[vez]--; me.st(vez, `${r.l.toUpperCase()} ${w.includes(r.l) ? '✓' : '✕'}`); if (!falta(vez).length) { me.st(vez, '🎯 completou'); await wait(900); return me.acaba({ win: [vez] }); } }
        if (vidas[vez] <= 0) { me.out(vez); me.st(vez, '💀 sem vidas'); await wait(1000); return me.acaba({ win: [1 - vez] }); }
        await wait(500); vez = 1 - vez;
      }
      return;
    }
    // 3 ou mais: palavra maior quanto mais gente
    const tam = me.N >= 5 ? 10 : me.N >= 4 ? 8 : 6, cand = PAL.filter((p) => p.length >= tam), w = pick(cand.length ? cand : PAL);
    const VID = me.N >= 5 ? 3 : 4, vidas = ord(me).map(() => VID), us = new Set(), vivos = new Set(ord(me)); let vez = pick(ord(me));
    const falta = () => [...new Set(w)].filter((c) => !us.has(c));
    while (me.vivo) {
      if (vivos.size === 1) return me.acaba({ win: [...vivos] });
      me.turn(vez); const membro = me.membro(vez), eu = membro === EU;
      me.mid(`<p class="sub">Cada um pode errar ${VID} letras · suas vidas: ${'❤️'.repeat(vidas[0])}${'🖤'.repeat(VID - vidas[0])}</p><div class="msg">${eu ? 'Sua vez!' : `Vez de ${esc(membro)}…`}</div><div class="word" style="margin:10px 0">${w.split('').map((l) => `<span>${us.has(l) ? l.toUpperCase() : ''}</span>`).join('')}</div><div class="keys">${'abcdefghijklmnopqrstuvwxyz'.split('').map((l) => `<button class="press ${us.has(l) ? (w.includes(l) ? 'y' : 'n') : ''}" data-k="${l}" ${us.has(l) || !eu ? 'disabled' : ''}>${l.toUpperCase()}</button>`).join('')}</div>${eu ? '<div class="betin"><input id="fp" autocomplete="off" autocapitalize="none" placeholder="Chutar a palavra inteira"><button class="btn press" id="fpg">Chutar</button></div>' : ''}`);
      let r;
      if (eu) r = await new Promise((res) => { me.minha(true); me.itens.dica = () => res({ d: 1 }); $$('[data-k]:not([disabled])', arena).forEach((b) => (b.onclick = () => res({ l: b.dataset.k }))); $('#fpg').onclick = () => res({ p: $('#fp').value.trim().toLowerCase() }); });
      else { await wait(rnd(900, 1600)); r = falta().length <= 2 && Math.random() < 0.5 ? { p: w } : { l: [...FREQ].find((c) => !us.has(c)) }; }
      me.minha(false); if (!me.vivo) return;
      if (r.d) { Y.gasta('dica'); us.add(pick(falta())); me.bag(); if (!falta().length) return me.acaba({ win: [0] }); continue; }
      if (r.p != null) { if (!r.p) continue; if (r.p === w) { me.st(vez, '🎯 acertou'); await wait(900); return me.acaba({ win: [vez] }); } vidas[vez] = 0; }
      else { us.add(r.l); if (!w.includes(r.l)) vidas[vez]--; me.st(vez, `${r.l.toUpperCase()} ${w.includes(r.l) ? '✓' : '✕'} · ${'❤️'.repeat(Math.max(0, vidas[vez]))}`); if (!falta().length) { await wait(700); return me.acaba({ win: [vez] }); } }
      if (vidas[vez] <= 0) { vivos.delete(vez); me.out(vez); me.st(vez, '💀 fora'); await wait(900); }
      await wait(400); do { vez = prox(ord(me), vez); } while (!vivos.has(vez) && vivos.size);
    } },
  // 🔢 só ganha quem acertar o número exato · ninguém acertou = nova rodada com dicas
  async adivinha(me) {
    const alvo = rnd(1, 100), dicas = ord(me).map(() => [1, 100]);
    for (let r = 1; me.vivo; r++) { const ch = {};
      me.mid(`<p class="sub">Rodada ${r} · só ganha quem acertar o número exato</p><div class="msg">Chute de ${dicas[0][0]} a ${dicas[0][1]}</div><div class="betin"><input id="adv" class="num" inputmode="numeric" placeholder="Seu chute" style="font-size:24px;text-align:center"><button class="btn press" id="adgo">Chutar</button></div><div class="reveal" id="rv"></div>`);
      ord(me).slice(1).forEach((i) => { me.st(i, '🤔'); wait(rnd(1500, 5000)).then(() => { if (!me.vivo) return; const [a, b] = dicas[i]; ch[i] = rnd(a, b); me.st(i, '✓ chutou'); }); });
      me.minha(true); await new Promise((res) => { const vai = () => { const n = parseInt($('#adv').value); if (!(n >= 1 && n <= 100)) return toast('De 1 a 100'); ch[0] = n; me.minha(false); me.st(0, '✓ chutou'); $('#adgo').disabled = true; $('#adv').disabled = true; res(); }; $('#adgo').onclick = vai; $('#adv').onkeydown = (e) => { if (e.key === 'Enter') vai(); }; });
      while (me.vivo && ord(me).some((i) => ch[i] == null)) await wait(250); if (!me.vivo) return;
      const win = ord(me).filter((i) => ch[i] === alvo);
      ord(me).forEach((i) => { if (ch[i] < alvo) dicas[i][0] = Math.max(dicas[i][0], ch[i] + 1); if (ch[i] > alvo) dicas[i][1] = Math.min(dicas[i][1], ch[i] - 1); me.st(i, `${ch[i]} ${ch[i] === alvo ? '🎯' : ch[i] < alvo ? '⬆️' : '⬇️'}`); });
      $('#rv').innerHTML = ord(me).map((i) => `<div class="${ch[i] === alvo ? 'ok' : ''}">${pfpLado(me, i)}<b>${esc(me.nome(i))}</b><span class="num">${ch[i]} ${ch[i] === alvo ? '🎯 na mosca!' : ch[i] < alvo ? '⬆️ é maior' : '⬇️ é menor'}</span></div>`).join('');
      me.rounds.push([ch[0] === alvo, `Rodada ${r}`, null]);
      $('.msg', arena).textContent = win.length ? `Era ${alvo}! 🎯` : 'Ninguém acertou! Nova rodada com dica';
      await wait(2400); if (win.length) return me.acaba({ win });
    } },
  // 🟩 Guess por turnos no mesmo tabuleiro
  async termo(me) {
    const w = pick(Y.TERMOS), linhas = []; let vez = rnd(0, me.N - 1);
    const fb = (alvo, g) => g.split('').map((l, i) => (alvo[i] === l ? 'g' : alvo.includes(l) ? 'y' : 'x')).join('');
    me.itens.dica = () => { Y.gasta('dica'); const i = rnd(0, 4); toast(`💡 A ${i + 1}ª letra é ${w[i].toUpperCase()}`); };
    const pinta = (txt, eu) => me.mid(`<div class="msg">${txt}</div><div class="wordle" style="margin:8px 0">${linhas.slice(-6).map(([g, quem]) => `<div style="grid-template-columns:repeat(5,40px) 28px;align-items:center">${g.split('').map((l, i) => `<span class="${fb(w, g)[i]}" style="height:40px">${l}</span>`).join('')}${Y.pfp(me.L[quem].membros[0], 26)}</div>`).join('')}</div>${eu ? '<div class="betin"><input id="tv" maxlength="5" autocomplete="off" autocapitalize="none" placeholder="Palavra de 5 letras"><button class="btn press" id="tgo">Enviar</button></div>' : ''}<p class="sub">${linhas.length}/10 tentativas</p>`);
    while (me.vivo) {
      if (linhas.length >= 10) { pinta(`Ninguém achou! Era ${w.toUpperCase()}`); await wait(1600); return me.acaba({ win: [] }); }
      me.turn(vez); const membro = me.membro(vez), eu = membro === EU; let g;
      if (eu) { pinta('Sua vez!', true); g = await new Promise((res) => { const vai = () => { const x = $('#tv').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (!/^[a-z]{5}$/.test(x)) return toast('Precisa ter 5 letras'); res(x); }; $('#tgo').onclick = vai; $('#tv').onkeydown = (e) => { if (e.key === 'Enter') vai(); }; }); }
      else { pinta(`Vez de ${esc(membro)}…`); await wait(rnd(1100, 2000)); const ok = Y.TERMOS.filter((t) => linhas.every(([gg]) => fb(t, gg) === fb(w, gg)) && !linhas.some(([gg]) => gg === t)); g = Math.random() < 0.8 && ok.length ? pick(ok) : pick(Y.TERMOS); }
      if (!me.vivo) return; linhas.push([g, vez]); me.st(vez, g.toUpperCase());
      if (g === w) { pinta(`${esc(membro)} acertou! 🎉`); await wait(1500); return me.acaba({ win: [vez] }); }
      vez = (vez + 1) % me.N;
    } },
  // 🔫 3 lados ou mais · uma bala · quem sobrar leva (no time, os integrantes revezam)
  async rr(me) {
    const vivos = new Set(ord(me)); let vez = pick(ord(me)), bala = rnd(0, 5), tiro = 0;
    while (me.vivo) {
      if (vivos.size === 1) return me.acaba({ win: [...vivos] });
      me.turn(vez); const membro = me.membro(vez), eu = membro === EU;
      me.mid(`<div class="msg">${eu ? 'Sua vez… 😰' : `Vez de ${esc(membro)}…`}</div><div class="cyl" id="cyl" style="transform:rotate(${tiro * 60}deg)">${[0, 1, 2, 3, 4, 5].map((i) => `<i style="transform:rotate(${i * 60}deg) translateY(-46px)"></i>`).join('')}</div><div class="chambers">${[0, 1, 2, 3, 4, 5].map((i) => `<i class="${i < tiro ? 'f' : ''}"></i>`).join('')}</div>${eu ? '<button class="go press" id="puxa">🔫 Puxar o gatilho</button>' : ''}`);
      if (eu) await me.clique('#puxa'); else await wait(rnd(1000, 1700)); if (!me.vivo) return;
      $('#cyl').style.transform = `rotate(${(tiro + 1) * 60}deg)`; await wait(500);
      if (tiro === bala) { vivos.delete(vez); me.out(vez); me.st(vez, '💀 caiu'); $('.msg', arena).textContent = `💥 ${membro} caiu!`; arena.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 280 }); await wait(1500); bala = rnd(0, 5); tiro = 0; }
      else { me.st(vez, '😮‍💨 escapou'); $('.msg', arena).textContent = `Click… ${membro} escapou`; tiro++; await wait(1000); }
      if (vivos.size > 1) do { vez = prox(ord(me), vez); } while (!vivos.has(vez));
    } },
  // ⚡ 5 mini-rodadas de rapidez sorteadas · quem acertar primeiro pontua · empate = rodada final
  async rapidez(me) {
    const pts = ord(me).map(() => 0), tipos = Object.keys(Y.RAP); ord(me).forEach((i) => me.sc(i, 0));
    const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
    const rodada = async (rot, quem) => { const tp = pick(tipos), [em, nome, , gen] = Y.RAP[tp], d = gen(); let dono = null;
      me.mid(`<p class="sub">${rot} · ${em} ${nome}</p><div class="stage" style="min-height:120px"><div>${d.q}</div></div><div class="betin"><input id="rz" autocomplete="off" autocapitalize="none" placeholder="Sua resposta"><button class="btn press" id="rzgo">Enviar</button></div><p class="sub" id="rzs">Quem acertar primeiro leva o ponto</p>`);
      const t0 = Date.now();
      return new Promise((res) => { const acaba = (i) => { if (dono != null) return; dono = i; res(i); };
        quem.filter((i) => i).forEach((i) => { if (Math.random() < 0.75) wait(rnd(2500, 12000)).then(() => { if (me.vivo) acaba(i); }); });
        wait(25000).then(() => acaba(-1));
        const vai = () => { if (dono != null || !quem.includes(0)) return; if (d.r.some((r) => norm(r) === norm($('#rz').value))) acaba(0); else { toast('Ainda não…'); $('#rz').select(); } };
        $('#rzgo').onclick = vai; $('#rz').onkeydown = (e) => { if (e.key === 'Enter') vai(); }; setTimeout(() => $('#rz')?.focus({ preventScroll: true }), 100);
      }).then(async (i) => { $('#rzs').innerHTML = i < 0 ? `Ninguém acertou. Era: <b>${esc(d.mostra)}</b>` : `⚡ ${esc(me.nome(i))} acertou em ${((Date.now() - t0) / 1000).toFixed(1).replace('.', ',')} s · era <b>${esc(d.mostra)}</b>`; me.rounds.push([quem.includes(0) ? i === 0 : null, rot, null]); await wait(1700); return i; }); };
    for (let r = 1; r <= 5 && me.vivo; r++) { const i = await rodada(`Rodada ${r} de 5`, ord(me)); if (i >= 0) { pts[i]++; me.sc(i, pts[i]); } }
    if (!me.vivo) return; const mx = Math.max(...pts); let top = ord(me).filter((i) => pts[i] === mx);
    while (top.length > 1 && me.vivo) { const i = await rodada('Rodada final: quem responder primeiro vence', top); if (i >= 0) top = [i]; }
    if (me.vivo) me.acaba({ win: top, placar: me.N === 2 ? placar2(pts) : '' });
  },
};

// mesa com cada pessoa jogando (pôquer e blackjack) · 3 pontos leva · empate divide o ponto
async function mesaDePontos(me, tipo) {
  const jog = me.L.flatMap((l, i) => l.membros.map((id) => ({ i, id }))), pts = jog.map(() => 0);
  const nomeJ = (j) => (j.id === EU ? Y.nome(EU) : j.id);
  for (let r = 1; me.vivo; r++) {
    const b = Y.baralho(), mao = jog.map(() => []), eu = jog.findIndex((j) => j.id === EU);
    const tab = (rev, txt, botoes) => me.mid(`<p class="sub">Rodada ${r} · 3 pontos leva</p><div class="msg">${txt}</div><div class="reveal">${jog.map((j, k) => k === eu ? '' : `<div>${Y.pfp(j.id, 28)}<b>${esc(nomeJ(j))} <small class="num">${String(pts[k]).replace('.', ',')} pt</small></b><span class="hand sm">${mao[k].map((c) => Y.cartaHTML(c, !rev)).join('')}</span>${rev ? `<span class="num" style="min-width:34px;text-align:right">${tipo === 'poker' ? Y.avalia(mao[k]).nome : Y.pts(mao[k])}</span>` : ''}</div>`).join('')}</div>${eu >= 0 ? `<p class="sub" style="margin-top:12px">Sua mão (${tipo === 'poker' ? Y.avalia(mao[eu]).nome : Y.pts(mao[eu])}) · ${String(pts[eu]).replace('.', ',')} pt</p><div class="hand" id="mh">${mao[eu].map((c, x) => Y.cartaHTML(c, false, `" data-x="${x}`)).join('')}</div>` : ''}${botoes || ''}`);
    let score;
    if (tipo === 'poker') {
      jog.forEach((_, k) => (mao[k] = [b.pop(), b.pop(), b.pop(), b.pop(), b.pop()]));
      if (eu >= 0) { const sel = new Set(); tab(false, 'Toque nas cartas pra trocar (uma vez)', '<div class="two"><button class="go press" data-a="trocar">🔄 Trocar</button><button class="go alt press" data-a="manter">✋ Manter</button></div>');
        $$('#mh [data-x]', arena).forEach((c) => (c.onclick = () => { const x = +c.dataset.x; sel.has(x) ? sel.delete(x) : sel.add(x); c.classList.toggle('sel'); }));
        const a = await me.clique('[data-a]'); if (!me.vivo) return; if (a.dataset.a === 'trocar') sel.forEach((x) => (mao[eu][x] = b.pop())); }
      jog.forEach((j, k) => { if (k === eu) return; const cnt = {}; mao[k].forEach((c) => (cnt[c.v] = (cnt[c.v] || 0) + 1)); mao[k] = mao[k].map((c) => (cnt[c.v] > 1 || c.v === 1 || c.v >= 12 ? c : b.pop())); });
      score = (k) => Y.avalia(mao[k]);
    } else {
      jog.forEach((_, k) => (mao[k] = [b.pop(), b.pop()]));
      if (eu >= 0) { let turno = true; me.itens.carta = () => { if (!turno || !me._res) return toast('🃏 Só durante a sua vez'); Y.gasta('carta'); me._res({ dataset: { a: 'carta' } }); };
        while (me.vivo && Y.pts(mao[eu]) < 21) { tab(false, 'Pedir ou parar?', '<div class="two"><button class="go press" data-a="pedir">🃏 Pedir</button><button class="go alt press" data-a="parar">✋ Parar</button></div>'); const a = await me.clique('[data-a]'); if (!me.vivo) return; if (a.dataset.a === 'parar') break; if (a.dataset.a === 'carta') { mao[eu].pop(); mao[eu].push(b.pop()); me.bag(); continue; } mao[eu].push(b.pop()); }
        turno = false; }
      for (let k = 0; k < jog.length; k++) { if (k === eu || !me.vivo) continue; tab(false, `Vez de ${esc(nomeJ(jog[k]))}…`); while (Y.pts(mao[k]) < 17) { await wait(450); mao[k].push(b.pop()); tab(false, `Vez de ${esc(nomeJ(jog[k]))}…`); } await wait(300); }
      score = (k) => ({ k: [Y.pts(mao[k]) > 21 ? -1 : Y.pts(mao[k])] });
    }
    if (!me.vivo) return;
    let best = null; jog.forEach((_, k) => { const s = score(k); if (s.k[0] < 0) return; if (!best || Y.compara(s, best) > 0) best = s; });
    const vence = best ? jog.map((_, k) => k).filter((k) => score(k).k[0] >= 0 && Y.compara(score(k), best) === 0) : [];
    vence.forEach((k) => (pts[k] += 1 / vence.length));
    tab(true, vence.length ? `${vence.map((k) => esc(nomeJ(jog[k]))).join(' e ')} ${vence.length > 1 ? 'empataram e dividem o ponto' : 'leva o ponto'}!` : 'Todo mundo estourou! Ninguém pontua');
    me.L.forEach((_, i) => me.sc(i, String(Math.max(...jog.map((j, k) => (j.i === i ? pts[k] : 0)))).replace('.', ',')));
    me.rounds.push([eu >= 0 ? vence.includes(eu) : null, `Rodada ${r}`, null]);
    await wait(2600);
    const chegou = jog.map((_, k) => k).filter((k) => pts[k] >= 3 - 1e-9);
    if (chegou.length) return me.acaba({ win: [...new Set(chegou.map((k) => jog[k].i))] });
  }
}

}
