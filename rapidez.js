// ================== rapidez: quanto mais rápido, mais ganha ==================
{
const { $, rnd, pick, shuffle, fmt, S, save, toast } = Y;
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const emb = (w) => { let s; do { s = shuffle(w.split('')).join(''); } while (s === w); return s.toUpperCase().split('').join(' '); };
const FACIL = ['gato', 'casa', 'bola', 'moeda', 'praia', 'livro', 'sorte', 'festa', 'pizza', 'carro', 'fruta', 'piano'];
const DIFICIL = ['abacaxi', 'chocolate', 'borboleta', 'helicoptero', 'aniversario', 'computador', 'escorregador', 'travesseiro', 'dinossauro', 'geladeira'];
const EMOJI = [['🐝🏠', 'colmeia'], ['☀️🌻', 'girassol'], ['🍿🎬', 'cinema'], ['⭐🐟', 'estrela do mar'], ['🐶🌭', 'cachorro quente'], ['🔥🚒', 'bombeiro'], ['🎂🎉', 'aniversario'], ['🌙🐺', 'lobisomem'], ['🧊🏔️', 'geleira'], ['📺🎮', 'videogame']];
const BAND = [['🇧🇷', 'brasil'], ['🇯🇵', 'japao'], ['🇫🇷', 'franca'], ['🇮🇹', 'italia'], ['🇦🇷', 'argentina'], ['🇩🇪', 'alemanha'], ['🇵🇹', 'portugal'], ['🇲🇽', 'mexico'], ['🇨🇦', 'canada'], ['🇪🇸', 'espanha'], ['🇰🇷', 'coreia do sul'], ['🇺🇸', 'estados unidos']];
const CAP = [['França', 'paris'], ['Japão', 'toquio'], ['Argentina', 'buenos aires'], ['Itália', 'roma'], ['Portugal', 'lisboa'], ['Canadá', 'ottawa'], ['Alemanha', 'berlim'], ['Egito', 'cairo'], ['Espanha', 'madri'], ['Austrália', 'camberra'], ['Rússia', 'moscou'], ['Chile', 'santiago']];
const FRASES = ['a casa sempre ganha', 'a yuki e a mais fofa', 'hoje eu tiro o jackpot', 'quem nao arrisca nao petisca', 'meu saldo vai explodir'];
// cada tipo: [emoji, nome, prêmio base, gerador -> {q, r (lista de respostas), mostra}]
// tempo pro prêmio cheio e pro prêmio do meio, por jogo
const TEMPO = { embaralha: [5, 12], embaralha2: [12, 25], conta: [9, 20], conta2: [15, 32], sequencia: [10, 22], digita: [8, 16], emoji: [6, 14], bandeira: [5, 12], capital: [6, 14] };
const T = {
  embaralha: ['🔤', 'Embaralha', 120, () => { const w = pick(FACIL); return { q: `<div style="font-size:38px;font-weight:700;letter-spacing:.1em">${emb(w)}</div><p class="who2">Desembaralhe a palavra</p>`, r: [w], mostra: w }; }],
  embaralha2: ['🔠', 'Embaralha 2', 220, () => { const w = pick(DIFICIL); return { q: `<div style="font-size:30px;font-weight:700;letter-spacing:.08em">${emb(w)}</div><p class="who2">Palavra difícil!</p>`, r: [w], mostra: w }; }],
  conta: ['🧮', 'Conta', 120, () => { const a = rnd(5, 60), b = rnd(3, 40), s = Math.random() < 0.5; return { q: `<div class="num" style="font-size:52px;font-weight:700">${a} ${s ? '+' : '−'} ${b}</div>`, r: [String(s ? a + b : a - b)], mostra: String(s ? a + b : a - b) }; }],
  conta2: ['🧠', 'Conta 2', 220, () => { const a = rnd(3, 12), b = rnd(3, 12), c = rnd(5, 40); return { q: `<div class="num" style="font-size:44px;font-weight:700">${a} × ${b} + ${c}</div>`, r: [String(a * b + c)], mostra: String(a * b + c) }; }],
  sequencia: ['🔢', 'Sequência', 180, () => { const t = rnd(0, 2); let s; if (t === 0) { const a = rnd(1, 20), d = rnd(2, 9); s = [0, 1, 2, 3, 4].map((i) => a + d * i); } else if (t === 1) { const a = rnd(1, 4), m = rnd(2, 3); s = [0, 1, 2, 3, 4].map((i) => a * m ** i); } else { s = [rnd(1, 5), rnd(1, 5)]; while (s.length < 5) s.push(s.at(-1) + s.at(-2)); } return { q: `<div class="num" style="font-size:36px;font-weight:700">${s.slice(0, 4).join(', ')}, ?</div><p class="who2">Qual é o próximo número?</p>`, r: [String(s[4])], mostra: String(s[4]) }; }],
  emoji: ['😀', 'Emoji', 150, () => { const e = pick(EMOJI); return { q: `<div style="font-size:64px">${e[0]}</div><p class="who2">Que palavra é essa?</p>`, r: [e[1]], mostra: e[1] }; }],
  bandeira: ['🏳️', 'Bandeira', 150, () => { const b = pick(BAND); return { q: `<div style="font-size:84px;line-height:1">${b[0]}</div><p class="who2">De que país é essa bandeira?</p>`, r: [b[1]], mostra: b[1] }; }],
  capital: ['🌎', 'Capital', 150, () => { const c = pick(CAP); return { q: `<div style="font-size:34px;font-weight:700">${c[0]}</div><p class="who2">Qual é a capital?</p>`, r: [c[1], c[1] === 'camberra' ? 'canberra' : c[1], c[1] === 'madri' ? 'madrid' : c[1]], mostra: c[1] }; }],
  digita: ['⌨️', 'Digita', 150, () => { const f = pick(FRASES); return { q: `<div style="font-size:24px;font-weight:700">"${f}"</div><p class="who2">Digite igualzinho, rápido!</p>`, r: [f], mostra: f }; }],
};
Y.RAP = T;
Object.entries(T).forEach(([id, [em, nome, base, gen]]) => Y.jogo(id, { em, nome, tag: `até ${fmt(base * 1.25)}`, cat: 'rapidez', tela: () => { const d = gen();
  return { html: Y.chances([[`⚡ Em até ${TEMPO[id][0]} s`, fmt(base * 1.25)], [`🙂 Em até ${TEMPO[id][1]} s`, fmt(base * 0.6)], ['🐢 Depois disso', fmt(base * 0.25)]], '💰 Prêmio pela rapidez') + `${S.flag.bala ? '<p class="sec">🍬 Bala ativa: +50% nessa</p>' : ''}<div class="stage" style="min-height:130px"><div>${d.q}</div></div><p class="who2 num" id="rz-t">⏱️ 0,0 s</p><div class="betin"><input id="rz" autocomplete="off" autocapitalize="none" placeholder="Sua resposta"><button class="btn press" id="rzgo">Enviar</button></div><div class="res" style="margin-top:10px"></div><button class="go alt press" id="rznovo">${em} Próximo</button>`,
    boot: () => { const t0 = Y.agora(); let ok = false; const inp = $('#rz'); setTimeout(() => inp.focus({ preventScroll: true }), 350);
      const tick = setInterval(() => { if (!ok) $('#rz-t').textContent = `⏱️ ${((Y.agora() - t0) / 1000).toFixed(1).replace('.', ',')} s`; }, 100); Y.ao.fecha = () => clearInterval(tick);
      const vai = () => { if (ok) return Y.abre(id); const s = (Y.agora() - t0) / 1000;
        if (d.r.some((r) => norm(r) === norm(inp.value))) { ok = true; let v = base * (s <= TEMPO[id][0] ? 1.25 : s <= TEMPO[id][1] ? 0.6 : 0.25) * (1 + Y.tit('rapid')); if (S.flag.bala) { v *= 1.5; delete S.flag.bala; } v = Y.mexe(Y.bonus(v, 'rapid')); S.vit[id] = (S.vit[id] || 0) + 1; save(); Y.res(`Acertou em ${s.toFixed(1).replace('.', ',')} s! +${fmt(v)} ⚡`, true); $('#rzgo').textContent = 'Próximo'; }
        else { Y.res('Ainda não... tenta de novo', false); inp.select(); } };
      $('#rzgo').onclick = vai; inp.onkeydown = (e) => { if (e.key === 'Enter') vai(); };
      $('#rznovo').onclick = () => { if (!ok) toast(`A resposta era: ${d.mostra}`); Y.abre(id); }; } }; } }));
}
