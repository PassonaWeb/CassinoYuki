// ================== social: grupos com convites, notificações, desafios, pix, roubo, rank ==================
{
const { $, $$, rnd, pick, shuffle, fmt, esc, S, save, toast, lerValor, EU } = Y;
const H = 3600e3, MAX = 5;
const bots = () => Object.keys(S.bots);
const reais = () => Object.keys(Y.REAIS || {});
const saldoR = (n) => (Y.REAIS[n] ? Y.REAIS[n].saldo : 0);
const nm = Y.nome;
const estr = (n) => (n === EU ? S.estrelas || 0 : (Y.REAIS[n] && Y.REAIS[n].perfil.estrelas) || 0);
Y.estrelasDe = estr;
const rank = () => [...reais().map((n) => [n, saldoR(n) + (Y.REAIS[n].perfil.cofre || 0)]), [EU, S.saldo + S.cofre]].sort((a, b) => estr(b[0]) - estr(a[0]) || b[1] - a[1]);
Y.rank = rank;
// quem está online (na prévia é simulado e muda a cada 15 min)
Y.online = (id) => (id === EU ? true : !!(Y.REAIS && Y.REAIS[id] && Y.REAIS[id].online));
Y.visto = (id) => { const r = Y.REAIS && Y.REAIS[id]; if (!r) return ''; const m = Math.max(1, Math.round((Date.now() - new Date(r.visto)) / 60e3)); return m < 60 ? `visto há ${m} min` : m < 1440 ? `visto há ${Math.round(m / 60)} h` : `visto há ${Math.round(m / 1440)} d`; };
const onTag = (id) => Y.online(id) ? '<span class="on-dot" title="online"></span>' : '';
const quando = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)} h`; };
const gid = (id) => S.grupos.find((g) => g.id === id);

// ---------- regras dos grupos ----------
const entra = (g, id) => { if (!g || g.membros.includes(id) || g.membros.length >= MAX || Y.grupoDe(id)) return false; g.membros.push(id); save(); return true; };
const sai = (id) => { const g = Y.grupoDe(id); if (!g) return; g.membros = g.membros.filter((m) => m !== id); if (!g.membros.length) S.grupos = S.grupos.filter((x) => x !== g); else if (g.lider === id) g.lider = g.membros[0]; save(); };
const EXPIRA = ['desafio', 'desafiogrupo'];
const vence = (n) => EXPIRA.includes(n.tipo) && n.st === 'pend' && Date.now() - n.t > 30e3;
setInterval(() => { const antes = S.notif.length; S.notif = S.notif.filter((n) => !vence(n)); if (S.notif.length !== antes) { save(); Y.topo(); if ($('#v-social').classList.contains('on') || $('#v-inicio').classList.contains('on')) Y.render(); if ($('#sh-t')?.textContent === 'Notificações') Y.abre('notifs'); }
  $$('[data-exp]').forEach((e) => { const r = Math.max(0, 30 - Math.floor((Date.now() - +e.dataset.exp) / 1000)); e.textContent = `⏳ ${r} s pra aceitar`; }); }, 1000);
const fecharPend = (pred, st) => S.notif.forEach((n) => { if (n.st === 'pend' && pred(n)) n.st = st; });

Y.convidar = (bot) => {
  const g = Y.meuGrupo(); if (!g) return;
  if (Y.grupoDe(bot)) return toast('🚫 Essa pessoa já está em um grupo');
  if (g.membros.length >= MAX) return toast(`👯 O grupo já tem ${MAX} pessoas`);
  if (S.pend['c:' + bot]) return toast(`⏳ ${bot} ainda não respondeu`);
  S.pend['c:' + bot] = Date.now(); save(); toast(`📨 Convite enviado! ${bot} recebeu a notificação`); Y.render();
  setTimeout(() => { delete S.pend['c:' + bot]; const g2 = Y.meuGrupo();
    if (!g2) return save();
    if (Math.random() < 0.72 && entra(g2, bot)) Y.notifica({ tipo: 'info', de: bot, tit: `${bot} entrou no grupo! 🎉`, txt: `Aceitou seu convite pro "${g2.nome}"` });
    else Y.notifica({ tipo: 'info', de: bot, tit: `${bot} recusou`, txt: `Não quis entrar no "${g2.nome}" agora` });
    save(); Y.render(); }, rnd(2500, 6000));
};
Y.pedirEntrar = (g) => {
  if (Y.meuGrupo()) return toast('Saia do seu grupo antes de pedir pra entrar em outro');
  if (g.membros.length >= MAX) return toast('Esse grupo está lotado');
  S.pend['p:' + g.id] = Date.now(); save(); toast(`📨 Pedido enviado pro líder ${g.lider}`); Y.render();
  setTimeout(() => { delete S.pend['p:' + g.id]; const g2 = gid(g.id);
    if (g2 && !Y.meuGrupo() && Math.random() < 0.75 && entra(g2, EU)) { Y.notifica({ tipo: 'info', de: g2.lider, tit: 'Pedido aceito! 🎉', txt: `${g2.lider} te colocou no "${g2.nome}"` }); Y.golpe(); }
    else if (g2) Y.notifica({ tipo: 'info', de: g2.lider, tit: 'Pedido recusado', txt: `${g2.lider} não aceitou no "${g2.nome}" dessa vez` });
    save(); Y.render(); }, rnd(2500, 6000));
};
// responder notificações
Y.responde = (id, sim) => { const n = S.notif.find((x) => x.id === id); if (!n || n.st !== 'pend') return; if (vence(n)) return toast('⌛ Esse desafio expirou (30 s)');
  if (sim && ['desafio', 'desafiogrupo', 'jogotime'].includes(n.tipo) && ($('#arena').classList.contains('on') || $('#mesa').classList.contains('rodando'))) return toast('🎲 Termine sua partida antes de aceitar');
  n.lida = true;
  if (n.tipo === 'convite') { const g = gid(n.grupo);
    if (!sim) { n.st = 'nao'; toast('Convite recusado'); }
    else if (Y.meuGrupo()) return toast('Saia do seu grupo antes de aceitar');
    else if (!g || !entra(g, EU)) { n.st = 'nao'; toast('Esse grupo não existe mais ou lotou'); }
    else { n.st = 'sim'; fecharPend((x) => x.tipo === 'convite', 'nao'); toast(`👯 Você entrou no "${g.nome}"!`); Y.golpe(); } }
  else if (n.tipo === 'pedido') { const g = Y.meuGrupo();
    if (!sim) { n.st = 'nao'; toast(`Pedido de ${n.de} recusado`); }
    else if (!g || g.lider !== EU) { n.st = 'nao'; toast('Só o líder aceita pedidos'); }
    else if (Y.grupoDe(n.de)) { n.st = 'nao'; toast(`${n.de} já entrou em outro grupo`); }
    else if (!entra(g, n.de)) { n.st = 'nao'; toast('O grupo está lotado'); }
    else { n.st = 'sim'; toast(`🎉 ${n.de} entrou no grupo`); } }
  else if (n.tipo === 'rr') { if (sim) { if (!Y.rr || Y.rr.rodou || Date.now() > Y.rr.fecha) { n.st = 'nao'; toast('🔫 As entradas já fecharam'); } else { Y.fecha(); Y.rrEntrar().then((ok) => { if (ok === 'saldo') { n.st = 'saldo'; n.lida = true; } else if (ok === true) { n.st = 'sim'; n.lida = true; } save(); Y.render(); Y.topo(); }); return; } } else n.st = 'nao'; }
  else if (n.tipo === 'jogotime') { if (!sim) { n.st = 'nao'; toast('Você ficou de fora dessa'); } else { const g = Y.meuGrupo(); if (!g || g.id !== n.grupo) { n.st = 'nao'; toast('Você não está mais nesse grupo'); } else { n.st = 'sim'; Y.comecaSessao(g, [EU, ...n.membros], n.jogo); } } }
  else if (n.tipo === 'desafiogrupo') { const g = Y.meuGrupo(), og = gid(n.de2);
    if (!sim) { n.st = 'nao'; toast(n.lider ? 'Você recusou o desafio pelo time' : 'Você ficou de fora'); }
    else if (!g || !og) { n.st = 'nao'; toast('Esse desafio não vale mais'); }
    else { n.st = 'sim'; save(); Y.fecha(); const meus = [EU, ...g.membros.filter((m) => m !== EU && Math.random() < 0.75 && (S.bots[m] || 0) >= n.valor / g.membros.length)];
      if (n.lider) toast(`👑 Você aceitou! Todo mundo do "${g.nome}" foi avisado`);
      return Y.duelo({ jogo: n.jogo, v: n.valor, lados: [{ eu: true, membros: meus, nome: meus.length > 1 ? g.nome : Y.nome(EU), time: meus.length > 1, rateio: meus }, { membros: [...og.membros], nome: og.nome, rateio: [...og.membros] }] }); } }
  else if (n.tipo === 'desafio') {
    if (!sim) { n.st = 'nao'; toast(`Você recusou o desafio de ${n.de}`); }
    else { if (S.saldo < n.valor) return toast('💸 Saldo insuficiente pra esse desafio'); if ((S.bots[n.de] || 0) < n.valor) { n.st = 'nao'; return toast(`${n.de} não tem mais saldo pra isso`); }
      n.st = 'sim'; save(); Y.fecha(); return Y.duelo({ jogo: n.jogo, v: n.valor, lados: [{ membros: [EU], eu: true, nome: Y.nome(EU), rateio: Y.rateioDe(EU) }, { membros: [n.de], nome: n.de, rateio: Y.rateioDe(n.de) }] }); } }
  save(); Y.render(); if ($('#sheet').classList.contains('on') && $('#sh-t')?.textContent === 'Notificações') Y.abre('notifs');
};
const falta$ = (n) => n.tipo === 'desafio' ? S.saldo < n.valor : n.tipo === 'desafiogrupo' ? S.saldo < n.valor / Math.max(1, (Y.meuGrupo()?.membros.length || 1)) : n.tipo === 'rr' ? !!Y.rr && S.saldo < Y.rr.entrada : false;
const acoes = (n) => n.st === 'pend' ? `${EXPIRA.includes(n.tipo) ? `<span class="exp" data-exp="${n.t}">⏳ ${Math.max(0, 30 - Math.floor((Date.now() - n.t) / 1000))} s pra aceitar</span>` : ''}<div class="acts">${falta$(n) ? '<button class="btn off" disabled>💸 Saldo insuficiente</button>' : `<button class="btn press" data-sim="${n.id}">${n.tipo === 'desafio' || n.tipo === 'desafiogrupo' ? '⚔️ Aceitar' : n.tipo === 'rr' ? '🔫 Entrar' : n.tipo === 'jogotime' ? '👯 Participar' : '✓ Aceitar'}</button>`}<button class="btn alt press" data-nao="${n.id}">Recusar</button></div>` : n.st === 'sim' ? '<span class="pill green">✓ aceito</span>' : n.st === 'nao' ? '<span class="pill">recusado</span>' : n.st === 'saldo' ? '<span class="pill red">💸 saldo insuficiente</span>' : '';
const ligaAcoes = (el) => { $$('[data-sim]', el).forEach((b) => (b.onclick = () => Y.responde(b.dataset.sim, true))); $$('[data-nao]', el).forEach((b) => (b.onclick = () => Y.responde(b.dataset.nao, false))); };
Y.jogo('notifs', { em: '🔔', nome: 'Notificações', tag: '', tela: () => {
  const l = S.notif; setTimeout(() => { l.forEach((n) => { if (n.st !== 'pend') n.lida = true; }); save(); Y.topo(); }, 300);
  return { html: `<div class="nlist" style="margin-top:10px">${l.length ? l.map((n) => `<div class="row c-${n.cor || n.tipo} ${n.lida && n.st !== 'pend' ? 'lida' : ''}">${n.de ? Y.pfp(n.de, 46) : '<em>🔔</em>'}<div><b>${esc(n.tit)}</b><small>${esc(n.txt)} · ${quando(n.t)}</small>${acoes(n)}</div></div>`).join('') : '<p class="sec">Nada por aqui ainda. Convites, pedidos e desafios aparecem aqui.</p>'}</div>${l.length ? '<button class="go alt press" id="nlimpa">Limpar as lidas</button>' : ''}`,
    boot: () => { ligaAcoes(Y.sheetEl); const c = $('#nlimpa'); if (c) c.onclick = () => { S.notif = S.notif.filter((n) => n.st === 'pend'); save(); Y.topo(); Y.abre('notifs'); }; } }; } });
$('#bell').onclick = () => Y.abre('notifs');
$('#mepfp').onclick = () => Y.vai('perfil');

// ---------- jogo do time (só o líder propõe; quem aceitar divide) ----------
Y.comecaSessao = (g, membros, jogo) => { S.sessao = { grupo: g.id, membros, jogo, ate: Date.now() + 15 * 60e3 }; save(); toast(`👯 Jogo do time começou! ${membros.length} pessoas dividindo por 15 min`); Y.render(); Y.abre(jogo); };
Y.fimSessao = () => { S.sessao = null; save(); toast('👯 Jogo do time encerrado. Agora cada um joga solo'); Y.render(); };
Y.jogo('propor', { em: '👑', nome: 'Jogo do time', tag: '', tela: () => { const g = Y.meuGrupo(), ap = Object.keys(Y.GAMES).filter((k) => Y.GAMES[k].cat === 'apostar');
  return { html: `<p class="sec" style="margin-top:8px">Escolha um jogo contra a Yuki. Todo mundo do "${esc(g.nome)}" recebe uma notificação: quem aceitar joga junto por 15 min e divide lucro e prejuízo. Pra desafiar outro grupo, use ⚔️ Desafiar e escolha "Jogar como grupo".</p><div class="games">${ap.map((k) => `<button class="press" data-j="${k}"><em>${Y.GAMES[k].em}</em>${Y.GAMES[k].nome}</button>`).join('')}</div><div class="reveal" id="ppl" style="margin-top:12px"></div><button class="go press" id="ppgo">📣 Chamar o time</button>`,
    boot: () => { let jogo = ap[0]; const el = Y.sheetEl, pa = () => $$('[data-j]', el).forEach((b) => b.classList.toggle('on', b.dataset.j === jogo)); pa(); $$('[data-j]', el).forEach((b) => (b.onclick = () => { jogo = b.dataset.j; pa(); }));
      $('#ppgo').onclick = async () => { const os = g.membros.filter((m) => m !== EU); if (!os.length) return toast('Chame alguém pro grupo primeiro'); $('#ppgo').disabled = true;
        $('#ppl').innerHTML = os.map((m, i) => `<div>${Y.pfp(m, 32)}<b>${esc(m)}</b><span id="pp${i}">⏳ vendo a notificação…</span></div>`).join('');
        const ok = [EU]; for (let i = 0; i < os.length; i++) { await Y.espera2(rnd(500, 1100)); const sim = Math.random() < 0.72; if (sim) ok.push(os[i]); $('#pp' + i).innerHTML = sim ? '<span class="pill green">✓ vai jogar</span>' : '<span class="pill">✕ não vai</span>'; }
        await Y.espera2(500); if (ok.length < 2) { toast('😕 Ninguém aceitou dessa vez'); $('#ppgo').disabled = false; return; }
        Y.comecaSessao(g, ok, jogo); }; } }; } });

// ---------- vida dos outros jogadores (só na prévia) ----------
const JOGOS_BOT = ['moeda', 'dado', 'jokenpo', 'corrida', 'minas', 'mm', 'poker', 'blackjack', 'velha', 'quiz', 'forca', 'adivinha', 'rapidez'];
const evento = () => {
  const mg = Y.meuGrupo(), sol = bots().filter((b) => !Y.grupoDe(b)), r = Math.random();
  const pendTipo = (t) => S.notif.some((n) => n.st === 'pend' && n.tipo === t);
  if (!mg && r < 0.35 && !pendTipo('convite')) { const g = pick(S.grupos.filter((x) => x.membros.length < MAX && x.lider !== EU)); if (g) return Y.notifica({ tipo: 'convite', st: 'pend', grupo: g.id, de: g.lider, tit: `${g.lider} te chamou pro grupo`, txt: `Convite pro "${g.nome}" (${g.membros.length} ${g.membros.length === 1 ? 'pessoa' : 'pessoas'})` }); }
  if (mg && mg.lider !== EU && r < 0.5 && !pendTipo('jogotime') && !Y.sessaoAtiva()) { const ap = Object.keys(Y.GAMES).filter((k) => Y.GAMES[k].cat === 'apostar'), j = pick(ap), quem = mg.membros.filter((m) => m !== EU && Math.random() < 0.7); if (!quem.includes(mg.lider)) quem.unshift(mg.lider); return Y.notifica({ tipo: 'jogotime', st: 'pend', grupo: mg.id, de: mg.lider, jogo: j, membros: quem, tit: `👑 ${mg.lider} chamou o time pra jogar`, txt: `${Y.GAMES[j].em} ${Y.GAMES[j].nome} pelo "${mg.nome}" · quem aceitar divide lucro e prejuízo` }); }
  if (mg && mg.membros.length > 1 && r < 0.7 && !pendTipo('desafiogrupo')) { const og = pick(S.grupos.filter((g) => g !== mg)); if (og) { const j = pick(['moeda', 'dado', 'quiz', 'adivinha']), v = pick([500, 1000, 2500]); const lider = mg.lider === EU;
      return Y.notifica({ tipo: 'desafiogrupo', st: 'pend', de: og.lider, de2: og.id, jogo: j, valor: v, lider, tit: lider ? `⚔️ "${og.nome}" desafiou seu grupo!` : `⚔️ ${Y.nome(mg.lider)} (seu líder) aceitou o desafio do "${og.nome}"`, txt: `${Y.DJ[j][0]} ${Y.DJ[j][1]} valendo ${fmt(v)} por time${lider ? ' · você decide pelo time' : ' · quer participar?'}` }); } }
  if (mg && mg.lider === EU && mg.membros.length < MAX && r < 0.6 && sol.length && !pendTipo('pedido')) { const b = pick(sol); return Y.notifica({ tipo: 'pedido', st: 'pend', grupo: mg.id, de: b, tit: `${b} quer entrar no seu grupo`, txt: `Pediu pra entrar no "${mg.nome}"` }); }
  if (r < 0.8 && !pendTipo('desafio')) { const b = pick(bots().filter((x) => !mg || !mg.membros.includes(x))), v = pick([100, 250, 500, 1000, 2500]); if (b && S.bots[b] >= v) { const j = pick(JOGOS_BOT); return Y.notifica({ tipo: 'desafio', st: 'pend', de: b, jogo: j, valor: v, tit: `${b} te desafiou! ⚔️`, txt: `${Y.DJ[j][0]} ${Y.DJ[j][1]} valendo ${fmt(v)}` }); } }
  if (sol.length >= 2 && Math.random() < 0.5 && S.grupos.length < 6) { const [a, b] = shuffle(sol); const nomeG = pick(['Turma do Fundão', 'Sorte Grande', 'Os Invictos', 'Clube do All-in', 'Galera do Pix']); if (!S.grupos.some((g) => g.nome === nomeG)) { S.grupos.push({ id: 'g' + Date.now(), nome: nomeG, lider: a, membros: [a, b] }); save(); Y.render(); } }
};
const agenda = (ms) => setTimeout(() => { if (Object.keys(S.bots).length) evento(); agenda(rnd(55e3, 110e3)); }, ms);
agenda(rnd(20e3, 30e3));

// ---------- pix ----------
Y.jogo('pix', { em: '💸', nome: 'Fazer pix', tag: '', tela: () => ({
  html: `<p class="lbl">Pra quem?</p><div class="pick">${reais().map((n) => `<button class="press" data-q="${n}">${Y.pfp(n, 46)}${n}</button>`).join('')}</div><p class="lbl">Valor</p><div class="betin"><input id="pv" class="num" inputmode="decimal" placeholder="Ex.: 500, 2k"></div><div class="res" style="margin-top:10px"></div><button class="go press" id="pgo">💸 Enviar pix</button>`,
  boot: () => { let q = reais()[0]; const pa = () => $$('[data-q]', Y.sheetEl).forEach((b) => b.classList.toggle('on', b.dataset.q === q)); pa(); $$('[data-q]', Y.sheetEl).forEach((b) => (b.onclick = () => { q = b.dataset.q; pa(); }));
    $('#pgo').onclick = async () => { const v = lerValor($('#pv').value); if (!q) return toast('Escolha pra quem'); if (!(v > 0) || v > S.saldo) return toast('💸 Valor inválido'); $('#pgo').disabled = true; const ok = await Y.nuvem.pix(q, v); $('#pgo').disabled = false; if (!ok) return; await Y.nuvem.sobe(); Y.res(`Pix de ${fmt(v)} enviado pra ${q}`, true); $('#pv').value = ''; }; } }) });

// ---------- roubo ----------
const chanceRoubo = () => Math.min(0.85, (S.flag.luva ? 0.65 : 0.4) + Y.tit('roubo') + (Y.ev('ladroes') ? 0.2 : 0));
const pctRoubo = () => (Y.ev('ladroes') ? 0.2 : 0.1) + Y.tit('roubPct');
Y.roubar = async (q) => {
  if (Y.nuvem && Y.nuvem.roubar) { // online: o servidor sorteia
    if (Y.ev('paz')) return toast('🕊️ Trégua: ninguém rouba ninguém agora');
    const multa = S.flag.colete ? 0 : 0.1 * (1 - Y.tit('multa')) * (S.perm.colete ? 0.5 : 1);
    const r = await Y.nuvem.roubar(q, chanceRoubo(), pctRoubo(), multa); if (!r) return;
    S.roubo = Date.now(); delete S.flag.luva; if (!r.ganhou) delete S.flag.colete;
    if (r.ganhou) { S.st.roubos++; if (S.st.roubos >= 10) Y.ganhaTit('encrenqueiro'); if (S.st.roubos >= 50) Y.ganhaTit('reidocrime'); toast(`🦹 Roubou ${fmt(r.valor)} de ${q}!`); if (r.valor >= 5000) Y.chuva(18); }
    else toast(r.valor ? `🚓 ${q} te pegou! Multa de ${fmt(r.valor)}` : `🚓 ${q} te pegou, mas o colete te salvou da multa!`);
    save(); return Y.render();
  }
  if (Y.ev('paz')) return toast('🕊️ Trégua: ninguém rouba ninguém agora');
  const w = S.roubo + H - Date.now(); if (w > 0) return toast(`🚓 Disfarça! Pode roubar de novo em ${Y.tempo(w)}`);
  if (saldoR(q) < 100) return toast(`${q} tá liso, não vale a pena`);
  S.roubo = Date.now(); delete S.flag.luva;
  if (Math.random() < chanceRoubo()) { let v = Math.round(saldoR(q) * pctRoubo()); const rr = await Y.nuvem.roubo(q, true, v); if (rr == null) { S.roubo = 0; return; } v = rr; S.st.roubos++; if (S.st.roubos >= 10) Y.ganhaTit('encrenqueiro'); if (S.st.roubos >= 50) Y.ganhaTit('reidocrime'); Y.mexe(v, { pessoal: true }); toast(`🦹 Roubou ${fmt(v)} de ${q}!`); if (v >= 5000) Y.chuva(18); }
  else { const colete = !!S.flag.colete; delete S.flag.colete; const multa = colete ? 0 : Math.round(S.saldo * 0.1 * (1 - Y.tit('multa')) * (S.perm.colete ? 0.5 : 1)); if (multa > 0) await Y.nuvem.roubo(q, false, multa); Y.mexe(-multa, { pessoal: true }); toast(`🚓 ${q} te pegou! Multa de ${fmt(multa)}`); }
  Y.render();
};

// ---------- tela social ----------
const membrosHTML = (g, chamarX) => `<div class="gm">${g.membros.map((m) => `<div>${Y.pfp(m, 50, { crown: g.lider === m })}<span>${esc(nm(m))}</span>${chamarX && m !== EU ? `<button class="pill press" data-tira="${m}" aria-label="Tirar ${m}">✕ tirar</button>` : ''}</div>`).join('')}</div>`;
Y.view('social', (el) => {
  const mg = Y.meuGrupo(), w = S.roubo + H - Date.now(), r = rank(), lider = mg && mg.lider === EU;
  const convites = S.notif.filter((n) => n.st === 'pend' && n.tipo === 'convite'), pedidos = S.notif.filter((n) => n.st === 'pend' && n.tipo === 'pedido'), desafios = S.notif.filter((n) => n.st === 'pend' && ['desafio', 'desafiogrupo', 'jogotime', 'rr'].includes(n.tipo));
  const outros = S.grupos.filter((g) => g !== mg);
  el.innerHTML = `
  <button class="ev press" data-g="desafio" style="width:100%;text-align:left;margin-top:6px"><big>⚔️</big><div><b>Desafiar amigos</b><span>Escolha um ou vários jogadores e grupos e vão pra arena</span></div><span class="t">Bora</span></button>
  ${desafios.length ? `<h2>Te chamaram</h2>${desafios.map((n) => `<div class="row">${Y.pfp(n.de, 50)}<div><b>${esc(n.tit)}</b><small>${esc(n.txt)}</small>${acoes(n)}</div></div>`).join('')}` : ''}
  <h2>Grupos</h2><p class="sec">Cada um joga solo. O líder pode chamar o time pra um jogo ou desafio: quem aceitar joga junto e divide lucro e prejuízo. Desafio contra alguém de grupo divide com o time dele. Até ${MAX} pessoas.</p>
  ${convites.map((n) => `<div class="row">${Y.pfp(n.de, 50)}<div><b>📩 ${esc(n.tit)}</b><small>${esc(n.txt)}</small>${acoes(n)}</div></div>`).join('')}
  ${mg ? `<div class="gcard"><div class="gh"><span style="font-size:26px">👯</span><b>${esc(mg.nome)}</b><span class="pill gold">${mg.membros.length}/${MAX}</span></div>${membrosHTML(mg, lider)}
      ${pedidos.length ? `<p class="lbl">Pedidos pra entrar</p>${pedidos.map((n) => `<div class="row" style="box-shadow:none">${Y.pfp(n.de, 42)}<div><b>${n.de}</b>${acoes(n)}</div></div>`).join('')}` : ''}
      ${lider && mg.membros.length < MAX ? `<p class="lbl">Chamar alguém</p><div class="pick">${(Y.nuvem ? reais() : bots()).filter((b) => !mg.membros.includes(b)).map((b) => { const og = Y.grupoDe(b), p = Y.nuvem ? (Y.gEstado && Y.gEstado.meusConvites.includes(b)) : S.pend['c:' + b]; return `<button class="press" data-conv="${b}">${Y.pfp(b, 44)}${b}<small>${p ? '⏳ convidado' : og ? '👯 ' + esc(og.nome) : 'sem grupo'}</small></button>`; }).join('')}</div>` : !lider ? `<p class="sec" style="margin-top:8px">👑 Líder: ${esc(nm(mg.lider))}. Só o líder chama gente nova.</p>` : ''}
      ${lider && mg.membros.length > 1 ? `<button class="go press" data-g="propor">👑 Chamar o time pra jogar</button>` : ''}${Y.sessaoAtiva() ? `<p class="sec" style="margin-top:10px">👯 Jogo do time rolando: ${esc(Y.GAMES[S.sessao.jogo]?.nome || '')} com ${S.sessao.membros.filter((m) => m !== EU).join(', ')} · acaba em ${Y.tempo(S.sessao.ate - Date.now())}</p>` : ''}<div class="two"><button class="go alt press" id="gsair">🚪 Sair</button>${lider ? '<button class="go alt press" id="gdesf">💥 Desfazer</button>' : '<span></span>'}</div></div>`
    : `<div class="gcard"><div class="gh"><span style="font-size:26px">✨</span><b>Criar um grupo</b></div><p class="lbl">Nome do grupo</p><div class="betin"><input id="gnome" maxlength="24" placeholder="Ex.: Os Brabos"></div><p class="sec" style="margin-top:8px">Você vira o líder e depois chama a galera. Cada um recebe uma notificação pra aceitar.</p><button class="go press" id="gcriar">👯 Criar grupo</button></div>`}
  <h2>Todos os grupos</h2>${outros.length ? outros.map((g) => { const p = Y.nuvem ? (Y.gEstado && Y.gEstado.meusPedidos.includes(g.sid)) : S.pend['p:' + g.id], cheio = g.membros.length >= MAX;
    return `<div class="gcard"><div class="gh"><b>${esc(g.nome)}</b><span class="pill">${g.membros.length}/${MAX}</span></div>${membrosHTML(g)}<button class="btn ${p || cheio || mg ? 'wait' : ''} press" data-ped="${g.id}" style="width:100%;margin-top:6px" ${p || cheio ? 'disabled' : ''}>${p ? '⏳ Pedido enviado' : cheio ? 'Lotado' : mg ? 'Pedir pra entrar (saia do seu antes)' : '🙋 Pedir pra entrar'}</button></div>`; }).join('') : '<p class="sec">Nenhum outro grupo ainda.</p>'}
  <h2>Pix</h2><button class="row press" data-g="pix"><em>💸</em><div><b>Mandar Yukoins</b><small>Pra qualquer jogador</small></div><span>›</span></button>
  <h2>Roubar</h2><p class="sec">${Y.ev('paz') ? '🕊️ Trégua agora: ninguém rouba.' : `Chance <b class="num">${Math.round(chanceRoubo() * 100)}%</b> · leva <b>${Math.round(pctRoubo() * 100)}%</b> do saldo · se der ruim, multa de ${Math.round(10 * (1 - Y.tit('multa')))}% do seu · ${w > 0 ? `⏳ volta em ${Y.tempo(w)}` : '✅ pronto'}`}</p>
  ${[...reais()].sort((a, b) => saldoR(b) - saldoR(a)).map((n) => `<div class="row">${Y.pfp(n, 46)}<div><b>${esc(n)} ${onTag(n)}</b><small class="num">🪙 ${fmt(saldoR(n))}</small></div><button class="btn press" data-rb="${n}" ${w > 0 || Y.ev('paz') ? 'disabled' : ''}>🦹 Roubar</button></div>`).join('')}
  ${Y.temporadaHTML ? Y.temporadaHTML() : ''}
  <h2>Ranking</h2>${r.map(([n, v], i) => `<div class="row ${n === EU ? 'on' : ''}"><em style="width:34px;text-align:center">${['🥇', '🥈', '🥉'][i] || `<small class="num" style="font-size:18px">${i + 1}º</small>`}</em>${Y.pfp(n, 42)}<div><b>${esc(nm(n))} ${estr(n) ? `<span class="estr">⭐${estr(n)}</span>` : ''}${Y.trofeusHTML ? Y.trofeusHTML(n) : ''} ${onTag(n)}</b><small class="num">🪙 ${fmt(v)} · ${Y.online(n) ? '<span style="color:var(--green)">online agora</span>' : Y.visto(n)}</small></div></div>`).join('')}`;
  if (!reais().length) { // ainda sem outros jogadores: some pix e roubo e aparece o aviso
    const hs = $$('h2', el), ini = hs.find((h) => h.textContent.includes('Pix')), fim = hs.find((h) => h.textContent.includes('Ranking'));
    if (ini && fim) { let n = ini; while (n && n !== fim) { const nx = n.nextElementSibling; n.remove(); n = nx; } fim.insertAdjacentHTML('beforebegin', '<div class="box vazio"><em>🫂</em><b>Por enquanto só tem você aqui</b><small>Manda o link pros seus amigos! Quem criar conta aparece no ranking e dá pra roubar e mandar pix.</small></div>'); } }
  ligaAcoes(el);
  $$('[data-conv]', el).forEach((b) => (b.onclick = () => Y.convidar(b.dataset.conv)));
  $$('[data-ped]', el).forEach((b) => (b.onclick = () => Y.pedirEntrar(gid(b.dataset.ped))));
  $$('[data-tira]', el).forEach((b) => (b.onclick = () => { if (Y.gAcao) return Y.gAcao.tirar(b.dataset.tira); sai(b.dataset.tira); toast(`${b.dataset.tira} saiu do grupo`); Y.render(); }));
  $$('[data-rb]', el).forEach((b) => (b.onclick = () => Y.roubar(b.dataset.rb)));
  if (mg) { $('#gsair', el).onclick = () => { if (Y.gAcao) return Y.gAcao.sair(); if (S.sessao) S.sessao = null; sai(EU); toast('🚪 Você saiu do grupo'); Y.render(); }; const d = $('#gdesf', el); if (d) d.onclick = () => { if (Y.gAcao) return Y.gAcao.desfazer(mg.nome); if (!confirm(`Desfazer o "${mg.nome}"? Todo mundo sai.`)) return; S.grupos = S.grupos.filter((g) => g !== mg); save(); toast('💥 Grupo desfeito'); Y.render(); }; }
  else $('#gcriar', el).onclick = () => { const nome = $('#gnome', el).value.trim(); if (!nome) return toast('Dá um nome pro grupo'); if (Y.gAcao) return Y.gAcao.criar(nome); if (S.grupos.some((g) => g.nome.toLowerCase() === nome.toLowerCase())) return toast('Já existe um grupo com esse nome'); S.grupos.push({ id: 'g' + Date.now(), nome, lider: EU, membros: [EU] }); fecharPend((n) => n.tipo === 'convite', 'nao'); save(); toast(`👯 Grupo "${nome}" criado! Agora chame a galera`); Y.golpe(); Y.render(); };
});
}
