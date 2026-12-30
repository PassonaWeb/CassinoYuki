// ================== perfil: tudo do .status + mochila, timers e títulos ==================
{
const { $, $$, fmt, S, save, toast } = Y;
const NOMES = { moeda: '🪙 Moeda', dado: '🎲 Dado', jokenpo: '✊ Jokenpô', slots: '🎰 Slots', corrida: '🐎 Corrida', minas: '💣 Minas', foguete: '🚀 Foguete', mm: '🃏 Maior ou menor', poker: '♠️ Pôquer', blackjack: '🂡 Blackjack', loteria: '🎟️ Loteria', rr: '🔫 Roleta russa', roleta: '🎡 Roleta', quiz: '❓ Quiz', forca: '🪢 Forca', adivinha: '🔢 Adivinha', termo: '🟩 Guess', desafio: '⚔️ Desafios' };
// progresso dos títulos de conquista
const PROG = { sortudo: () => [S.st.melhorSeq, 5], imparavel: () => [S.st.melhorSeq, 10], encrenqueiro: () => [S.st.roubos, 10], reidocrime: () => [S.st.roubos, 50], cdf: () => [S.st.quiz, 50], raposa: () => [S.st.desafios, 10], sniper: () => [S.st.numRoleta, 3], workaholic: () => [S.trabN, 500], milionario: () => [S.saldo + S.cofre, 1e6] };
const timer = (nome, em, k, fn, txt) => { const w = Y.espera[k](), pode = w <= 0 && (k !== 'esmola' || S.saldo < 50); return `<button class="big press k-${k} ${pode ? 'ok' : ''}" data-ac="${fn}"><em>${em}</em><b>${nome}</b><span>${w > 0 ? '⏳ ' + Y.tempo(w) : txt}</span></button>`; };

// tudo que está te dando vantagem agora (com tempo ou porcentagem)
const pc = (x) => `+${String(Math.round(x * 1000) / 10).replace('.', ',')}%`;
const bonusHTML = () => { const L = [], ag = Date.now(), at = (k) => (S.ativos[k] || 0) - ag, ev = Y.evento();
  L.push(['🍀', 'Sorte total', pc(Y.sorte()), 'chance extra de virar uma derrota em vitória']);
  [S.titulo, S.titulos.includes('realeza') ? S.titulo2 : null].filter((t) => t && Y.TIT[t]).forEach((t) => L.push([Y.TIT[t][0], `Título ${Y.TIT[t][1]}`, 'equipado', Y.TIT[t][5]]));
  if (at('trevo') > 0) L.push(['🍀', 'Trevo', '⏳ ' + Y.relogio(at('trevo')), '+10% de sorte']);
  if (at('amuleto') > 0) L.push(['🧿', 'Amuleto', '⏳ ' + Y.relogio(at('amuleto')), '+10% em tudo que ganhar']);
  if (at('seguro') > 0) L.push(['🛡️', 'Seguro', '⏳ ' + Y.relogio(at('seguro')), 'ninguém consegue te roubar']);
  if (S.flag.bala) L.push(['🍬', 'Bala da Yuki', 'próxima rapidinha', '+50%']);
  if (S.flag.mira) L.push(['🎯', 'Mira', 'próximo quiz', 'acerto vale 2×']);
  if (S.flag.lupa) L.push(['🔍', 'Lupa', 'próxima pergunta', 'some 2 erradas']);
  if (S.flag.ima) L.push(['🧲', 'Ímã', 'próximo trabalhar', 'paga 2×']);
  if (S.flag.luva) L.push(['🧤', 'Luva', 'próximo roubo', '65% de chance']);
  if (S.flag.dadoProx) L.push(['🎲', 'Dado viciado', 'próxima jogada', 'você sabe o número']);
  if (S.inv.curativoUsos > 0) L.push(['🩹', 'Curativo', `${S.inv.curativoUsos} usos`, 'perda devolve metade (até 25k)']);
  if (S.perm.trevo) L.push(['🍀', 'Trevo ♾️', 'pra sempre', '+5% de sorte']);
  if (S.perm.amuleto) L.push(['🧿', 'Amuleto ♾️', 'pra sempre', '+5% em tudo']);
  if (S.perm.ima) L.push(['🧲', 'Ímã ♾️', 'pra sempre', '+50% no trabalhar']);
  if (S.flag.colete) L.push(['🦺', 'Colete', 'próximo roubo', 'sem multa se der errado']);
  if (S.flag.dobro) L.push(['📅', 'Daily em dobro', 'próximo daily', '2×']);
  if (S.flag.semanalx) L.push(['🗓️', 'Semanal em dobro', 'próximo semanal', '2×']);
  if (S.perm.colete) L.push(['🦺', 'Colete ♾️', 'pra sempre', 'multa de roubo pela metade']);
  if (S.perm.seguro) L.push(['🛡️', 'Escudo ♾️', `${(S.escudo || { cargas: 2 }).cargas} cargas`, 'bloqueia roubo · recarga 1h30']);
  if (S.perm.raspadinha) L.push(['🎟️', 'Raspadinha de Ouro ♾️', 'todo dia', '1 grátis com prêmio 2×']);
  if (S.perm.dobro) L.push(['🎁', 'Daily em dobro ♾️', 'pra sempre', 'daily paga 2×']);
  if (S.perm.semanal) L.push(['📅', 'Semanal em dobro ♾️', 'pra sempre', 'semanal paga 2×']);
  const c = Y.cargo(); L.push(['💼', `Carreira: ${c.c[1]}`, `${c.c[2]}×`, 'no trabalhar']);
  if (!ev.off) L.push([ev.em, `Evento: ${ev.nome}`, `⏳ ${ev.falta} min`, ev.desc]);
  if (Y.sessaoAtiva()) L.push(['👯', 'Jogo do time', '⏳ ' + Y.relogio(S.sessao.ate - ag), 'lucro e prejuízo divididos']);
  return `<div class="bonus">${L.map(([e, n, v, d]) => `<div><em>${e}</em><span><b>${n}</b><small>${d}</small></span><i class="num">${v}</i></div>`).join('')}</div>`; };
Y.view('perfil', (el) => {
  const r = Y.rank(), pos = r.findIndex((x) => x[0] === Y.EU) + 1, c = Y.cargo(), vit = Object.entries(S.vit).filter(([k]) => NOMES[k]).sort((a, b) => b[1] - a[1]);
  const rl = S.titulos.includes('realeza'), wr = S.roubo + 3600e3 - Date.now();
  el.innerHTML = `<div class="box" style="display:flex;gap:14px;align-items:center;margin-top:14px">${Y.pfp(Y.EU, 86)}<div style="flex:1"><b style="font:800 italic 28px/1 var(--disp);text-transform:uppercase">${Y.esc(Y.nome(Y.EU))}</b><small style="display:block;color:var(--soft);margin-top:4px">${Y.nomeTit()}</small><small style="display:block;color:var(--soft)">${c.c[1]} · ${pos}º no ranking</small></div><button class="btn alt press" data-g="editperfil">✏️ Editar</button></div>
  ${Y.renascerHTML ? Y.renascerHTML() : ''}
  <h2>📊 Status</h2><div class="stat">
    <div><small>👛 Carteira</small><b class="num">🪙 ${fmt(S.saldo)}</b></div>${S.temCofre ? `<button class="press" data-g="cofre" style="text-align:left;color:var(--ink)"><small style="display:block;color:var(--soft);font-size:13px">🏦 Cofre (tocar)</small><b class="num" style="font-size:19px">🪙 ${fmt(S.cofre)}</b></button>` : ''}
    <div><small>🏆 Ranking</small><b class="num">${pos}º de ${r.length}</b></div>
    <div><small>📈 Total ganho</small><b class="num" style="color:var(--green)">+${fmt(S.st.ganho)}</b></div><div><small>📉 Total perdido</small><b class="num" style="color:var(--red)">-${fmt(S.st.perdido)}</b></div>
    <div><small>🎲 Apostas feitas</small><b class="num">${S.st.apostas}</b></div><div><small>🔥 Sequência</small><b class="num">${Y.flame(Math.max(2, S.st.seq), S.st.seq >= 2 ? "go2" : "")} ${S.st.seq} <small style="display:inline;font-size:13px">(melhor ${S.st.melhorSeq})</small></b></div>
    <div><small>💎 Maior prêmio</small><b class="num">${fmt(S.st.maior)}</b></div>
    <div><small>🦹 Roubos certos</small><b class="num">${S.st.roubos}</b></div><div><small>⚔️ Desafios ganhos</small><b class="num">${S.st.desafios}</b></div>
    <div><small>❓ Quizzes certos</small><b class="num">${S.st.quiz}</b></div><div><small>💼 Bicos feitos</small><b class="num">${S.trabN}</b></div>
  </div>
  <p class="sec" style="margin-top:10px">📌 Status só seu: conta o que você jogou (contra a Yuki e nos desafios), não o que o time fez.</p>
  <h2>✨ Bônus ativos</h2>${bonusHTML()}
  <h2>⏰ Recompensas</h2><div class="quad">${timer('Daily', '🎁', 'daily', 'daily', 'Pegar agora!')}${timer('Semanal', '📅', 'semanal', 'semanal', 'Pegar agora!')}${timer('Trabalhar', '💼', 'trab', 'trabalhar', 'Bora!')}${timer('Esmola', '🥺', 'esmola', 'esmola', S.saldo < 50 ? 'Pedir' : 'Só com menos de 50')}</div>
  <p class="sec" style="margin-top:10px">🦹 Roubo: ${wr > 0 ? 'volta em ' + Y.tempo(wr) : 'pronto'}</p>
  <h2>💼 Carreira</h2><div class="box"><b>${c.c[1]}</b><small style="display:block;color:var(--soft)">Ganha ${c.c[2]}× no trabalhar${c.p ? ` · próximo: ${c.p[1]} com ${c.p[0]} bicos` : ' · cargo máximo!'}</small>${c.p ? `<div class="bar"><i style="width:${Math.round(((S.trabN - c.c[0]) / (c.p[0] - c.c[0])) * 100)}%"></i></div>` : ''}</div>
  <h2>🏅 Vitórias por jogo</h2>${vit.length ? `<div class="vits">${vit.map(([k, n]) => `<span>${NOMES[k]} <b class="num">${n}</b></span>`).join('')}</div>` : '<p class="sec">Ainda nenhuma. Bora jogar!</p>'}
  <h2>🎒 Mochila</h2>${Y.mochilaHTML()}
  <h2>🏆 Títulos</h2><p class="sec">Só o título equipado vale. ${rl ? '👑 Realeza: você pode equipar um 2º título.' : 'Com 👑 Realeza dá pra usar 2.'} Toque pra equipar.</p>
  ${Object.entries(Y.TIT).sort((a, b) => S.titulos.includes(b[0]) - S.titulos.includes(a[0])).map(([k, t], ix, arr) => { const sep = ix && S.titulos.includes(arr[ix - 1][0]) && !S.titulos.includes(k) ? '<p class="lbl" style="margin-top:16px">🔒 Ainda não tem</p>' : ix === 0 && S.titulos.includes(k) ? '<p class="lbl">✅ Seus títulos</p>' : ''; const tem = S.titulos.includes(k), eq = S.titulo === k, eq2 = rl && S.titulo2 === k; const p = PROG[k] && !tem ? PROG[k]() : null;
    return sep + `<div class="row ${eq || eq2 ? 'on' : ''} ${tem ? '' : 'lock'}"><em>${t[0]}</em><div><b>${t[1]}${eq ? ' · equipado' : eq2 ? ' · 2º slot' : ''}</b><small>${t[5]}</small>${tem ? '' : `<small>${t[2] ? `🛍️ Na loja por ${fmt(t[2])}` : `🔒 ${t[3]}${p ? ` · <span class="num">${fmt(Math.min(p[0], p[1]))}/${fmt(p[1])}</span>` : ''}`}</small>`}</div>
    ${tem ? `<div style="display:flex;flex-direction:column;gap:6px">${eq ? '<span class="btn usando">✓ Usando</span>' : `<button class="btn press" data-eq="${k}">Usar</button>`}${rl && !eq && k !== 'realeza' ? `<button class="btn ${eq2 ? 'usando' : 'alt'} press" data-eq2="${k}">${eq2 ? '✓ Usando (2º)' : 'Usar no 2º'}</button>` : ''}</div>` : ''}</div>`; }).join('')}
  <div class="box" id="instbox">${Y.instalarHTML ? Y.instalarHTML() : ''}</div>
  ${Y.nuvem && Y.nuvem.nick ? `<div class="box" style="display:flex;align-items:center;gap:10px"><em style="font-style:normal;font-size:28px">👯</em><div style="flex:1"><b>Sair do grupo ao fechar o app</b><small style="display:block;color:var(--soft)">${(S.cfg || {}).sairGrupo ? 'Ligado: se fechar o app, você sai do grupo na hora.' : 'Desligado: você continua no grupo mesmo com o app fechado.'}</small></div><button class="tgl press ${(S.cfg || {}).sairGrupo ? 'on' : ''}" id="cfgsg" aria-label="Sair do grupo ao fechar o app"><i></i></button></div>` : ''}
  ${Y.nuvem && Y.nuvem.nick ? `<div class="box" style="display:flex;align-items:center;gap:10px"><em style="font-style:normal;font-size:28px">🔐</em><div style="flex:1"><b>Conta: ${Y.esc(Y.nuvem.nick)}</b><small style="display:block;color:var(--soft)">Salvo na nuvem. Entre com o mesmo apelido e PIN em qualquer aparelho.</small></div><button class="btn press" id="csair">Sair</button></div>` : ''}
`;
  $$('[data-ac]', el).forEach((b) => (b.onclick = () => Y[b.dataset.ac]()));
  const sg = el.querySelector('#cfgsg'); if (sg) sg.onclick = () => { S.cfg = S.cfg || {}; S.cfg.sairGrupo = !S.cfg.sairGrupo; save(); toast(S.cfg.sairGrupo ? '👯 Fechou o app = sai do grupo' : '👯 Você fica no grupo mesmo fechando o app'); Y.render(); };
  const cs = el.querySelector('#csair'); if (cs) cs.onclick = () => Y.confirma({ tit: '🚪 Sair da conta?', html: '<p class="sec" style="margin:8px 0">Seu progresso fica salvo na nuvem. Pra voltar, é só entrar com o mesmo apelido e PIN.</p>', sim: 'Sair', nao: 'Ficar', cor: 'red' }).then((ok) => ok && Y.nuvem.sair());
  $$('[data-eq]', el).forEach((b) => (b.onclick = () => { S.titulo = b.dataset.eq; if (S.titulo2 === S.titulo) S.titulo2 = null; save(); toast(`🏆 Agora você é ${Y.TIT[S.titulo][0]} ${Y.TIT[S.titulo][1]}`); Y.render(); }));
  $$('[data-eq2]', el).forEach((b) => (b.onclick = () => { const k = b.dataset.eq2; S.titulo2 = S.titulo2 === k ? null : k; save(); Y.render(); }));
  
});

const AVS = ['😎', '🐱', '🦊', '🐼', '🐯', '🐸', '🐵', '🦄', '🐲', '👻', '🤖', '👑'];
Y.jogo('editperfil', { em: '✏️', nome: 'Seu perfil', tag: '', tela: () => ({
  html: `<div style="display:grid;place-items:center;margin:10px 0" id="epv">${Y.pfp(Y.EU, 120)}</div>
    <p class="lbl">Apelido</p><div class="betin"><input id="epn" maxlength="16" value="${Y.esc(S.perfil.nome)}"></div>
    <p class="lbl">Foto</p><div class="two"><label class="go alt press" style="display:grid;place-items:center;margin:0;cursor:pointer">📷 Escolher foto<input type="file" accept="image/*" id="epf" hidden></label><button class="go alt press" id="eptira" style="margin:0">Tirar foto</button></div>
    <p class="lbl">Ou um emoji</p><div class="chips">${AVS.map((a) => `<button class="chip press ${!S.perfil.foto && S.perfil.av === a ? 'on' : ''}" data-av="${a}" style="font-size:24px">${a}</button>`).join('')}</div>
    <p class="lbl">Borda</p><div class="bordas">${Y.BASICAS.map((k) => `<button class="press ${(S.perfil.borda || 'vermelho') === k ? 'on' : ''}" data-bd="${k}">${Y.moldura(k)}${Y.BORDAS[k].n}</button>`).join('')}</div>
    <p class="lbl">Bordas de título</p><div class="bordas">${Object.keys(Y.TIT).map((k) => { const tem = S.titulos.includes(k); return `<button class="press ${tem ? '' : 'lock'} ${S.perfil.borda === k ? 'on' : ''}" data-bd="${k}" ${tem ? '' : `data-lock="${Y.TIT[k][1]}"`}>${Y.moldura(k)}${Y.TIT[k][1]}</button>`; }).join('')}</div>
    ${Y.bordasEspeciais ? Y.bordasEspeciais() : ''}
    <button class="go press" id="epok">Salvar</button>`,
  boot: () => { const p = () => { $('#epv').innerHTML = Y.pfp(Y.EU, 120); Y.topo(); };
    $$('[data-av]', Y.sheetEl).forEach((b) => (b.onclick = () => { S.perfil.av = b.dataset.av; S.perfil.foto = null; save(); $$('[data-av]', Y.sheetEl).forEach((x) => x.classList.toggle('on', x === b)); p(); }));
    $$('[data-bd]', Y.sheetEl).forEach((b) => (b.onclick = () => { if (b.dataset.lockmsg) return toast(b.dataset.lockmsg); if (b.dataset.lock) return toast(`🔒 Ganhe o título ${b.dataset.lock} pra usar essa borda`); S.perfil.borda = b.dataset.bd; save(); $$('[data-bd]', Y.sheetEl).forEach((x) => x.classList.toggle('on', x === b)); p(); }));
    $('#eptira').onclick = () => { S.perfil.foto = null; save(); p(); };
    $('#epf').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), z = 160; c.width = c.height = z; const k = Math.max(z / img.width, z / img.height), w = img.width * k, h = img.height * k; c.getContext('2d').drawImage(img, (z - w) / 2, (z - h) / 2, w, h); S.perfil.foto = c.toDataURL('image/jpeg', 0.82); save(); p(); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); };
    $('#epok').onclick = () => { S.perfil.nome = $('#epn').value.trim() || 'Você'; save(); Y.fecha(); toast('✨ Perfil salvo'); }; } }) });
}
