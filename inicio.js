// ================== início, lista de jogos e abertura ==================
{
const { $, $$, rnd, pick, fmt, esc, S, save, toast, EU } = Y;
const FALAS = ['Oi! Hoje tô com cara de quem vai te dar sorte 🍀', 'Já pegou seu daily? Não deixa dinheiro na mesa 🎁', 'A casa sempre ganha... mas hoje pode ser você 😼', 'Guarda um pouco no cofre, vai que alguém te rouba 🦹', 'Bora um quiz? Não precisa apostar nada 🧠', 'Psiu... a roleta tá quentinha 🎡', 'Desafia alguém na arena, quero ver sangue 😼⚔️'];
let fala = pick(FALAS), desafio = Math.random() < 0.35;
const quick = (nome, em, k, fn, txt) => { const w = Y.espera[k](), pode = w <= 0 && (k !== 'esmola' || S.saldo < 50); return `<button class="big press k-${k} ${pode ? 'ok' : ''}" data-ac="${fn}"><em>${em}</em><b>${nome}</b><span>${w > 0 ? '⏳ ' + Y.tempo(w) : txt}</span></button>`; };
const DEST = [['roleta', 'linear-gradient(160deg,#1f7a4f,#0b3d27)'], ['desafio', 'linear-gradient(160deg,#e0162b,#6d0a16)'], ['slots', 'linear-gradient(160deg,#ff4d8d,#3a1230)'], ['blackjack', 'linear-gradient(160deg,#3a2c29,#120c0b)'], ['foguete', 'linear-gradient(160deg,#b1424f,#1c1420)'], ['milhao', 'linear-gradient(160deg,#ffd43b,#b86b00)']];

const evHTML = () => { const I = Y.lotInfo(), d = new Date(), rr = Y.rr, aberta = rr && !rr.rodou && Date.now() < rr.fecha;
  const prox = new Date(d); prox.setMinutes(30, 0, 0); if (d.getMinutes() >= 30) prox.setHours(prox.getHours() + 1);
  const comp = (S.loteria.dia === d.toLocaleDateString('pt-BR') ? S.loteria.comp || 0 : 0), pode = I.max - comp, alvo = new Date(d); alvo.setHours(20, 0, 0, 0); if (d >= alvo) alvo.setDate(alvo.getDate() + 1);
  return `<div class="evcard ouro"><div class="eh2"><em>🎫</em><div><b>Loteria da Yuki${Y.mega() ? ' · 💰 MEGA POTE' : ''}</b><small>Sorteio todo dia às 20h</small></div></div>
    <div class="stat" style="margin-top:10px"><div><small>🏆 Pote</small><b class="num">🪙 ${fmt(I.pote)}</b></div><div><small>🎟️ Seus bilhetes</small><b class="num">${I.eu} · ${(I.ch * 100).toFixed(1).replace('.', ',')}%</b></div></div>
    <p class="lbl" style="margin-top:12px">🛒 Comprar bilhetes · ${fmt(Y.LOT_PRECO)} cada · até ${I.max} por dia${Y.mega() ? ' (mega pote!)' : ''} · faltam ${Math.max(0, pode)}</p>
    <div class="bilg">${[1, 5, 10, 20].map((q) => `<button class="press" data-bil="${q}" ${q > pode ? 'disabled' : ''}><b>+${q}</b><small class="num">🪙 ${fmt(q * Y.LOT_PRECO)}</small></button>`).join('')}</div>
    ${S.inv.pacote ? `<div class="row" style="margin:10px 0 0;box-shadow:none"><em>🎫</em><div><b>Pacotes de bilhetes: ${S.inv.pacote}</b><small>Cada um dá 5 bilhetes · sem limite</small></div><div style="display:flex;flex-direction:column;gap:6px"><button class="btn press" data-pac="1">Usar 1</button>${S.inv.pacote > 1 ? `<button class="btn alt press" data-pac="${S.inv.pacote}">Usar todos</button>` : ''}</div></div>` : '<p class="sec" style="margin:8px 0 0">🎫 Pacote de bilhetes (+5 sem limite) às vezes aparece na loja</p>'}
    <div class="lcd"><small>⏰ O sorteio começa em</small><b class="num" id="lcd">${Y.relogio(alvo - d)}</b></div>
    </div>
  <div class="evcard sangue"><div class="eh2"><em>🔫</em><div><b>Roleta Russa da Yuki</b><small>${aberta ? `Aberta! Fecha em ${Math.max(0, Math.ceil((rr.fecha - Date.now()) / 1000))} s · ${rr.jog.length + (rr.eu ? 1 : 0)} na roda` : `De hora em hora · próxima às ${String(prox.getHours()).padStart(2, '0')}:30`}</small></div></div>
    <p class="sec" style="margin:8px 0 0">A Yuki põe um pote alto e cada um entra com 10% dele. 1 minuto pra entrar. Quem sobrar leva tudo.</p>
    ${aberta ? `<div class="two"><button class="go press" id="rrin" ${rr.eu ? 'disabled' : ''}>${rr.eu ? '✓ Você está dentro' : `🔫 Entrar · ${fmt(rr.entrada)}`}</button><span class="go alt" style="display:grid;place-items:center">🏆 ${fmt(rr.p0 + rr.entrada * (rr.jog.length + (rr.eu ? 1 : 0)))}</span></div>` : ''}</div>`; };
let evTimer;
// carrossel com efeito elástico dos dois lados (dedo, mouse e trackpad)
const elastico = (f) => { if (!f) return; const solta = () => { f.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)'; f.style.transform = ''; };
  const borda = (d) => (f.scrollLeft <= 0 && d > 0) || (f.scrollLeft + f.clientWidth >= f.scrollWidth - 1 && d < 0);
  let x0 = null, s0 = 0, arr = false;
  f.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; f.style.transition = 'none'; }, { passive: true });
  f.addEventListener('touchmove', (e) => { if (x0 == null) return; const d = e.touches[0].clientX - x0; if (borda(d)) f.style.transform = `translateX(${Math.sign(d) * Math.min(70, Math.abs(d) * 0.35)}px)`; }, { passive: true });
  f.addEventListener('touchend', () => { x0 = null; solta(); });
  f.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; arr = true; x0 = e.clientX; s0 = f.scrollLeft; f.style.transition = 'none'; f.style.scrollSnapType = 'none'; });
  addEventListener('pointermove', (e) => { if (!arr) return; const d = e.clientX - x0; f.scrollLeft = s0 - d; const lim = s0 - d < 0 ? -(s0 - d) : s0 - d > f.scrollWidth - f.clientWidth ? -(s0 - d - (f.scrollWidth - f.clientWidth)) : 0; f.style.transform = lim ? `translateX(${Math.sign(lim) * Math.min(70, Math.abs(lim) * 0.35)}px)` : ''; });
  addEventListener('pointerup', () => { if (!arr) return; arr = false; x0 = null; f.style.scrollSnapType = ''; solta(); });
  let t; f.addEventListener('wheel', (e) => { const d = -(e.deltaX || 0); if (!d || !borda(d)) return; f.style.transition = 'transform .12s'; f.style.transform = `translateX(${d > 0 ? 26 : -26}px)`; clearTimeout(t); t = setTimeout(solta, 130); }, { passive: true }); };
const limTile = (id, em, nome) => { const l = Y.lim(id); return `<button class="big press k-${id} ${l.resta > 0 ? 'ok' : ''}" data-g="${id}"><em>${em}</em><b>${nome}</b><span>${l.resta > 0 ? `${l.resta} de ${l.max} hoje · jogar!` : '⏳ ' + Y.tempo(l.volta)}</span></button>`; };
Y.view('inicio', (el) => { clearInterval(evTimer); evTimer = setInterval(() => { const lc = $('#lcd'); if (lc) { const d = new Date(), a = new Date(d); a.setHours(20, 0, 0, 0); if (d >= a) a.setDate(a.getDate() + 1); lc.textContent = Y.relogio(a - d); } if (Y.rr && !Y.rr.rodou && $('#v-inicio').classList.contains('on') && !document.activeElement?.closest?.('#v-inicio input')) { const box = $('.evcard.sangue small'); if (box) box.textContent = `Aberta! Fecha em ${Math.max(0, Math.ceil((Y.rr.fecha - Date.now()) / 1000))} s · ${Y.rr.jog.length + (Y.rr.eu ? 1 : 0)} na roda`; } }, 1000);
  const e = Y.evento(), c = Y.cargo(), r = Y.rank(), pos = r.findIndex((x) => x[0] === EU) + 1, pend = S.notif.filter((n) => n.st === 'pend');
  el.innerHTML = (e.off ? `<div class="ev off"><big>⏳</big><div><b>Sem evento agora</b><span>O próximo começa em ${e.falta} min</span></div></div>` : `<div class="ev"><big>${e.em}</big><div><b>${e.nome}</b><span>${e.desc}</span></div><span class="t num">${e.falta} min</span></div>`) +
  (pend.length ? `<button class="row press" data-g="notifs" style="margin-top:12px;border-color:var(--gold)"><em>🔔</em><div><b>${pend.length} ${pend.length === 1 ? 'coisa esperando' : 'coisas esperando'} você</b><small>${esc(pend[0].tit)}</small></div><span class="pill red">ver</span></button>` : '') +
  (Y.instalado() || S.semInstalar ? '' : '<div id="instcard" class="box"></div>') +
  `<div class="bubble">🐱 <b>Yuki:</b> ${desafio ? 'Te desafio num cara ou coroa de <b>100</b>! Topa? 😼' : fala}${desafio ? '<div class="two"><button class="go press" id="ytopa">🪙 Topo!</button><button class="go alt press" id="ynao">Agora não</button></div>' : ''}</div>
  <div class="quad">${quick('Daily', '🎁', 'daily', 'daily', 'Pegar agora!')}${quick('Semanal', '📅', 'semanal', 'semanal', 'Pegar agora!')}${limTile('milhao', '💰', 'Show do Milhão')}${limTile('adivinha', '🔢', 'Adivinha')}${quick('Trabalhar', '💼', 'trab', 'trabalhar', c.c[1])}${S.temCofre && S.saldo >= 50 ? `<button class="big press k-cofre ok" data-g="cofre"><em>🏦</em><b>Cofre</b><span class="num">🪙 ${fmt(S.cofre)}</span></button>` : quick('Esmola', '🥺', 'esmola', 'esmola', S.saldo < 50 ? 'Pedir pra Yuki' : 'Só com menos de 50')}</div>
  ${c.p ? `<div class="box"><small style="color:var(--soft)">💼 ${c.c[1]} → ${c.p[1]}</small><div class="bar"><i style="width:${Math.round(((S.trabN - c.c[0]) / (c.p[0] - c.c[0])) * 100)}%"></i></div><small style="color:var(--soft)" class="num">${S.trabN}/${c.p[0]} bicos</small></div>` : ''}
  ${Y.missoesHTML ? Y.missoesHTML() : ''}
  <h2>Eventos</h2>${evHTML()}
  <h2>Em destaque</h2><div class="feat">${DEST.map(([id, bg]) => { const g = Y.GAMES[id]; return `<button class="fcard press" data-g="${id}" style="background:${bg}"><em>${g.em}</em><b>${g.nome}</b><small>${id === 'desafio' ? 'Arena 1v1 ou em grupo' : g.tag}</small><svg class="spark" viewBox="0 0 24 24"><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill="currentColor"/></svg></button>`; }).join('')}</div>
  <button class="row press" data-vai="social" style="margin-top:14px"><em>🏆</em><div><b>Você está em ${pos}º no ranking</b><small>${pos > 1 ? `Faltam ${fmt(r[pos - 2][1] - S.saldo - S.cofre)} pra passar ${esc(Y.nome(r[pos - 2][0]))}` : 'Ninguém te alcança 👑'}</small></div><span>›</span></button>
  <button class="row press" data-vai="jogos"><em>🎮</em><div><b>Ver todos os ${Object.values(Y.GAMES).filter((g) => g.cat).length} jogos</b><small>Apostar, ganhar sem apostar e rapidez</small></div><span>›</span></button>`;
  $$('[data-bil]', el).forEach((b) => (b.onclick = () => Y.compraBil(+b.dataset.bil)));
  $$('[data-pac]', el).forEach((b) => (b.onclick = () => Y.usarPacote(+b.dataset.pac)));
  const ri = $('#rrin', el); if (ri) ri.onclick = Y.rrEntrar;
  const ib = $('#instcard', el); if (ib) ib.innerHTML = Y.instalarHTML(true);
  elastico($('.feat', el));
  $$('[data-ac]', el).forEach((b) => (b.onclick = () => Y[b.dataset.ac]()));
  $$('[data-vai]', el).forEach((b) => (b.onclick = () => Y.vai(b.dataset.vai)));
  if (desafio) {
    $('#ynao', el).onclick = () => { desafio = false; fala = 'Medrosinho 😹 Fica pra próxima!'; Y.render(); };
    $('#ytopa', el).onclick = () => { if (S.saldo < 100) return toast('💸 Precisa de 100'); desafio = false; const g = Math.random() < 0.5; Y.mexe(g ? 100 : -100, { pessoal: true, j: 'yukimoeda' }); fala = g ? 'Deu cara, você ganhou 100! Sorte de principiante 🙀' : 'Deu coroa! Esses 100 são meus 😼💅'; Y.render(); };
  }
});

const SEC = [['apostar', 'Apostar pra ganhar', 'Você aposta e pode multiplicar (ou perder). Cada jogo mostra as chances.'], ['cabeca', 'Ganhar sem apostar', 'Não custa nada, só usar a cabeça.'], ['rapidez', 'Rapidez', 'Quanto mais rápido você responder, mais ganha.']];
Y.view('jogos', (el) => {
  el.innerHTML = `<button class="ev press" data-g="desafio" style="width:100%;text-align:left;margin-top:6px"><big>⚔️</big><div><b>Desafiar na arena</b><span>Contra um, vários ou grupos inteiros</span></div><span class="t">VS</span></button>` +
    SEC.map(([cat, t, d]) => `<h2>${t}</h2><p class="sec">${d}</p><div class="grid">${Object.keys(Y.GAMES).filter((k) => Y.GAMES[k].cat === cat).map(Y.tile).join('')}</div>`).join('');
});

// ---------- instalar como app (botão de adicionar na tela inicial) ----------
let promptInst = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInst = e; Y.render(); });
Y.instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
Y.instalarHTML = (fechavel) => Y.instalado() ? '<b>📲 App instalado!</b><small style="display:block;color:var(--soft)">Você está usando o Cassino da Yuki como app.</small>' :
  `<div style="display:flex;gap:12px;align-items:center"><span style="font-size:34px">📲</span><div style="flex:1"><b>Instalar o app</b><small style="display:block;color:var(--soft)">Fica na tela inicial do celular, abre em tela cheia e baixa só uma vez.</small></div>${fechavel ? '<button class="x press" data-instx aria-label="Agora não">✕</button>' : ''}</div><button class="go press" data-inst>📲 Adicionar à tela inicial</button>`;
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-instx]')) { S.semInstalar = 1; save(); return Y.render(); }
  if (!e.target.closest('[data-inst]')) return;
  if (promptInst) { promptInst.prompt(); const r = await promptInst.userChoice; promptInst = null; if (r.outcome === 'accepted') toast('📲 Instalado! Procure o ícone na tela inicial'); return; }
  Y.abre('instalar'); });
Y.jogo('instalar', { em: '📲', nome: 'Instalar o app', tag: '', tela: () => ({ html: `<div class="box">${ios ? '<b>No iPhone (Safari)</b><p class="sec" style="margin:6px 0 0">1. Toque em <b>Compartilhar</b> (o quadrado com a setinha pra cima) lá embaixo.<br>2. Role e toque em <b>Adicionar à Tela de Início</b>.<br>3. Toque em <b>Adicionar</b>.</p>' : '<b>No Android (Chrome)</b><p class="sec" style="margin:6px 0 0">1. Toque nos <b>três pontinhos ⋮</b> lá em cima.<br>2. Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.<br>3. Confirme.</p>'}</div>` }) });

// ---------- abertura (uma vez por sessão) ----------
const abertura = () => {
  const sp = $('#splash'); let visto = false; try { visto = sessionStorage.getItem('yk-intro'); sessionStorage.setItem('yk-intro', '1'); } catch (e) {}
  if (visto || matchMedia('(prefers-reduced-motion: reduce)').matches) { sp.remove(); return; }
  const AZ = 'ABCDEFGHIJKLMNOPRSTUVXYZ7$';
  const reel = (l, i) => { const n = 10 + i * 2, letras = Array.from({ length: n }, () => pick(AZ.split(''))).concat(l); return `<span class="rl"><div style="--to:-${n * 70}px;--d:${0.9 + i * 0.12}s">${letras.map((x) => `<span>${x}</span>`).join('')}</div></span>`; };
  sp.innerHTML = `<div class="reels">${'CASSINO'.split('').map(reel).join('')}</div><div class="sub2">da Yuki</div>
    <div class="reels" style="font-size:30px;opacity:.9"><span class="fix">GA</span><span class="rl" style="height:70px;display:flex;flex-direction:column;justify-content:center;line-height:1"><span style="height:auto;line-height:1">N</span><span style="height:auto;line-height:1;opacity:.35">S</span></span><span class="rl" style="height:70px;display:flex;flex-direction:column;justify-content:center;line-height:1"><span style="height:auto;line-height:1">H</span><span style="height:auto;line-height:1;opacity:.35">T</span></span><span class="fix">A</span></div>
    <div class="load"><i></i></div><div class="pc num" id="pc">0%</div>`;
  const t0 = performance.now(); const pc = () => { const k = Math.min(1, (performance.now() - t0) / 1600); const e = $('#pc'); if (e) e.textContent = Math.round((1 - (1 - k) ** 3) * 100) + '%'; if (k < 1) requestAnimationFrame(pc); }; pc();
  const some = () => { sp.classList.add('off'); setTimeout(() => sp.remove(), 500); };
  sp.onclick = some; setTimeout(some, 2300);
};
abertura();

// a tela do início se atualiza sozinha (contadores e evento)
setInterval(() => { const a = $('.view.on'); if (a && (a.id === 'v-inicio' || a.id === 'v-perfil') && !$('#sheet').classList.contains('on') && !$('#arena').classList.contains('on') && !a.contains(document.activeElement)) Y.render(); }, 30000);
Y.pinta(); Y.vai(location.hash.slice(1) || 'inicio');
setTimeout(() => toast(S.st.apostas ? `🐱 Que bom te ver de novo! Você tem ${fmt(S.saldo)} Yukoins` : '🐱 Toma 1.000 Yukoins pra começar!'), 2500);
}
