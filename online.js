// ================== desafios entre pessoas de verdade (o servidor sorteia e confere tudo) ==================
{
const { $, $$, S, toast, fmt, esc, EU } = Y;
if (Y.nuvem && Y.nuvem.call) {
const ON = {
  moeda: ['🪙', 'Moeda', 'Só 2 · melhor de 3. Quem escolhe o lado é sorteado e depois alterna.'],
  dado: ['🎲', 'Dado', '2 ou mais. Maior número ou acertar o número exato.'],
  jokenpo: ['✊', 'Jokenpô', 'Só 2 · quem fizer 3 pontos primeiro.'],
  corrida: ['🏇', 'Corrida', '2 ou mais · acerte o cavalo. Ninguém acertou = nova corrida.'],
  velha: ['❌', 'Velha', 'Só 2 · deu velha, tabuleiro novo.'],
  adivinha: ['🔢', 'Adivinha', '2 ou mais · número de 1 a 100 com dica ⬆️⬇️. Só vale o exato.'],
};
const SO2 = ['moeda', 'jokenpo', 'velha'];
const JKP = { pedra: '✊', papel: '✋', tesoura: '✌️' };
const call = Y.nuvem.call;
const arena = $('#arena');
const nome = (n) => (n === Y.nuvem.nick ? S.perfil.nome || n : n);
const pf = (n, s, o) => Y.pfp(n === Y.nuvem.nick ? EU : n, s, o);

// ---------- montar o desafio ----------
Y.jogo('desafio', { em: '⚔️', nome: 'Desafiar', tag: '', tela: () => {
  const reais = Object.keys(Y.REAIS).sort((a, b) => (Y.REAIS[b].online - Y.REAIS[a].online) || a.localeCompare(b));
  if (!reais.length) return { html: '<div class="box vazio" style="margin-top:12px"><em>⚔️</em><b>Ainda não tem ninguém pra desafiar</b><small>Manda o link pros seus amigos! Quem criar conta aparece aqui.</small></div>' };
  return { html: `
    <p class="lbl">Contra quem? (pode escolher vários)</p>
    <div class="pick">${reais.map((n) => `<button class="press" data-sel="${esc(n)}">${pf(n, 48)}${esc(n)}<small>${Y.REAIS[n].online ? '<span style="color:var(--green)">● online</span>' : Y.visto(n)}</small></button>`).join('')}</div>
    <p class="lbl">Qual jogo?</p><div class="games">${Object.entries(ON).map(([k, [e, n]]) => `<button class="press" data-j="${k}"><em>${e}</em>${n}</button>`).join('')}</div>
    <div id="dmodo" hidden><p class="lbl">Modo do dado</p><div class="two"><button class="chip press on" data-modo="maior">⬆️ Maior número</button><button class="chip press" data-modo="exato">🎯 Número exato</button></div></div>
    <p class="sec" id="dnota" style="margin-top:6px"></p>
    ${Y.apostaBox('Quanto cada um aposta?')}
    <button class="go press" id="dgo">⚔️ Desafiar</button>
    <p class="sec" style="font-size:12.5px;margin-top:8px">O convite vale 30 s. Quem não responder fica de fora. O dinheiro só sai quando a pessoa aceita.</p>`,
  boot: () => {
    const el = Y.sheetEl, sel = new Set(); let jogo = 'jokenpo', modo = 'maior';
    const pinta = () => {
      $$('[data-sel]', el).forEach((b) => b.classList.toggle('on', sel.has(b.dataset.sel)));
      $$('[data-j]', el).forEach((b) => b.classList.toggle('on', b.dataset.j === jogo));
      $('#dmodo', el).hidden = jogo !== 'dado';
      $$('[data-modo]', el).forEach((b) => b.classList.toggle('on', b.dataset.modo === modo));
      $('#dnota', el).textContent = ON[jogo][2];
    };
    $$('[data-sel]', el).forEach((b) => (b.onclick = () => { const n = b.dataset.sel; if (sel.has(n)) sel.delete(n); else { if (SO2.includes(jogo)) sel.clear(); sel.add(n); } pinta(); }));
    $$('[data-j]', el).forEach((b) => (b.onclick = () => { jogo = b.dataset.j; if (SO2.includes(jogo) && sel.size > 1) { const f = [...sel][0]; sel.clear(); sel.add(f); } pinta(); }));
    $$('[data-modo]', el).forEach((b) => (b.onclick = () => { modo = b.dataset.modo; pinta(); }));
    pinta();
    $('#dgo', el).onclick = async () => {
      if (!sel.size) return toast('Escolha contra quem');
      if (SO2.includes(jogo) && sel.size !== 1) return toast(`${ON[jogo][1]} é só de 2`);
      const v = Y.aposta(); if (!(v >= 10)) return toast('✍️ Aposta mínima de 10');
      if (v > S.saldo) return toast('💸 Saldo insuficiente');
      const lisos = [...sel].filter((n) => Y.REAIS[n] && Y.REAIS[n].saldo < v);
      if (lisos.length) return Y.confirma({ tit: '💸 Sem dinheiro', html: `<p class="sec" style="margin:8px 0"><b>${esc(lisos.join(', '))}</b> não tem ${fmt(v)} pra apostar. Tente um valor menor.</p>`, sim: 'Ok', nao: null });
      $('#dgo', el).disabled = true;
      const r = await call('cy_desafiar', { p_jogo: jogo, p_valor: v, p_convidados: [...sel], p_modo: jogo === 'dado' ? modo : null });
      $('#dgo', el).disabled = false;
      if (!r || r.erro) return toast({ saldo: '💸 Saldo insuficiente', ocupado: 'Você já está num desafio', so2: 'Esse jogo é só de 2', alvo: 'Jogador não encontrado', sessao: 'Entre de novo na conta' }[r && r.erro] || '📡 Não deu, tenta de novo');
      Y.fecha(true); await Y.nuvem.sobe(); abrir(r.id);
    };
  } };
} });

// ---------- convites que chegam ----------
const respondidos = new Set();
let convs = [];
const cardConvite = () => {
  let box = $('#convite'); if (!box) { box = document.createElement('div'); box.id = 'convite'; document.body.appendChild(box); }
  const c = convs.find((x) => !respondidos.has(x.id) && x.ate > Date.now());
  if (!c || D) { box.className = ''; box.innerHTML = ''; return; }
  const liso = S.saldo < c.valor, r = Math.ceil((c.ate - Date.now()) / 1000);
  box.className = 'on';
  box.innerHTML = `${pf(c.dono, 46)}<div class="ct"><b>⚔️ ${esc(c.dono)} te desafiou!</b><small>${ON[c.jogo][0]} ${ON[c.jogo][1]}${c.modo === 'exato' ? ' (número exato)' : ''} · 🪙 ${fmt(c.valor)}${c.outros.length ? ' · com ' + esc(c.outros.join(', ')) : ''}</small></div>
    <div class="cb">${liso ? '<button class="btn off" disabled>💸 Saldo insuficiente</button>' : `<button class="btn press" data-c="sim">Aceitar</button>`}<button class="btn alt press" data-c="nao">Recusar</button></div><span class="cr num">${r}s</span>`;
  $$('[data-c]', box).forEach((b) => (b.onclick = async () => {
    respondidos.add(c.id); cardConvite();
    const sim = b.dataset.c === 'sim';
    if (sim && Y.rodando && Y.rodando()) return toast('Termine a rodada antes');
    const x = await call('cy_responder', { p_id: c.id, p_sim: sim });
    if (!sim) return;
    if (!x || x.erro) return toast({ saldo: '💸 Saldo insuficiente', expirou: '⌛ O convite expirou', ocupado: 'Você já está num desafio' }[x && x.erro] || '📡 Não deu');
    Y.fecha(true); await Y.nuvem.sobe(); abrir(c.id);
  }));
};
const puxaConvites = async () => {
  if (D || document.hidden) return;
  try { const l = await call('cy_convites', {}); if (Array.isArray(l)) { const novos = l.filter((c) => !convs.find((x) => x.id === c.id)); convs = l.map((c) => ({ ...c, ate: Date.now() + c.resta * 1000 })); if (novos.length && navigator.vibrate) navigator.vibrate(120); } } catch (e) {}
  cardConvite();
};
setInterval(puxaConvites, 4000); setInterval(cardConvite, 1000); setTimeout(puxaConvites, 2000);

// ---------- arena ----------
let D = null, poll = null, ultVer = -1, viuVS = false, tick = null, ate = 0, mandando = false;
const fecharArena = async () => {
  clearInterval(poll); clearInterval(tick); D = null; ultVer = -1; viuVS = false;
  arena.classList.remove('on'); arena.innerHTML = ''; document.body.style.overflow = '';
  await Y.nuvem.sobe(); Y.render();
};
const abrir = (id) => {
  D = { id }; ultVer = -1; viuVS = false; cardConvite();
  arena.classList.add('on'); document.body.style.overflow = 'hidden';
  arena.innerHTML = '<div class="amid"><div class="msg">Entrando…</div></div>';
  const puxa = async () => { if (mandando) return; try { const d = await call('cy_duelo', { p_id: id }); if (d && !d.erro) mostra(d); } catch (e) {} };
  clearInterval(poll); poll = setInterval(puxa, 1000); puxa();
  clearInterval(tick); tick = setInterval(relogio, 250);
};
Y.nuvem.abrirDuelo = abrir;
const relogio = () => {
  const t = $('#atimer', arena); if (!t || !D || !D.d) return;
  const d = D.d, r = Math.max(0, Math.ceil((ate - Date.now()) / 1000));
  if (d.status === 'espera') { t.textContent = `⏳ ${r} s pros convites`; t.className = 'atimer on'; return; }
  if (d.status !== 'jogo') { t.className = 'atimer'; return; }
  const minha = minhaVez(d);
  t.textContent = minha ? `⏳ ${r} s pra você jogar` : `⏳ ${r} s`; t.className = 'atimer on' + (minha && r < 10 ? ' urg' : '');
};
const eu = (d) => d.eu;
const idx = (d) => d.vivos.indexOf(d.eu);
const simult = (d) => ['jokenpo', 'corrida'].includes(d.jogo) || (d.jogo === 'dado' && d.modo === 'exato');
const minhaVez = (d) => {
  if (d.status !== 'jogo' || idx(d) < 0) return false;
  if (simult(d)) return !(d.estado.esc && d.estado.esc[d.eu]);
  if (d.jogo === 'moeda') return d.estado.quem === idx(d);
  return d.vez === idx(d);
};
const daVez = (d) => (simult(d) ? null : d.jogo === 'moeda' ? d.vivos[d.estado.quem] : d.vivos[d.vez]);
const joga = async (v) => {
  if (mandando) return; mandando = true;
  $$('#amid button', arena).forEach((b) => (b.disabled = true));
  try { const d = await call('cy_jogar', { p_id: D.id, p_j: v === undefined ? {} : { v } }); if (d && !d.erro) mostra(d, true); else if (d && d.erro && d.erro !== 'ja') toast('Não deu: ' + d.erro); } catch (e) { toast('📡 Sem conexão'); }
  mandando = false;
};

const plHTML = (d, n, s) => {
  const fora = d.status === 'jogo' && !d.vivos.includes(n);
  const pts = d.estado.pts && ['moeda', 'jokenpo'].includes(d.jogo) && d.status !== 'espera' ? d.estado.pts[d.vivos.indexOf(n)] : '';
  let st = '';
  if (d.status === 'espera') st = d.jog.includes(n) ? '✓ entrou' : d.respostas[n] === 'nao' ? '✕ recusou' : '⏳ vendo o convite…';
  else if (fora) st = '🚪 saiu';
  else if (d.status === 'jogo' && simult(d)) st = d.estado.esc[n] ? '✓ escolheu' : '🤔 escolhendo…';
  else if (d.status === 'jogo' && daVez(d) === n) st = n === d.eu ? '🎯 sua vez' : '🎯 vez dele';
  else if (d.jogo === 'dado' && d.estado.rolos && d.estado.rolos[n]) st = '🎲 ' + d.estado.rolos[n];
  const venc = d.vencedores && d.vencedores.includes(n);
  return `<div class="pl ${fora || (d.status === 'espera' && !d.jog.includes(n)) ? 'out' : ''} ${d.status === 'jogo' && daVez(d) === n ? 'turn' : ''}">${pf(n, s, { crown: venc })}<b>${esc(nome(n))}</b><span class="sc num">${pts === '' || pts === undefined ? '' : pts}</span><small>${st}</small></div>`;
};

const meio = (d) => {
  const e = d.estado, minha = minhaVez(d), quem = daVez(d);
  const log = e.log ? `<div class="msg" style="font-size:19px">${esc(e.log)}</div>` : '';
  const esperando = (t) => `<p class="sub">${t}</p>`;
  if (d.status === 'espera') return `<div class="msg">Esperando os jogadores…</div><p class="sub">Quem aceitar aparece aqui. Se ninguém aceitar, o dinheiro volta.</p>${d.dono === d.eu ? '<button class="go alt press" id="dcanc" style="margin-top:10px">Cancelar desafio</button>' : ''}`;
  if (d.status === 'fim' || d.status === 'cancelado') {
    const ganhei = d.vencedores.includes(d.eu);
    return `${log}<div class="msg" style="font-size:30px;margin-top:10px">${d.status === 'cancelado' ? '↩️ Dinheiro de volta' : ganhei ? `🏆 Você ganhou +${fmt(e.parte)}!` : '😿 Não foi dessa vez'}</div>
      ${d.jogo === 'velha' && e.tab ? tabuleiro(d, false) : ''}<button class="go press" id="dfim" style="margin-top:14px">Voltar</button>`;
  }
  if (d.jogo === 'moeda') return `${log}<div style="font-size:64px;text-align:center">${e.res ? (e.res === 'cara' ? '🙂' : '👑') : '🪙'}</div>${minha ? `<p class="sub">Sua vez de escolher o lado</p><div class="two"><button class="go press" data-v="cara">🙂 Cara</button><button class="go press" data-v="coroa">👑 Coroa</button></div>` : esperando(`${esc(nome(quem))} está escolhendo…`)}`;
  if (d.jogo === 'jokenpo') {
    const u = e.ultimo ? `<div class="score">${d.vivos.map((n) => JKP[e.ultimo[n]] || '❔').join('<span>×</span>')}</div>` : '';
    return `${log}${u}${minha ? `<p class="sub">Escolha em segredo</p><div class="games">${Object.entries(JKP).map(([k, em]) => `<button class="press" data-v="${k}"><em>${em}</em>${k}</button>`).join('')}</div>` : esperando(`Você foi de ${JKP[e.esc[d.eu]] || '…'} · esperando o outro`)}`;
  }
  if (d.jogo === 'corrida') {
    const pista = e.res ? `<div class="reveal">${[1, 2, 3, 4, 5].map((c) => `<div class="${c === e.res ? 'ok' : ''}"><span>🏇</span><b>Cavalo ${c}</b>${c === e.res ? '🏁 ganhou' : ''}</div>`).join('')}</div>` : '';
    return `${log}${pista}${minha ? `<p class="sub">Em qual cavalo você aposta?</p><div class="games">${[1, 2, 3, 4, 5].map((c) => `<button class="press" data-v="${c}"><em>🏇</em>Cavalo ${c}</button>`).join('')}</div>` : esperando(`Você foi no cavalo ${e.esc[d.eu] || '…'} · esperando os outros`)}`;
  }
  if (d.jogo === 'dado' && d.modo === 'exato') return `${log}<div style="font-size:60px;text-align:center">${e.res ? ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][e.res] : '🎲'}</div>${minha ? `<p class="sub">Chute o número do dado</p><div class="games">${[1, 2, 3, 4, 5, 6].map((c) => `<button class="press" data-v="${c}"><em>${['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][c]}</em>${c}</button>`).join('')}</div>` : esperando(`Você chutou ${e.esc[d.eu] || '…'} · esperando os outros`)}`;
  if (d.jogo === 'dado') { const r = e.rolos || {}; return `${log}<div class="reveal">${Object.entries(r).map(([n, v]) => `<div><span>🎲</span><b>${esc(nome(n))}</b>${['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][v]} ${v}</div>`).join('')}</div>${minha ? '<button class="go press" data-v="rolar" style="margin-top:10px">🎲 Rolar o dado</button>' : esperando(`${esc(nome(quem))} vai rolar…`)}`; }
  if (d.jogo === 'velha') return `${log}${tabuleiro(d, minha)}${minha ? esperando(`Sua vez (você é ${idx(d) === e.x ? '❌' : '⭕'})`) : esperando(`Vez de ${esc(nome(quem))}`)}`;
  if (d.jogo === 'adivinha') {
    const ds = (e.dicas || []).slice(-6).reverse();
    return `${log}<div class="reveal">${ds.map((h) => `<div><b>${esc(nome(h.n))}</b>${h.v} ${h.d}</div>`).join('') || '<p class="sub">Número de 1 a 100. Só vale o exato!</p>'}</div>${minha ? `<div class="betin" style="margin-top:10px"><input id="achute" inputmode="numeric" maxlength="3" placeholder="Seu chute (1 a 100)"></div><button class="go press" id="adgo" style="margin-top:8px">🔢 Chutar</button>` : esperando(`${esc(nome(quem))} está pensando…`)}`;
  }
  return log;
};
const tabuleiro = (d, ativo) => { const e = d.estado; return `<div class="ttt">${e.tab.map((c, i) => `<button class="${c === 'X' ? 'mx' : c === 'O' ? 'mo' : ''} ${(e.linha || []).includes(i) ? 'w' : ''}" ${ativo && !c ? `data-v="${i}"` : 'disabled'}>${c === 'X' ? '✕' : c === 'O' ? '○' : ''}</button>`).join('')}</div>`; };

const mostra = (d, forca) => {
  if (!D) return;
  ate = Date.now() + d.resta * 1000;
  if (!forca && d.versao === ultVer) return; ultVer = d.versao; D.d = d;
  const outros = d.jog.concat(d.status === 'espera' ? d.convidados.filter((n) => !d.jog.includes(n)) : []).filter((n) => n !== d.eu);
  const big = outros.length > 3 ? 52 : 68;
  const vsAgora = d.status === 'jogo' && !viuVS;
  arena.innerHTML = `<div class="ahead"><b>${ON[d.jogo][0]} ${ON[d.jogo][1]}</b><span class="pot num">${d.status === 'espera' ? `🪙 ${fmt(d.valor)} cada` : `🏆 ${fmt(d.valor * d.jog.length)}`}</span></div>
    <div class="side top">${outros.map((n) => plHTML(d, n, big)).join('')}</div>
    <div class="atimer" id="atimer"></div><div class="amid" id="amid">${meio(d)}</div>
    <div class="side bot">${plHTML(d, d.eu, 80)}</div>
    ${vsAgora ? `<div class="vs"><div class="smoke"></div><div class="cut"></div><div class="t">VS</div></div>` : ''}`;
  if (vsAgora) { viuVS = true; Y.golpe(); setTimeout(() => $('.vs', arena)?.remove(), 2200); }
  relogio();
  $$('#amid [data-v]', arena).forEach((b) => (b.onclick = () => joga(b.dataset.v === 'rolar' ? undefined : b.dataset.v)));
  const ad = $('#adgo', arena); if (ad) { const inp = $('#achute', arena); const vai = () => { const n = parseInt(inp.value, 10); if (!(n >= 1 && n <= 100)) return toast('Chute de 1 a 100'); joga(n); }; ad.onclick = vai; inp.onkeydown = (ev) => { if (ev.key === 'Enter') vai(); }; setTimeout(() => inp.focus(), 50); }
  const cc = $('#dcanc', arena); if (cc) cc.onclick = async () => { await call('cy_sair_duelo', { p_id: D.id }); };
  const fm = $('#dfim', arena); if (fm) fm.onclick = fecharArena;
  if ((d.status === 'fim' || d.status === 'cancelado')) {
    clearInterval(poll);
    if (!D.pago) { D.pago = true; Y.nuvem.sobe(); if (d.vencedores.includes(d.eu)) { Y.chuva && Y.chuva(16); S.st.desafios = (S.st.desafios || 0) + 1; } }
  }
};

// fechar o app no meio do desafio = sair na hora (regras de saída valem no servidor)
window.addEventListener('pagehide', () => { if (D && D.d && D.d.status === 'jogo') Y.nuvem.sairJa(D.id); });
// recarregou com desafio aberto: volta pra ele
setTimeout(async () => { try { const id = await call('cy_meu_duelo', {}); if (id) abrir(id); } catch (e) {} }, 1200);
}
}
