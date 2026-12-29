// ================== grupos de verdade (servidor) ==================
{
const { $, S, save, toast, esc, EU } = Y;
if (Y.nuvem && Y.nuvem.call) {
const call = Y.nuvem.call, eu = Y.nuvem.nick;
const mapa = (n) => (n === eu ? EU : n);
const ERR = { lider: 'Só o líder pode fazer isso', cheio: '👯 O grupo já tem 5 pessoas', temgrupo: '🚫 Essa pessoa já está em um grupo', jatem: 'Saia do seu grupo antes',
  existe: 'Já existe um grupo com esse nome', nome: 'Nome de 2 a 24 letras', ja: '⏳ Já foi enviado, espera a resposta', expirou: '⌛ Isso expirou', sozinho: 'Chame alguém pro grupo primeiro', alvo: 'Jogador não encontrado' };
const erro = (r) => { toast(ERR[r && r.erro] || '📡 Não deu, tenta de novo'); return false; };
Y.gEstado = { grupos: [], meu: null, pend: [], meusPedidos: [], meusConvites: [], sessao: null };
let jaVi = new Set();

const aplica = (e) => {
  if (!e || e.erro) return;
  Y.gEstado = e;
  S.grupos = e.grupos.map((g) => ({ id: 'g' + g.id, sid: g.id, nome: g.nome, lider: mapa(g.lider), membros: g.membros.map(mapa) }));
  // sessão do jogo do time
  const g = S.grupos.find((x) => x.sid === e.meu);
  S.sessao = e.sessao && g ? { grupo: g.id, membros: e.sessao.membros.map(mapa), jogo: e.sessao.jogo, ate: Date.now() + e.sessao.resta * 1000 } : null;
  // convites, pedidos e chamadas do time viram notificação
  const ativos = new Set(e.pend.map((p) => p.id));
  S.notif = S.notif.filter((n) => !n.sid || ativos.has(n.sid) || n.st !== 'pend');
  e.pend.forEach((p) => {
    if (S.notif.some((n) => n.sid === p.id)) return;
    const base = { sid: p.id, st: 'pend', agora: true, t: Date.now() - (p.tipo === 'time' ? (30 - (p.resta || 30)) * 1000 : 0) };
    if (p.tipo === 'convite') Y.notifica({ ...base, tipo: 'convite', cor: 'convite', de: p.de, grupo: 'g' + p.grupo, tit: `${p.de} te chamou pro grupo`, txt: `Entrar no "${p.gnome}"?` });
    else if (p.tipo === 'pedido') Y.notifica({ ...base, tipo: 'pedido', cor: 'convite', de: p.de, tit: `${p.de} quer entrar no grupo`, txt: `Pediu pra entrar no "${p.gnome}"` });
    else if (p.tipo === 'time') Y.notifica({ ...base, tipo: 'jogotime', cor: 'desafio', de: p.de, grupo: 'g' + p.grupo, jogo: p.jogo, membros: [], tit: `👑 ${p.de} chamou o time pra jogar`, txt: `${(Y.GAMES[p.jogo] || {}).em || '🎮'} ${(Y.GAMES[p.jogo] || {}).nome || p.jogo} por 15 min, dividindo lucro e prejuízo` });
  });
  save(); Y.topo();
  const k = JSON.stringify([e.grupos, e.meu, e.meusPedidos, e.meusConvites, e.sessao && e.sessao.membros]);
  if (!jaVi.has(k)) { jaVi = new Set([k]); if (document.querySelector('#v-social.on') && !$('#sheet').classList.contains('on')) Y.render(); }
};
const puxa = async () => { if (document.hidden) return; try { aplica(await call('cy_g_estado', {})); } catch (e) {} };
Y.gPuxa = puxa;
setInterval(puxa, 5000); setTimeout(puxa, 800);
const depois = async (r, msg) => { if (!r || r.erro) return erro(r); if (msg) toast(msg); await puxa(); Y.render(); return true; };

Y.gAcao = {
  criar: async (nome) => depois(await call('cy_g_criar', { p_nome: nome }), `👯 Grupo "${nome}" criado! Agora chame a galera`),
  sair: async () => depois(await call('cy_g_sair', {}), '🚪 Você saiu do grupo'),
  tirar: async (n) => depois(await call('cy_g_tirar', { p_nick: n }), `${n} saiu do grupo`),
  desfazer: async (nome) => { const ok = await Y.confirma({ tit: '💥 Desfazer o grupo?', html: `<p class="sec" style="margin:8px 0">Todo mundo sai do "${esc(nome)}".</p>`, sim: 'Desfazer', nao: 'Cancelar', cor: 'red' }); if (ok) depois(await call('cy_g_desfazer', {}), '💥 Grupo desfeito'); },
};
Y.convidar = async (n) => depois(await call('cy_g_convidar', { p_para: n }), `📨 Convite enviado! ${n} recebeu a notificação`);
Y.pedirEntrar = async (g) => { if (!g) return; depois(await call('cy_g_pedir', { p_grupo: g.sid }), `📨 Pedido enviado pro líder ${Y.nome(g.lider)}`); };

const resp0 = Y.responde;
Y.responde = async (id, sim) => {
  const n = S.notif.find((x) => x.id === id);
  if (!n || !n.sid) return resp0(id, sim);
  if (n.st !== 'pend') return;
  if (sim && n.tipo === 'jogotime' && Date.now() - n.t > 30e3) { n.st = 'nao'; save(); Y.render(); return toast('⌛ Essa chamada expirou (30 s)'); }
  n.st = sim ? 'sim' : 'nao'; n.lida = true; save();
  const r = await call('cy_g_responder', { p_id: n.sid, p_sim: sim });
  if (sim && (!r || r.erro)) { n.st = 'nao'; save(); erro(r); }
  else if (sim) toast(n.tipo === 'convite' ? '👯 Você entrou no grupo!' : n.tipo === 'pedido' ? `🎉 ${n.de} entrou no grupo` : '👯 Você entrou no jogo do time!');
  await puxa(); Y.render();
  if ($('#sheet').classList.contains('on') && $('#sh-t')?.textContent === 'Notificações') Y.abre('notifs');
  if (sim && n.tipo === 'jogotime' && r && r.jogo && Y.GAMES[r.jogo]) { Y.fecha(true); setTimeout(() => Y.abre(r.jogo), 300); }
};

// líder chama o time (cada um recebe a notificação e quem aceitar entra)
Y.jogo('propor', { em: '👑', nome: 'Jogo do time', tag: '', tela: () => { const g = Y.meuGrupo(), ap = Object.keys(Y.GAMES).filter((k) => Y.GAMES[k].cat === 'apostar');
  return { html: `<p class="sec" style="margin-top:8px">Escolha um jogo contra a Yuki. Todo mundo do "${esc(g.nome)}" recebe uma notificação com 30 s pra aceitar: quem aceitar joga junto por 15 min e divide lucro e prejuízo.</p><div class="games">${ap.map((k) => `<button class="press" data-j="${k}"><em>${Y.GAMES[k].em}</em>${Y.GAMES[k].nome}</button>`).join('')}</div><button class="go press" id="ppgo" style="margin-top:12px">📣 Chamar o time</button>`,
    boot: () => { let jogo = ap[0]; const el = Y.sheetEl, pa = () => el.querySelectorAll('[data-j]').forEach((b) => b.classList.toggle('on', b.dataset.j === jogo)); pa(); el.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => { jogo = b.dataset.j; pa(); }));
      $('#ppgo').onclick = async () => { $('#ppgo').disabled = true; const r = await call('cy_g_propor', { p_jogo: jogo }); if (!r || r.erro) { $('#ppgo').disabled = false; return erro(r); }
        toast('📣 Time chamado! Quem aceitar entra no jogo'); await puxa(); Y.fecha(true); setTimeout(() => Y.abre(jogo), 300); }; } }; } });
}
}
