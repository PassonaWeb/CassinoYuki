// ================== nuvem: conta com apelido + PIN, save no Supabase, ranking de verdade, pix e roubo ==================
{
const { $, S, save, toast, fmt, esc } = Y;
const API = 'https://mwkuzgseuwqzezimbbqx.supabase.co/rest/v1/rpc/';
const CHAVE = 'sb_publishable_ENQJmrfZGQciQwgNVWsP3A_57xygm9C'; // chave pública (feita pra ficar no app)
const TK = 'yuki-conta', SAVE = 'yukiapp-v2';
let conta = null; try { conta = JSON.parse(localStorage.getItem(TK) || 'null'); } catch (e) {}
Y.REAIS = {};

const rpc = async (f, b) => {
  const r = await fetch(API + f, { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}) });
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
    st.saldo = r.saldo; st.perfil = Object.assign({ av: '😎', foto: null }, st.perfil || {}, tem ? {} : { nome: r.nick });
    try { localStorage.setItem(SAVE, JSON.stringify(st)); localStorage.setItem(TK, JSON.stringify({ nick: r.nick, token: r.token })); } catch (e) {}
    location.reload();
  };
};

if (!conta) { Y.semConta = true; telaConta(); }
else {
  Y.nuvem = { nick: conta.nick };
  if (S.perfil.nome === 'Você') S.perfil.nome = conta.nick;

  // ---------- subir o save ----------
  let sujo = true, subindo = null, tSobe;
  const perfilPub = () => ({ nome: S.perfil.nome, av: S.perfil.av, foto: S.perfil.foto || null, borda: S.perfil.borda || 'vermelho', titulo: S.titulo, cofre: S.cofre || 0 });
  const sobe = async () => {
    if (subindo) return subindo;
    subindo = (async () => {
      sujo = false; const enviado = S.saldo;
      try {
        const r = await rpc('cy_salvar', { p_token: conta.token, p_saldo: enviado, p_estado: JSON.parse(JSON.stringify(S)), p_perfil: perfilPub() });
        if (r && r.erro === 'sessao') return sairLocal('Sua sessão expirou, entre de novo');
        const ch = (r && r.chegou) || [];
        if (ch.length) {
          const soma = ch.reduce((a, m) => a + Number(m.valor), 0); S.saldo = Math.max(0, S.saldo + soma);
          ch.forEach((m) => {
            const v = Math.abs(Number(m.valor));
            if (m.tipo === 'pix') Y.notifica({ tipo: 'info', cor: 'loja', de: m.de, tit: `💸 ${m.de} te mandou um pix!`, txt: `+${fmt(v)} Yukoins${m.msg ? ' · ' + m.msg : ''}` });
            else if (m.tipo === 'roubado') Y.notifica({ tipo: 'info', cor: 'rr', de: m.de, tit: `🦹 ${m.de} te roubou!`, txt: `Levou ${fmt(v)} Yukoins. Guarda no cofre da próxima 😿` });
            else if (m.tipo === 'multa') Y.notifica({ tipo: 'info', cor: 'pronto', de: m.de, tit: `🚓 ${m.de} tentou te roubar e se deu mal`, txt: `Você ganhou a multa: +${fmt(v)} Yukoins` });
          });
          save(); Y.render();
        }
      } catch (e) { sujo = true; }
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
  Y.nuvem.roubo = async (alvo, ganhou, v) => {
    try { await sobe(); const r = await rpc('cy_roubo', { p_token: conta.token, p_alvo: alvo, p_ganhou: ganhou, p_valor: v }); if (!r || r.erro) { toast(ERRO[r && r.erro] || 'Não deu'); return null; } puxa(); return Number(r.valor); } catch (e) { semRede(); return null; }
  };

  // ---------- sair ----------
  const sairLocal = (msg) => { try { localStorage.removeItem(TK); localStorage.removeItem(SAVE); } catch (e) {} location.reload(); };
  Y.nuvem.sair = async () => { try { await sobe(); await rpc('cy_sair', { p_token: conta.token }); } catch (e) {} sairLocal(); };
}
}
