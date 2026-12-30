// ================== nuvem: conta com apelido + PIN, save no Supabase, ranking de verdade, pix e roubo ==================
{
const { $, S, save, toast, fmt, esc } = Y;
const API = 'https://mwkuzgseuwqzezimbbqx.supabase.co/rest/v1/rpc/';
const CHAVE = 'sb_publishable_ENQJmrfZGQciQwgNVWsP3A_57xygm9C'; // chave pública (feita pra ficar no app)
const TK = 'yuki-conta', SAVE = 'yukiapp-v2';
let conta = null; try { conta = JSON.parse(localStorage.getItem(TK) || 'null'); } catch (e) {}
Y.REAIS = {};

const rpc = async (f, b) => {
  let r; try { r = await fetch(API + f, { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}) }); }
  catch (e) { Y.ficaOff && Y.ficaOff(true); throw e; }
  Y.ficaOff && Y.ficaOff(false);
  if (!r.ok) throw new Error('rede ' + r.status);
  const t = await r.text(); return t ? JSON.parse(t) : null;
};
const semRede = () => toast('📡 Sem conexão com o servidor, tenta de novo');

// ---------- tela de entrar / criar conta ----------
const telaConta = () => {
  const st = document.createElement('style'); st.textContent = "/* ======== tela de conta ======== */\n#conta{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:radial-gradient(circle at 30% 10%,#7a1222,#1b0b0d 70%)}\n#conta .cbox{width:min(400px,100%);background:linear-gradient(150deg,#5c4a46,#2a201e);border:1px solid rgba(255,255,255,.2);border-radius:26px;padding:22px 20px;box-shadow:0 20px 50px rgba(0,0,0,.5);text-align:center;color:#fff}\n#conta .cyuki{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid var(--gold,#ffd43b);box-shadow:0 0 0 4px rgba(224,22,43,.5)}\n#conta h1{font-family:'Barlow Condensed',sans-serif;font-style:italic;font-weight:800;font-size:32px;margin:8px 0 2px;text-transform:uppercase}\n#conta .lbl{text-align:left}\n#conta .ctabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(0,0,0,.25);border-radius:999px;padding:4px;margin:14px 0 6px}\n#conta .ctabs button{border:0;border-radius:999px;padding:9px;font-weight:800;background:transparent;color:#fff;font:inherit;font-weight:800}\n#conta .ctabs button.on{background:#e0162b}\n#conta .cerr{color:#ffb3bb;min-height:18px;font-weight:700;margin:8px 0 0;font-size:14px}\n#conta input{width:100%}";
  document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'conta';
  d.innerHTML = `<div class="cbox">
    <img src="yuki.jpg" alt="" class="cyuki"><h1>Cassino da Yuki</h1><p class="sec" id="csub">Crie sua conta pra entrar no ranking e jogar com a galera 🎰</p>
    <div class="ctabs"><button class="on" data-m="novo">Criar conta</button><button data-m="entrar">Já tenho conta</button></div>
    <p class="lbl">Apelido</p><div class="betin"><input id="cnick" maxlength="16" autocomplete="username" placeholder="Ex.: Quinello"></div>
    <p class="lbl">PIN (4 a 6 números)</p><div class="betin"><input id="cpin" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" placeholder="••••"></div>
    <p class="cerr" id="cerr"></p>
    <button class="go press" id="cgo">🎰 Criar conta e ganhar 1.000</button>
    <p class="sec" style="font-size:12px;margin-top:10px">Guarde seu PIN: é com ele que você entra em outro celular ou no PC.</p></div>`;
  document.body.appendChild(d);
  let modo = 'novo';
  const pinta = () => { d.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === modo)); $('#cgo').textContent = modo === 'novo' ? '🎰 Criar conta e ganhar 1.000' : '🔓 Entrar'; $('#cerr').textContent = ''; };
  d.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { modo = b.dataset.m; pinta(); }));
  const ERR = { apelido: 'Apelido de 3 a 16 letras ou números', pin: 'O PIN tem que ter de 4 a 6 números', existe: 'Esse apelido já tem dono 😿 Escolhe outro', login: 'Apelido ou PIN errado' };
  $('#cpin').onkeydown = (e) => { if (e.key === 'Enter') $('#cgo').click(); };
  $('#cgo').onclick = async () => {
    const nick = $('#cnick').value.trim(), pin = $('#cpin').value.trim();
    if (nick.length < 3) return ($('#cerr').textContent = ERR.apelido);
    if (!/^\d{4,6}$/.test(pin)) return ($('#cerr').textContent = ERR.pin);
    $('#cgo').disabled = true;
    let r; try { r = await rpc(modo === 'novo' ? 'cy_cadastrar' : 'cy_entrar', { p_nick: nick, p_pin: pin }); } catch (e) { $('#cgo').disabled = false; return ($('#cerr').textContent = 'Sem conexão, tenta de novo'); }
    $('#cgo').disabled = false;
    if (!r || r.erro) return ($('#cerr').textContent = ERR[r && r.erro] || 'Deu ruim, tenta de novo');
    // monta o save deste aparelho com o que veio da nuvem
    const tem = r.estado && Object.keys(r.estado).length;
    const st = tem ? r.estado : Y.novo();
    st.saldo = r.saldo; st.cofre = r.cofre != null ? r.cofre : (st.cofre || 0); st._ev = []; st.perfil = Object.assign({ av: '😎', foto: null }, st.perfil || {}, tem ? {} : { nome: r.nick });
    try { localStorage.setItem(SAVE, JSON.stringify(st)); localStorage.setItem(TK, JSON.stringify({ nick: r.nick, token: r.token })); } catch (e) {}
    location.reload();
  };
};

if (!conta) { Y.semConta = true; telaConta(); }
else {
  Y.nuvem = { nick: conta.nick };
  if (S.perfil.nome === 'Você') S.perfil.nome = conta.nick;

  // ---------- subir o save ----------
  let sujo = true, subindo = null, tSobe; const INICIO = Date.now();
  const assin = () => JSON.stringify([S.perfil.nome, S.perfil.av, S.perfil.foto, S.perfil.borda, S.titulo]);
  const perfilPub = () => { const a = assin(); if (a !== S.perfil._a) { S.perfil.t = S.perfil._a === undefined ? S.perfil.t || 0 : Date.now(); S.perfil._a = a; }
    return { nome: S.perfil.nome, av: S.perfil.av, foto: S.perfil.foto || null, borda: S.perfil.borda || 'vermelho', titulo: S.titulo, cofre: S.cofre || 0, t: S.perfil.t || 0 }; };
  // foto, nome, borda e título iguais em todos os aparelhos (vale o que foi mudado por último)
  const pegaPerfil = (rp) => { if (!rp || !(rp.t > (S.perfil.t || 0))) return;
    Object.assign(S.perfil, { nome: rp.nome || S.perfil.nome, av: rp.av || S.perfil.av, foto: rp.foto || null, borda: rp.borda || S.perfil.borda, t: rp.t });
    if (rp.titulo && S.titulos.includes(rp.titulo)) S.titulo = rp.titulo; S.perfil._a = assin(); Y.topo && Y.topo(); Y.render(); };
  const efeito = (l) => l.reduce((a, e) => { const v = Number(e.v) || 0; if (e.k === 'stake' || e.k === 'gasto' || e.k === 'cofre') return a - v; if (e.k === 'fim') return a + (Number(e.l) || 0); return a + v; }, 0);
  const efCofre = (l) => l.reduce((a, e) => a + (e.k === 'cofre' ? Number(e.v) || 0 : 0), 0);
  const sobe = async () => {
    if (subindo) return subindo;
    if (Y.offline && Y.offline === true && !navigator.onLine) return;
    subindo = (async () => {
      sujo = false; S._ev = S._ev || []; const envio = S._ev.splice(0);
      try {
        const est = JSON.parse(JSON.stringify(S)); delete est._ev;
        const r = await rpc('cy_sync', { p_token: conta.token, p_eventos: envio, p_estado: est, p_perfil: perfilPub() });
        if (r && r.erro === 'sessao') return sairLocal('Sua sessão expirou, entre de novo');
        if (!r || !r.ok) { S._ev.unshift(...envio); sujo = true; return; }
        // o saldo que vale é o do servidor (+ o que aconteceu enquanto a resposta vinha)
        const antes = S.saldo;
        S.saldo = Math.max(0, Number(r.saldo) + efeito(S._ev)); S.cofre = Math.max(0, Number(r.cofre) + efCofre(S._ev));
        pegaPerfil(r.perfil);
        S.estrelas = r.estrelas || 0; S.imoveis = r.imoveis || {}; S.rendaH = r.rendaH || 0; S.pts = r.pts || 0; S.trofeus = r.trofeus || [];
        if (r.renda > 0) toast(`🏠 Seus imóveis renderam +${fmt(r.renda)}`);
        // daily, semanal e limites do dia valem pra todos os aparelhos (o servidor é quem sabe)
        if (r.m) { const tm = (x) => (x ? Date.parse(x) : 0); S.daily = Math.max(S.daily || 0, tm(r.m.daily)); S.semanal = Math.max(S.semanal || 0, tm(r.m.semanal));
          const c = r.m.cnt || {}, dl = new Date().toLocaleDateString('pt-BR'); if (!S.lim || S.lim.dia !== dl) S.lim = { dia: dl }; ['milhao', 'adivinha'].forEach((k) => { if (c[k] > (S.lim[k] || 0)) S.lim[k] = c[k]; }); }
        if (r.recusados > 0) toast('⚠️ Um ganho não valeu: ' + (r.recusados > 1 ? r.recusados + ' registros ' : '') + 'já tinham sido usados ou passaram do limite');
        const ch = (r && r.chegou) || [];
        ch.forEach((m) => {
          const v = Math.abs(Number(m.valor));
          if (m.tipo === 'pix') Y.notifica({ tipo: 'info', cor: 'loja', de: m.de, tit: `💸 ${m.de} te mandou um pix!`, txt: `+${fmt(v)} Yukoins${m.msg ? ' · ' + m.msg : ''}` });
          else if (m.tipo === 'roubado') Y.notifica({ tipo: 'info', cor: 'rr', de: m.de, tit: `🦹 ${m.de} te roubou!`, txt: `Levou ${fmt(v)} Yukoins. Guarda no cofre da próxima 😿` });
          else if (m.tipo === 'multa') Y.notifica({ tipo: 'info', cor: 'pronto', de: m.de, tit: `🚓 ${m.de} tentou te roubar e se deu mal`, txt: `Você ganhou a multa: +${fmt(v)} Yukoins` });
        });
        ch.forEach((m) => { if (m.tipo === 'duelo' && Y.missaoEv) Y.missaoEv('duelo'); if (m.tipo === 'temporada') Y.notifica({ tipo: 'info', cor: 'tit', de: 'Yuki', tit: '🏆 Prêmio da temporada!', txt: `+${fmt(Math.abs(Number(m.valor)))} Yukoins pelo pódio da temporada` }); });
        const soma = ch.reduce((a, m) => a + Number(m.valor), 0);
        if (soma && Date.now() - INICIO < 15000) toast(soma >= 0 ? `💸 Enquanto você tava fora: +${fmt(soma)} Yukoins` : `🦹 Enquanto você tava fora, saíram ${fmt(-soma)} Yukoins`);
        localStorage.setItem(SAVE, JSON.stringify(S));
        if (S.saldo !== antes) { Y.pinta && Y.pinta(S.saldo - antes); Y.render(); }
      } catch (e) { S._ev.unshift(...envio); sujo = true; }
    })();
    try { await subindo; } finally { subindo = null; }
  };
  Y.aoSalvar = () => { sujo = true; clearTimeout(tSobe); tSobe = setTimeout(sobe, 3000); };
  setInterval(() => { sobe(); }, 60e3); // mantém "online" e pega pix/roubos
  document.addEventListener('visibilitychange', () => { if (document.hidden && sujo) sobe(); });

  // ---------- ranking de verdade ----------
  const puxa = async () => {
    try {
      const lista = await rpc('cy_ranking'); const n = {};
      (lista || []).forEach((j) => { if (j.nick !== conta.nick) n[j.nick] = { saldo: Number(j.saldo), perfil: j.perfil || {}, online: j.online, visto: j.visto }; });
      const mudou = JSON.stringify(n) !== JSON.stringify(Y.REAIS); Y.REAIS = n;
      if (mudou && document.querySelector('#v-social.on')) Y.render();
    } catch (e) {}
  };
  puxa(); setInterval(puxa, 20e3);
  setTimeout(sobe, 1500);

  // ---------- pix e roubo ----------
  const ERRO = { saldo: '💸 Saldo insuficiente', alvo: 'Jogador não encontrado', sessao: 'Entre de novo na sua conta' };
  Y.nuvem.pix = async (para, v) => {
    try { save(); await sobe(); const r = await rpc('cy_pix', { p_token: conta.token, p_para: para, p_valor: v }); if (!r || r.erro) { toast(ERRO[r && r.erro] || 'Não deu'); return false; } puxa(); return true; } catch (e) { semRede(); return false; }
  };
  Y.nuvem.roubar = async (alvo, chance, pct, multa) => {
    try { await sobe(); const r = await rpc('cy_roubar', { p_token: conta.token, p_alvo: alvo, p_chance: chance, p_pct: pct, p_multa: multa });
      if (!r || r.erro) { toast({ espera: '🚓 Disfarça! Espera 1 h entre roubos', liso: `${alvo} tá liso, não vale a pena`, alvo: 'Jogador não encontrado' }[r && r.erro] || '📡 Não deu'); return null; }
      await sobe(); puxa(); return r; } catch (e) { semRede(); return null; }
  };

  // ---------- usado pelos desafios ----------
  Y.nuvem.call = (f, b) => rpc(f, Object.assign({ p_token: conta.token }, b || {}));
  Y.nuvem.sobe = () => { save(); return sobe(); };
  Y.nuvem.beacon = (f, b) => { try { fetch(API + f, { method: 'POST', keepalive: true, headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ p_token: conta.token }, b || {})) }); } catch (e) {} };
  Y.nuvem.sairJa = (id) => { try { fetch(API + 'cy_sair_duelo', { method: 'POST', keepalive: true, headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: conta.token, p_id: id }) }); } catch (e) {} };

  // ---------- sair ----------
  const sairLocal = (msg) => { try { localStorage.removeItem(TK); localStorage.removeItem(SAVE); } catch (e) {} location.reload(); };
  Y.nuvem.sair = async () => { try { await sobe(); await rpc('cy_sair', { p_token: conta.token }); } catch (e) {} sairLocal(); };
}
}
