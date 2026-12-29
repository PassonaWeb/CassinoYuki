// ================== sem internet: só jogos sem aposta e rapidez; o que ganhar fica guardado ==================
{
const { $, S, save, toast, fmt } = Y;
if (Y.nuvem && Y.nuvem.call) {
  const LIVRES = ['cabeca', 'rapidez'], TELAS = ['notifs', 'editperfil', 'instalar'];
  Y.offline = !navigator.onLine;
  S.offGanho = S.offGanho || 0;
  const mexe0 = Y.mexe;
  const barra = () => {
    let b = $('#offbar'); if (!b) { b = document.createElement('div'); b.id = 'offbar'; document.body.appendChild(b); }
    b.className = Y.offline ? 'on' : '';
    b.innerHTML = Y.offline ? `📡 <b>Você está offline</b> · só jogos sem aposta e rapidez${S.offGanho ? ` · 🪙 ${fmt(S.offGanho)} guardado pra quando voltar` : ''}` : '';
    document.body.classList.toggle('sem-net', Y.offline);
  };
  Y.ficaOff = (off) => {
    if (off === Y.offline) return;
    Y.offline = off; barra();
    if (!off) { // voltou: soma o que ganhou e sincroniza
      const g = S.offGanho, evs = S.offEv || []; S.offGanho = 0; S.offEv = [];
      if (g > 0) { evs.forEach((e) => mexe0(e.v, { pessoal: true, j: e.j })); save(); toast(`📡 Voltou a internet! +${fmt(g)} que você ganhou offline foi pra conta`); }
      Y.nuvem.sobe(); Y.render();
    } else { toast('📡 Sem internet: só jogos sem aposta e rapidez'); if (document.querySelector('#v-social.on')) Y.vai('inicio'); }
  };
  window.addEventListener('offline', () => Y.ficaOff(true));
  window.addEventListener('online', () => { Y.nuvem.call('cy_ranking').catch(() => {}); });
  // offline: o que ganhar vai pra um cofrinho separado
  Y.mexe = (v, opt) => { if (Y.offline && v > 0) { v = Math.round(v); S.offGanho = (S.offGanho || 0) + v; (S.offEv = S.offEv || []).push({ v, j: Y.mesaAtual || 'outro' }); save(); barra(); toast(`🪙 +${fmt(v)} guardado (entra quando a internet voltar)`); return v; } return mexe0(v, opt); };
  const abre0 = Y.abre;
  Y.abre = (id) => { const g = Y.GAMES[id]; if (Y.offline && g && !(LIVRES.includes(g.cat) || TELAS.includes(id))) return toast('📡 Sem internet: só jogos sem aposta e rapidez'); return abre0(id); };
  const vai0 = Y.vai;
  Y.vai = (v) => { if (Y.offline && (v === 'social' || v === 'loja')) return toast('📡 Precisa de internet pra isso'); return vai0(v); };
  ['daily', 'semanal', 'trabalhar', 'esmola', 'refresh', 'compraCofre', 'compraBil', 'usarPacote', 'rrEntrar', 'roubar'].forEach((k) => { const f = Y[k]; if (typeof f === 'function') Y[k] = (...a) => (Y.offline ? toast('📡 Precisa de internet pra isso') : f(...a)); });
  barra();

  // config: sair do grupo ao fechar o app
  S.cfg = S.cfg || {};
  window.addEventListener('pagehide', () => { if (S.cfg.sairGrupo && Y.meuGrupo && Y.meuGrupo()) Y.nuvem.beacon('cy_g_sair'); });
}
}
