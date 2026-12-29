// ================== eventos: loteria das 20h e roleta russa de hora em hora ==================
{
const { $, $$, rnd, pick, shuffle, fmt, esc, S, save, toast, EU } = Y;
const evt = $('#evt');
const hoje = () => new Date().toLocaleDateString('pt-BR');
const semente = (txt) => { let n = 7; for (const c of txt) n = (n * 31 + c.charCodeAt(0)) % 2147483647; return () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; }; };
const PRECO = 50;
Y.LOT_PRECO = PRECO;
const esp = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- loteria ----------
const lot = () => { if (S.loteria.dia !== hoje()) S.loteria = { dia: hoje(), bil: 0 }; return S.loteria; };
Y.mega = () => (S.mega && S.mega.dia === hoje() ? S.mega : null);
Y.lotMax = () => (Y.mega() ? 50 : 20);
Y.lotJogadores = () => { const r = semente('lot' + hoje()); const l = Object.keys(S.bots).map((n) => [n, Math.floor(r() * 9)]).filter((x) => x[1] > 0); if (Y.mega()) l.push(['Yuki', 50]);
  if (lot().bil) l.push([EU, lot().bil]); return l.sort((a, b) => b[1] - a[1]); };
Y.lotInfo = () => { const j = Y.lotJogadores(), tot = j.reduce((a, x) => a + x[1], 0); return { j, tot, pote: tot * PRECO + 500 + (Y.mega() ? Y.mega().valor : 0), eu: lot().bil, ch: tot ? lot().bil / tot : 0, max: Y.lotMax() }; };
Y.soltaMega = () => { if (Y.mega()) return; const valor = (rnd(5, 20)) * 10000; S.mega = { dia: hoje(), valor }; save(); Y.notifica({ tipo: 'info', cor: 'lot', de: 'Yuki', tit: '💰 MEGA POTE na loteria!', txt: `A Yuki entrou com 50 bilhetes e +${fmt(valor)} no pote. Hoje dá pra comprar até 50 bilhetes!` }); Y.render(); };
Y.addBil = (n) => { lot().bil += n; save(); };
Y.usarPacote = (q) => { q = Math.min(q, S.inv.pacote || 0); if (!q) return toast('Você não tem pacote de bilhetes'); S.inv.pacote -= q; if (!S.inv.pacote) delete S.inv.pacote; lot().bil += q * 5; save(); toast(`🎟️ +${q * 5} bilhetes! Sorteio às 20h`); Y.render(); };
Y.compraBil = (q) => { const MAXB = Y.lotMax(); lot().comp = lot().comp || 0; q = Math.min(q, MAXB - lot().comp); if (q <= 0) return toast(`🎫 Você já comprou ${MAXB} bilhetes hoje (pacotes da mochila não têm limite)`); lot().comp += q; if (S.saldo < q * PRECO) return toast('💸 Saldo insuficiente'); lot().bil += q; Y.mexe(-q * PRECO, { pessoal: true }); toast(`🎟️ +${q} bilhete${q > 1 ? 's' : ''}! Sorteio às 20h`); Y.render(); };

const abreEvt = (cls, html) => { Y.golpe(cls === 'ouro' ? 'ouro' : ''); evt.className = 'evt on ' + cls; evt.innerHTML = html; Y.bloqueado = true; if (cls === 'ouro') Y.pausa(true); document.body.style.overflow = 'hidden'; };
const fechaEvt = () => { Y.golpe(evt.classList.contains('ouro') ? 'ouro' : ''); setTimeout(() => { evt.className = 'evt'; evt.innerHTML = ''; Y.bloqueado = false; Y.pausa(false); if (!$('#mesa').classList.contains('on') && !$('#arena').classList.contains('on')) document.body.style.overflow = ''; Y.render(); }, 250); };

Y.sorteio = (espera = 60) => {
  const I = Y.lotInfo(); if (!I.j.length) return toast('Ninguém comprou bilhete hoje');
  abreEvt('ouro', `<div class="eh"><b>🎫 Loteria da Yuki</b><span class="pill gold">${hoje()}</span></div>
    <div class="lpote"><small>PRÊMIO</small><b class="num" id="lpv">🪙 0</b></div>
    <div class="lcont" id="lcont"><small>O sorteio começa em</small><b class="num" id="lct">${espera}</b><span class="sub">Tudo pausado. Quem estava jogando volta do mesmo jeito depois.</span></div>
    <div class="lreel" id="lreel" hidden><i class="ptr"></i><div class="strip" id="strip"></div></div>
    <div class="lwin" id="lwin"></div>
    <div class="llist">${I.j.map(([n, b]) => `<div class="${n === EU ? 'me' : ''}">${Y.pfp(n, 36)}<b>${esc(Y.nome(n))}</b><span class="num">🎟️ ${b}</span><span class="bar"><i style="width:${(b / I.j[0][1]) * 100}%"></i></span><span class="num pc">${((b / I.tot) * 100).toFixed(1).replace('.', ',')}%</span></div>`).join('')}</div>
    <button class="go press" id="lsai" hidden>↩️ Voltar pro que eu estava fazendo</button>`);
  // pote sobe contando
  const t0 = performance.now(); const conta = () => { const k = Math.min(1, (performance.now() - t0) / 1400); $('#lpv').textContent = '🪙 ' + fmt(I.pote * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(conta); }; requestAnimationFrame(conta);
  let n = espera; const tm = setInterval(() => { n--; const e = $('#lct'); if (e) e.textContent = n; if (n <= 0) { clearInterval(tm); roda(); } }, 1000);
  const roda = () => {
    $('#lcont').hidden = true; $('#lreel').hidden = false;
    const r = Math.random() * I.tot; let a = 0; const ven = I.j.find(([, b]) => (a += b) > r)[0];
    const pool = I.j.flatMap(([nn, b]) => Array(Math.max(1, Math.round((b / I.tot) * 20))).fill(nn));
    const fita = Array.from({ length: 60 }, () => pick(pool)); fita[52] = ven;
    const strip = $('#strip'); strip.innerHTML = fita.map((nn) => `<span>${Y.pfp(nn, 64)}<small>${esc(Y.nome(nn))}</small></span>`).join('');
    const w = 84, alvo = 52 * w - ($('#lreel').clientWidth / 2 - w / 2) + rnd(-20, 20);
    strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-alvo}px)` }], { duration: 6500, easing: 'cubic-bezier(.08,.6,.12,1)', fill: 'forwards' });
    setTimeout(() => {
      const eu = ven === EU; S.loteria.bil = 0; S.loteria.comp = 0; save();
      if (eu) { S.st.ganho += I.pote; S.vit.loteria = (S.vit.loteria || 0) + 1; Y.mexe(I.pote, { pessoal: true }); } else if (S.bots[ven] != null) S.bots[ven] += I.pote;
      $('#lwin').innerHTML = `<div class="wcard">${Y.pfp(ven, 96, { cor: ['#ffd43b', '#b86b00'] })}<small>🥁 E o vencedor é...</small><b>${esc(Y.nome(ven))}${eu ? ' (VOCÊ!)' : ''}</b><span class="num">+ 🪙 ${fmt(I.pote)}</span></div>`;
      Y.chuva(eu ? 50 : 24); $('#lsai').hidden = false; $('#lsai').onclick = fechaEvt;
      Y.notifica({ tipo: 'info', cor: 'lot', de: ven, tit: '🎫 Resultado da loteria', txt: `${Y.nome(ven)} levou ${fmt(I.pote)}` });
    }, 6800);
  };
};

// ---------- roleta russa da Yuki ----------
const rrChave = () => { const d = new Date(); return `${hoje()} ${d.getHours()}`; };
const rrNovo = (teste) => { const r = semente('rr' + rrChave() + (teste ? Date.now() : '')); const p0 = 10000 + Math.floor(r() * 31) * 1000; return { k: teste ? 'teste' + Date.now() : rrChave(), p0, entrada: Math.round(p0 * 0.1), fecha: Date.now() + (teste ? 15e3 : 60e3), jog: [], eu: false, rodou: false }; };
Y.rr = null;
Y.rrEntrar = async () => { const e = Y.rr; if (!e || Date.now() > e.fecha) return toast('🔫 As entradas já fecharam'); if (e.eu) return toast('Você já está na roda');
  const pote = e.p0 + e.entrada * e.jog.length;
  const ok = await Y.confirma({ cor: 'rr', tit: '🔫 Roleta Russa da Yuki', html: `<p class="sec" style="margin:6px 0 2px">O pote é de <b>${fmt(pote)}</b>. Para entrar deve pagar 10%:</p><div class="mbig num">🪙 ${fmt(e.entrada)}</div><p class="sec">Fecha em ${Math.max(0, Math.ceil((e.fecha - Date.now()) / 1000))} s · ${e.jog.length} já na roda</p>`, sim: '💸 Pagar e entrar', nao: 'Recusar', simOff: S.saldo < e.entrada ? '💸 Saldo insuficiente' : '' });
  if (!ok) return S.saldo < e.entrada ? 'saldo' : false; if (Date.now() > e.fecha) return toast('🔫 As entradas fecharam'); if (S.saldo < e.entrada) return toast(`💸 A entrada é ${fmt(e.entrada)}`);
  e.eu = true; Y.mexe(-e.entrada, { pessoal: true }); toast(`🔫 Você entrou! Começa em ${Math.ceil((e.fecha - Date.now()) / 1000)} s`); Y.render(); return true; };
const rrAbrir = (teste) => { Y.rr = rrNovo(teste); const e = Y.rr;
  shuffle(Object.keys(S.bots)).slice(0, rnd(2, 5)).filter((b) => S.bots[b] >= e.entrada).forEach((b) => { S.bots[b] -= e.entrada; e.jog.push(b); });
  Y.notifica({ tipo: 'rr', cor: 'rr', de: 'Yuki', tit: '🔫 A Yuki começou uma Roleta Russa!', txt: `Pote ${fmt(e.p0)} · entrada ${fmt(e.entrada)} · ${teste ? '15 s' : '1 min'} pra entrar`, st: 'pend' });
  Y.render(); };
const rrJogar = () => {
  const e = Y.rr; e.rodou = true; S.notif.forEach((n) => { if (n.tipo === 'rr' && n.st === 'pend') n.st = 'fim'; });
  const jog = [...e.jog, ...(e.eu ? [EU] : [])]; if (jog.length < 2) { if (e.eu) { Y.mexe(e.entrada, { pessoal: true }); toast('🔫 Ninguém mais entrou, devolvi sua entrada'); } Y.rr = null; return Y.render(); }
  const pote = e.p0 + e.entrada * jog.length;
  if (!e.eu) { const w = pick(jog); S.bots[w] += pote; save(); Y.notifica({ tipo: 'info', cor: 'rr', de: w, tit: '🔫 Roleta russa acabou', txt: `${w} sobreviveu e levou ${fmt(pote)}` }); Y.rr = null; return Y.render(); }
  const vivos = jog.slice(), N = jog.length, R = 130;
  abreEvt('sangue', `<div class="eh"><b>🔫 Roleta Russa da Yuki</b><span class="pill red num">🏆 ${fmt(pote)}</span></div>
    <div class="roda" id="roda">${jog.map((n, i) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return `<div class="rp" data-p="${n}" style="left:calc(50% + ${Math.round(Math.cos(a) * R)}px);top:calc(50% + ${Math.round(Math.sin(a) * R)}px)">${Y.pfp(n, 58)}<small>${esc(Y.nome(n))}</small></div>`; }).join('')}<div class="gun" id="gun"><svg viewBox="0 0 120 60" width="110" height="55"><rect x="52" y="14" width="64" height="12" rx="3" fill="#cfd3da"/><rect x="52" y="16" width="64" height="3" fill="#fff" opacity=".6"/><circle cx="50" cy="26" r="15" fill="#9aa0aa" stroke="#4a4e55" stroke-width="3"/><circle cx="50" cy="26" r="4" fill="#4a4e55"/><path d="M22 18h22v18l-6 22H18l6-22z" fill="#7a4520" stroke="#3b200d" stroke-width="3"/><path d="M40 36q6 10 0 14" fill="none" stroke="#4a4e55" stroke-width="4"/></svg></div></div>
    <div class="msg" id="rrm">Girando…</div><div class="chambers" id="rrc"></div><button class="go press" id="rrb" hidden>😰 Puxar o gatilho</button><button class="go alt press" id="rrs" hidden>Fechar</button>`);
  let bala = rnd(0, 5), tiro = 0, giro = 0;
  const cam = () => { $('#rrc').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < tiro ? 'f' : ''}"></i>`).join(''); }; cam();
  const vez = async () => {
    if (vivos.length === 1) { const w = vivos[0], eu = w === EU; $('#rrm').innerHTML = `🏆 ${esc(Y.nome(w))} sobreviveu e levou ${fmt(pote)}!`; $('#gun').textContent = '👑';
      if (e.acabou) return; e.acabou = true; if (eu) { S.saldo += e.entrada; Y.fim(pote - e.entrada, 'roletarussa', e.entrada); Y.chuva(40); } else S.bots[w] += pote; save(); Y.rr = null; $('#rrs').hidden = false; $('#rrs').textContent = 'Fechar'; $('#rrs').onclick = fechaEvt; return; }
    const alvo = pick(vivos), i = jog.indexOf(alvo), ang = (i / N) * 360; const atual = ((giro % 360) + 360) % 360;
    giro += 720 + ((ang - atual + 360) % 360); $('#gun').style.transform = `translate(-50%,-50%) rotate(${giro - 90}deg)`; $('#rrm').textContent = 'Girando…';
    $$('.rp').forEach((p) => p.classList.remove('alvo'));
    await esp(2300); $(`.rp[data-p="${CSS.escape(alvo)}"]`).classList.add('alvo');
    if (alvo === EU) { $('#rrm').textContent = 'Parou em você! 😰'; const b = $('#rrb'); b.hidden = false; await new Promise((res) => { const t = setTimeout(res, 8000); b.onclick = () => { clearTimeout(t); res(); }; }); b.hidden = true; }
    else { $('#rrm').textContent = `Parou em ${Y.nome(alvo)}…`; await esp(1300); }
    const morre = tiro === bala && !(alvo === EU && Math.random() < Y.sorte() * 0.5);
    if (morre) { $(`.rp[data-p="${CSS.escape(alvo)}"]`).classList.add('morto'); vivos.splice(vivos.indexOf(alvo), 1); $('#rrm').textContent = `💥 ${Y.nome(alvo)} caiu!`; evt.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 300 });
      if (alvo === EU) { S.saldo += e.entrada; Y.fim(-e.entrada, 'roletarussa', e.entrada); $('#rrs').hidden = false; $('#rrs').textContent = 'Sair (o jogo continua sem você)'; $('#rrs').onclick = () => { if (!e.acabou) { e.acabou = true; const w = pick(vivos); S.bots[w] += pote; Y.rr = null; save(); Y.notifica({ tipo: 'info', cor: 'rr', de: w, tit: '🔫 Roleta russa acabou', txt: `${w} sobreviveu e levou ${fmt(pote)}` }); } fechaEvt(); }; }
      bala = rnd(0, 5); tiro = 0; }
    else { $('#rrm').textContent = `😮‍💨 Click… ${Y.nome(alvo)} escapou`; tiro++; }
    cam(); await esp(1400); if (!e.acabou && evt.classList.contains('on')) vez(); };
  setTimeout(vez, 700);
};
Y.rrTeste = () => { if (Y.rr && !Y.rr.rodou) return toast('Já tem uma roleta aberta'); rrAbrir(true); };

// ---------- relógio dos eventos ----------
const tick = () => {
  const d = new Date(), h = d.getHours(), m = d.getMinutes(), dia = hoje(), av = (k, f) => { const c = dia + k; if (!S.avisos[c]) { S.avisos[c] = 1; save(); f(); } };
  const I = Y.lotInfo();
  if (h === 19 && m < 30) av('19:00', () => Y.notifica({ tipo: 'info', cor: 'lot', de: 'Yuki', tit: '🎫 Loteria às 20h!', txt: `Falta 1 hora. Pote de ${fmt(I.pote)}` }));
  if (h === 19 && m >= 30 && m < 50) av('19:30', () => Y.notifica({ tipo: 'info', cor: 'lot', de: 'Yuki', tit: '🎫 Loteria em 30 min!', txt: `Pote de ${fmt(I.pote)}. Ainda dá pra comprar bilhete` }));
  if (h === 19 && m >= 50 && m < 59) av('19:50', () => Y.notifica({ tipo: 'info', cor: 'lot', de: 'Yuki', tit: '🎫 Loteria em 10 min!', txt: 'Última chance de comprar bilhete' }));
  if (h === 19 && m === 59) av('sorteio', () => Y.sorteio(60 - d.getSeconds()));
  if (Y.nuvem && Y.nuvem.call) { /* roleta e mega pote vêm do servidor */ } else if (m === 30 && (!Y.rr || Y.rr.k !== rrChave()) && !evt.classList.contains('on')) { const k = rrChave(); if (!S.avisos['rr' + k]) { S.avisos['rr' + k] = 1; save(); rrAbrir(false); } }
  if (!(Y.nuvem && Y.nuvem.call) && Y.rr && !Y.rr.rodou && Date.now() > Y.rr.fecha && !evt.classList.contains('on')) rrJogar();
  // mega pote: alguns dias, até 3h antes do sorteio
  const rM = semente('mega' + dia), megaHoje = rM() < 0.4, megaMin = 17 * 60 + Math.floor(rM() * 150);
  if (!(Y.nuvem && Y.nuvem.call) && megaHoje && h * 60 + m >= megaMin && h < 20 && !Y.mega()) Y.soltaMega();
  // loja nova, recompensas prontas, eventos
  av('loja' + h, () => { if (S.avisos.lojaInit) Y.notifica({ tipo: 'info', cor: 'loja', tit: '🛍️ A loja atualizou!', txt: 'Itens novos no estoque. Corre que acaba!' }); S.avisos.lojaInit = 1; });
  [['trab', '💼 Hora de trabalhar!', 'O trabalhar já está liberado'], ['daily', '🎁 Daily liberado!', 'Seu presente diário está esperando'], ['semanal', '📅 Semanal liberado!', 'Pega o prêmio da semana']].forEach(([k, t, x]) => { if (Y.espera[k]() <= 0) av(k + (S[k] || 0), () => Y.notifica({ tipo: 'info', cor: 'pronto', tit: t, txt: x })); });
  const mm = Math.floor(Date.now() / 60000), ciclo = Math.floor(mm / 25), dentro = mm % 25, ev = Y.evento();
  if (dentro < 15 && !ev.off) av('ev' + ciclo, () => Y.notifica({ tipo: 'info', cor: 'ev', tit: `${ev.em} Evento começou: ${ev.nome}`, txt: `${ev.desc} · dura 15 min` }));
  if (dentro >= 15 && S.avisos[dia + 'ev' + ciclo]) av('evf' + ciclo, () => { const e2 = Y.EVENTOS[ciclo % Y.EVENTOS.length]; Y.notifica({ tipo: 'info', cor: 'ev', tit: `${e2[1]} Evento acabou: ${e2[2]}`, txt: 'O próximo começa em 10 min' }); });
  // limpa avisos velhos
  const ks = Object.keys(S.avisos); if (ks.length > 60) { ks.slice(0, ks.length - 30).forEach((k) => delete S.avisos[k]); save(); }
};
// ================== loteria e roleta russa iguais pra todo mundo (servidor) ==================
if (Y.nuvem && Y.nuvem.call) {
  const call = Y.nuvem.call, euN = Y.nuvem.nick, id = (n) => (n === euN ? EU : n);
  let L = null;
  const espelha = () => { if (!L) return; S.loteria = { dia: hoje(), bil: L.eu, comp: L.comprei }; };
  Y.lotPuxa = async () => { try { const r = await call('cy_lot_info', {}); if (r && !r.erro) { const tinha = L && L.mega; L = r; espelha(); if (r.mega && !tinha && !r.sorteado && !S.avisos['mega' + r.dia]) { S.avisos['mega' + r.dia] = 1; Y.notifica({ tipo: 'info', cor: 'lot', de: 'Yuki', tit: '💰 MEGA POTE na loteria!', txt: `A Yuki entrou com 50 bilhetes e +${fmt(r.mega)} no pote. Hoje dá pra comprar até 50 bilhetes!` }); } if (document.querySelector('#v-inicio.on') && !document.querySelector('#sheet.on')) Y.render(); } } catch (e) {} return L; };
  Y.mega = () => (L && L.mega ? { dia: hoje(), valor: L.mega } : null);
  Y.lotMax = () => (L ? L.max : 20);
  Y.lotJogadores = () => (L ? L.lista.map((x) => [id(x.n), x.b]) : []);
  Y.lotInfo = () => { const j = Y.lotJogadores(), tot = L ? L.tot : 0; return { j, tot, pote: L ? L.pote : 500, eu: L ? L.eu : 0, ch: tot && L ? L.eu / tot : 0, max: Y.lotMax() }; };
  Y.soltaMega = () => {};
  const ERRL = { fechado: '🔒 As compras fecharam (sorteio às 20h)', limite: `🎫 Você já chegou no limite de hoje`, saldo: '💸 Saldo insuficiente' };
  Y.compraBil = async (q) => { const r = await call('cy_lot_comprar', { p_qtd: q }); if (!r || r.erro) return toast(ERRL[r && r.erro] || '📡 Não deu'); await Y.nuvem.sobe(); await Y.lotPuxa(); toast(`🎟️ +${r.qtd} bilhete${r.qtd > 1 ? 's' : ''}! Sorteio às 20h`); Y.render(); };
  Y.usarPacote = async (q) => { q = Math.min(q, S.inv.pacote || 0); if (!q) return toast('Você não tem pacote de bilhetes'); const r = await call('cy_lot_pacote', { p_qtd: q }); if (!r || r.erro) return toast(r && r.erro === 'limite' ? '🎫 Máximo de 10 pacotes por dia' : ERRL[r && r.erro] || '📡 Não deu'); S.inv.pacote -= r.qtd; if (!S.inv.pacote) delete S.inv.pacote; save(); await Y.lotPuxa(); toast(`🎟️ +${r.qtd * 5} bilhetes! Sorteio às 20h`); Y.render(); };
  Y.addBil = (n) => { S.inv.pacote = (S.inv.pacote || 0) + Math.max(1, Math.round(n / 5)); save(); setTimeout(() => Y.usarPacote(1), 50); };
  setInterval(Y.lotPuxa, 20000); setTimeout(Y.lotPuxa, 600);
  // sorteio: a tela abre 19:59 e o resultado vem do servidor
  Y.sorteio = (espera = 60) => {
    abreEvt('ouro', `<div class="eh"><b>🎫 Loteria da Yuki</b><span class="pill gold">${hoje()}</span></div>
      <div class="lpote"><small>PRÊMIO</small><b class="num" id="lpv">🪙 ${fmt(Y.lotInfo().pote)}</b></div>
      <div class="lcont" id="lcont"><small>O sorteio começa em</small><b class="num" id="lct">${espera}</b><span class="sub">Tudo pausado. Quem estava jogando volta do mesmo jeito depois.</span></div>
      <div class="lreel" id="lreel" hidden><i class="ptr"></i><div class="strip" id="strip"></div></div><div class="lwin" id="lwin"></div><div class="llist" id="llist"></div>
      <button class="go press" id="lsai" hidden>↩️ Voltar pro que eu estava fazendo</button>`);
    const lista = () => { const I = Y.lotInfo(); $('#llist').innerHTML = I.j.map(([n, b]) => `<div class="${n === EU ? 'me' : ''}">${Y.pfp(n, 36)}<b>${esc(Y.nome(n))}</b><span class="num">🎟️ ${b}</span><span class="bar"><i style="width:${(b / (I.j[0] ? I.j[0][1] : 1)) * 100}%"></i></span><span class="num pc">${I.tot ? ((b / I.tot) * 100).toFixed(1).replace('.', ',') : 0}%</span></div>`).join('') || '<p class="sub">Ninguém comprou bilhete hoje 😿</p>'; };
    lista();
    let n = espera; const tm = setInterval(() => { n--; const e = $('#lct'); if (e) e.textContent = Math.max(0, n); if (n <= 0) { clearInterval(tm); espera2(); } }, 1000);
    const espera2 = async () => { for (let k = 0; k < 20; k++) { const r = await Y.lotPuxa(); if (r && r.sorteado) return roda(r); if (r && !r.tot) break; await esp(1500); } $('#lcont').innerHTML = '<small>Ninguém comprou bilhete hoje</small>'; $('#lsai').hidden = false; $('#lsai').onclick = fechaEvt; };
    const roda = (r) => {
      lista(); $('#lpv').textContent = '🪙 ' + fmt(r.pote);
      $('#lcont').hidden = true; $('#lreel').hidden = false;
      const I = Y.lotInfo(), ven = id(r.vencedor), pool = I.j.flatMap(([nn, b]) => Array(Math.max(1, Math.round((b / I.tot) * 20))).fill(nn));
      const fita = Array.from({ length: 60 }, () => pick(pool)); fita[52] = ven;
      const strip = $('#strip'); strip.innerHTML = fita.map((nn) => `<span>${Y.pfp(nn, 64)}<small>${esc(Y.nome(nn))}</small></span>`).join('');
      const w = 84, alvo = 52 * w - ($('#lreel').clientWidth / 2 - w / 2) + rnd(-20, 20);
      strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-alvo}px)` }], { duration: 6500, easing: 'cubic-bezier(.08,.6,.12,1)', fill: 'forwards' });
      setTimeout(async () => {
        const eu = ven === EU; if (eu) { S.st.ganho += r.pote; S.vit.loteria = (S.vit.loteria || 0) + 1; } await Y.nuvem.sobe();
        $('#lwin').innerHTML = `<div class="wcard">${Y.pfp(ven, 96, { cor: ['#ffd43b', '#b86b00'] })}<small>🥁 E o vencedor é...</small><b>${esc(Y.nome(ven))}${eu ? ' (VOCÊ!)' : ''}</b><span class="num">+ 🪙 ${fmt(r.pote)}</span></div>`;
        Y.chuva(eu ? 50 : 24); $('#lsai').hidden = false; $('#lsai').onclick = fechaEvt;
      }, 6800);
    };
  };

  // roleta russa: o servidor abre às :30, fecha às :31 e decide quem cai
  let visto = {};
  const rrPuxa = async () => {
    let r; try { r = await call('cy_rr_info', {}); } catch (e) { return; }
    if (!r || r.erro) { if (Y.rr && Y.rr.rodou) Y.rr = null; return; }
    const ja = Y.rr && Y.rr.k === r.k;
    Y.rr = { k: r.k, p0: r.p0, entrada: r.entrada, fecha: Date.now() + r.resta * 1000, jog: r.jog.filter((n) => n !== euN), eu: r.eu, rodou: r.status !== 'aberta', st: r };
    if (r.status === 'aberta' && !visto['n' + r.k]) { visto['n' + r.k] = 1; Y.notifica({ tipo: 'rr', cor: 'rr', de: 'Yuki', agora: true, tit: '🔫 A Yuki começou uma Roleta Russa!', txt: `Pote ${fmt(r.p0)} · entrada ${fmt(r.entrada)} · 1 min pra entrar`, st: 'pend' }); Y.render(); }
    if (r.status !== 'aberta' && !visto['f' + r.k]) {
      visto['f' + r.k] = 1; S.notif.forEach((n) => { if (n.tipo === 'rr' && n.st === 'pend') n.st = 'fim'; }); save();
      if (r.eu && r.status === 'feita' && !evt.classList.contains('on')) rrMostra(r);
      else if (r.eu && r.status === 'vazia') { await Y.nuvem.sobe(); toast('🔫 Ninguém mais entrou, a entrada voltou'); }
      Y.render();
    }
    if (ja && document.querySelector('#v-inicio.on') && r.status === 'aberta' && !document.querySelector('#sheet.on')) Y.render();
  };
  setInterval(() => { const m = new Date().getMinutes(); if ((m >= 29 && m <= 33) || (Y.rr && !Y.rr.rodou)) rrPuxa(); }, 4000); setTimeout(rrPuxa, 1500);
  Y.rrEntrar = async () => { const e = Y.rr; if (!e || e.rodou || Date.now() > e.fecha) return toast('🔫 As entradas já fecharam'); if (e.eu) return toast('Você já está na roda');
    const pote = e.p0 + e.entrada * (e.jog.length);
    const ok = await Y.confirma({ cor: 'rr', tit: '🔫 Roleta Russa da Yuki', html: `<p class="sec" style="margin:6px 0 2px">O pote é de <b>${fmt(pote)}</b>. Para entrar deve pagar 10%:</p><div class="mbig num">🪙 ${fmt(e.entrada)}</div><p class="sec">Fecha em ${Math.max(0, Math.ceil((e.fecha - Date.now()) / 1000))} s · ${e.jog.length} já na roda</p>`, sim: '💸 Pagar e entrar', nao: 'Recusar', simOff: S.saldo < e.entrada ? '💸 Saldo insuficiente' : '' });
    if (!ok) return S.saldo < e.entrada ? 'saldo' : false;
    const r = await call('cy_rr_entrar', {}); if (!r || r.erro) { toast({ fechou: '🔫 As entradas fecharam', saldo: `💸 A entrada é ${fmt(e.entrada)}`, ja: 'Você já está na roda' }[r && r.erro] || '📡 Não deu'); return r && r.erro === 'saldo' ? 'saldo' : false; }
    e.eu = true; await Y.nuvem.sobe(); toast(`🔫 Você entrou! Começa em ${Math.max(0, Math.ceil((e.fecha - Date.now()) / 1000))} s`); Y.render(); return true; };
  const rrMostra = (r) => {
    const jog = r.jog.map(id), N = jog.length, R = 130, pote = r.pote;
    abreEvt('sangue', `<div class="eh"><b>🔫 Roleta Russa da Yuki</b><span class="pill red num">🏆 ${fmt(pote)}</span></div>
      <div class="roda" id="roda">${jog.map((n, i) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return `<div class="rp" data-p="${esc(n)}" style="left:calc(50% + ${Math.round(Math.cos(a) * R)}px);top:calc(50% + ${Math.round(Math.sin(a) * R)}px)">${Y.pfp(n, 58)}<small>${esc(Y.nome(n))}</small></div>`; }).join('')}<div class="gun" id="gun"><svg viewBox="0 0 120 60" width="110" height="55"><rect x="52" y="14" width="64" height="12" rx="3" fill="#cfd3da"/><rect x="52" y="16" width="64" height="3" fill="#fff" opacity=".6"/><circle cx="50" cy="26" r="15" fill="#9aa0aa" stroke="#4a4e55" stroke-width="3"/><circle cx="50" cy="26" r="4" fill="#4a4e55"/><path d="M22 18h22v18l-6 22H18l6-22z" fill="#7a4520" stroke="#3b200d" stroke-width="3"/><path d="M40 36q6 10 0 14" fill="none" stroke="#4a4e55" stroke-width="4"/></svg></div></div>
      <div class="msg" id="rrm">Girando…</div><div class="chambers" id="rrc"></div><button class="go alt press" id="rrs">Pular pro resultado</button>`);
    let giro = 0, tiro = 0, acabou = false;
    const cam = () => { $('#rrc').innerHTML = Array.from({ length: 6 }, (_, i) => `<i class="${i < tiro ? 'f' : ''}"></i>`).join(''); }; cam();
    const fim = async () => { if (acabou) return; acabou = true; const w = id(r.vencedor), eu = w === EU; $('#rrm').innerHTML = `🏆 ${esc(Y.nome(w))} sobreviveu e levou ${fmt(pote)}!`; $('#gun').textContent = '👑';
      if (eu) { S.st.ganho += pote - r.entrada; Y.chuva(40); } await Y.nuvem.sobe(); const b = $('#rrs'); b.textContent = 'Fechar'; b.onclick = fechaEvt; };
    $('#rrs').onclick = fim;
    (async () => { for (const ev of r.ordem || []) { if (acabou) return; const alvo = id(ev.a), i = jog.indexOf(alvo), ang = (i / N) * 360, atual = ((giro % 360) + 360) % 360;
        giro += 720 + ((ang - atual + 360) % 360); $('#gun').style.transform = `translate(-50%,-50%) rotate(${giro - 90}deg)`; $('#rrm').textContent = 'Girando…';
        $$('.rp').forEach((p) => p.classList.remove('alvo')); await esp(1800); if (acabou) return; const el = $(`.rp[data-p="${CSS.escape(alvo)}"]`); if (el) el.classList.add('alvo');
        $('#rrm').textContent = alvo === EU ? 'Parou em você! 😰' : `Parou em ${Y.nome(alvo)}…`; await esp(1100); if (acabou) return;
        if (ev.m) { if (el) el.classList.add('morto'); $('#rrm').textContent = `💥 ${Y.nome(alvo)} caiu!`; tiro = 0; evt.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 300 }); }
        else { $('#rrm').textContent = `😮‍💨 Click… ${Y.nome(alvo)} escapou`; tiro++; }
        cam(); await esp(1100); }
      fim(); })();
  };
}
setInterval(tick, 1000); tick();
// aceitar pela notificação
Y.rrNotif = (sim) => { if (sim) Y.rrEntrar(); };
}
