// ================== ganhar sem apostar: quiz, forca, adivinha, guess, milhão ==================
{
const { $, $$, rnd, pick, shuffle, fmt, S, save, toast } = Y;
const sh = () => Y.sheetEl;
const cab = (id, em, nome, tag, tela) => Y.jogo(id, { em, nome, tag, cat: 'cabeca', tela });
const PREMIO = { 1: 50, 2: 120, 3: 250 };
// [categoria, dificuldade 1-3, pergunta, opções, certa]
const QUIZ = [
  ['🌎', 1, 'Qual é o maior oceano do mundo?', ['Atlântico', 'Índico', 'Pacífico', 'Ártico'], 2], ['🌎', 2, 'Qual é a capital da Austrália?', ['Sydney', 'Canberra', 'Melbourne', 'Perth'], 1],
  ['🌎', 2, 'Em que continente fica o Egito?', ['Ásia', 'Europa', 'África', 'Oceania'], 2], ['🌎', 3, 'Qual é o país com mais ilhas no mundo?', ['Indonésia', 'Filipinas', 'Suécia', 'Japão'], 2],
  ['🔬', 1, 'Qual planeta é conhecido como planeta vermelho?', ['Vênus', 'Júpiter', 'Marte', 'Saturno'], 2], ['🔬', 1, 'Qual gás as plantas absorvem do ar?', ['Oxigênio', 'Gás carbônico', 'Hélio', 'Nitrogênio'], 1],
  ['🔬', 2, 'Quantos ossos tem o corpo humano adulto?', ['186', '206', '226', '256'], 1], ['🔬', 3, 'Qual é o símbolo químico do ouro?', ['Ag', 'Au', 'Go', 'Or'], 1],
  ['📚', 1, 'Quantos lados tem um hexágono?', ['5', '6', '7', '8'], 1], ['📚', 2, 'Quem escreveu Dom Casmurro?', ['José de Alencar', 'Machado de Assis', 'Clarice Lispector', 'Jorge Amado'], 1],
  ['📚', 3, 'Em que ano o Brasil ficou independente?', ['1808', '1822', '1889', '1500'], 1], ['🎨', 1, 'Quem pintou a Mona Lisa?', ['Van Gogh', 'Picasso', 'Da Vinci', 'Monet'], 2],
  ['🎨', 2, 'Qual cor resulta da mistura de azul e amarelo?', ['Roxo', 'Verde', 'Laranja', 'Marrom'], 1], ['⚽', 1, 'Quantos jogadores um time de futebol tem em campo?', ['9', '10', '11', '12'], 2],
  ['⚽', 2, 'Quantas Copas do Mundo o Brasil já ganhou?', ['3', '4', '5', '6'], 2], ['⚽', 3, 'Em que país foi a primeira Copa do Mundo?', ['Brasil', 'Itália', 'Uruguai', 'França'], 2],
  ['🎮', 1, 'Qual bloco do Minecraft só quebra com picareta de diamante?', ['Diamante', 'Obsidiana', 'Ferro', 'Pedra'], 1], ['🎮', 2, 'Qual é o nome do encanador da Nintendo?', ['Luigi', 'Mario', 'Wario', 'Toad'], 1],
  ['🍔', 1, 'De que fruta é feito o guacamole?', ['Manga', 'Abacate', 'Limão', 'Banana'], 1], ['🍔', 2, 'De que país vem o sushi?', ['China', 'Coreia', 'Japão', 'Tailândia'], 2],
  ['🐾', 1, 'Qual é o maior animal do mundo?', ['Elefante', 'Baleia-azul', 'Girafa', 'Tubarão-baleia'], 1], ['🐾', 2, 'Quantas patas tem uma aranha?', ['6', '8', '10', '12'], 1],
  ['🐾', 3, 'Qual é o único mamífero que voa?', ['Esquilo-voador', 'Morcego', 'Colugo', 'Petauro'], 1], ['🔬', 3, 'Qual é a velocidade da luz, aproximadamente?', ['300 mil km/s', '30 mil km/s', '3 milhões km/s', '150 mil km/s'], 0],
  ['🌎', 3, 'Qual é o maior rio totalmente brasileiro?', ['Amazonas', 'São Francisco', 'Paraná', 'Tocantins'], 1], ['📚', 2, 'Quantos minutos tem um dia?', ['1240', '1340', '1440', '1540'], 2],
];
Y.QUIZ = QUIZ;
const marca = (os, certa, i) => { os[certa].classList.add('ok'); if (i !== certa) os[i].classList.add('bad'); };
const lupa = (q, os) => { if (!S.flag.lupa) return; delete S.flag.lupa; save(); shuffle([0, 1, 2, 3].filter((i) => i !== q[4])).slice(0, 2).forEach((i) => os[i].classList.add('gone')); toast('🔍 Lupa: 2 erradas sumiram'); };

// ---------- quiz ----------
cab('quiz', '❓', 'Quiz', 'até 250', () => { const q = pick(QUIZ);
  return { html: Y.chances([['🟢 Fácil', '50'], ['🟡 Média', '120'], ['🔴 Difícil', '250']], '💰 Prêmios (sem apostar!)') + `<p class="sec" style="margin-top:8px">${q[0]} ${['', '🟢 Fácil', '🟡 Média', '🔴 Difícil'][q[1]]} · vale <b>${fmt(PREMIO[q[1]])}</b>${S.flag.mira ? ' · 🎯 mira 2×' : ''}</p><p style="font-size:19px;margin:6px 0 12px">${q[2]}</p><div class="opts">${q[3].map((o, i) => `<button class="opt press" data-o="${i}">${'ABCD'[i]}) ${o}</button>`).join('')}</div><div class="res" style="margin-top:12px"></div><button class="go press" id="outra">❓ Outra pergunta</button>`,
    boot: () => { const os = $$('[data-o]', sh()); lupa(q, os); let feito = false; Y.ao.itens = { lupa: () => { if (feito) return toast('🔍 Use na próxima pergunta'); Y.usar('lupa'); lupa(q, os); } };
      os.forEach((b) => (b.onclick = () => { if (feito || b.classList.contains('gone')) return; feito = true; const i = +b.dataset.o; marca(os, q[4], i);
        if (i === q[4]) { let v = PREMIO[q[1]] * (1 + Y.tit('quiz')); if (S.flag.mira) { v *= 2; delete S.flag.mira; } v = Y.bonus(v, 'quiz'); S.st.quiz++; if (S.st.quiz >= 50) Y.ganhaTit('cdf'); S.vit.quiz = (S.vit.quiz || 0) + 1; Y.mexe(v); Y.res(`Certa resposta! +${fmt(v)} 🧠`, true); } else Y.res('Errou! Mas não perdeu nada 😉', false); }));
      $('#outra').onclick = () => Y.abre('quiz'); } }; });

// ---------- milhão (8 perguntas, pode parar) ----------
const DEGRAUS = [100, 300, 700, 1500, 4000, 10000, 30000, 100000];
cab('milhao', '💰', 'Show do Milhão', '1× por dia', () => { if (Y.lim('milhao').resta <= 0) return Y.cooldown('milhao'); let n = 0, qs = [...shuffle(QUIZ.filter((q) => q[1] === 1)).slice(0, 3), ...shuffle(QUIZ.filter((q) => q[1] === 2)).slice(0, 3), ...shuffle(QUIZ.filter((q) => q[1] === 3)).slice(0, 2)];
  return { html: `<div style="display:grid;grid-template-columns:1fr 130px;gap:12px;margin-top:10px"><div><p class="sec" id="mn"></p><p style="font-size:18px;margin:4px 0 10px" id="mq"></p><div class="opts" id="mo" style="grid-template-columns:1fr"></div></div><div class="ladder" id="ml"></div></div><div class="res" style="margin-top:10px"></div><button class="go alt press" id="mparar">✋ Parar e levar</button><p class="sec" style="margin-top:8px">Errou? Perde o que ganhou nessa rodada. Não precisa apostar nada pra jogar.</p>`,
    boot: () => { let fim = false, comecou = false; Y.guardaSaida('milhao', () => comecou && !fim);
      const pinta = () => { $('#ml').innerHTML = DEGRAUS.map((d, i) => `<div class="${i === n ? 'at' : i < n ? 'ok' : ''}"><span>${i + 1}</span><b class="num">${fmt(d)}</b></div>`).join(''); if (fim) return; const q = qs[n]; $('#mn').textContent = `Pergunta ${n + 1} de 8 · vale ${fmt(DEGRAUS[n])}`; $('#mq').textContent = q[2]; $('#mo').innerHTML = q[3].map((o, i) => `<button class="opt press" data-o="${i}">${'ABCD'[i]}) ${o}</button>`).join('');
        const os = $$('[data-o]', sh()); lupa(q, os); Y.ao.itens = { lupa: () => { if (fim) return; Y.usar('lupa'); lupa(q, os); } }; $('#mparar').textContent = n ? `✋ Parar e levar ${fmt(DEGRAUS[n - 1])}` : '✋ Desistir';
        os.forEach((b) => (b.onclick = () => { if (fim || b.classList.contains('gone')) return; if (!comecou) { comecou = true; Y.gastaLim('milhao'); } const i = +b.dataset.o; marca(os, q[4], i);
          if (i !== q[4]) { fim = true; Y.res('Errou! Foi tudo embora 😭', false); $('#mparar').textContent = '💰 Jogar de novo'; return; }
          n++; if (n === 8) { fim = true; Y.ganhaTit('enciclopedia'); const v = Y.mexe(Y.bonus(DEGRAUS[7] * (1 + Y.tit('quiz')), 'quiz')); Y.res(`🏆 GANHOU O MILHÃO! +${fmt(v)}`, true); $('#mparar').textContent = '💰 Jogar de novo'; pinta(); return; }
          setTimeout(pinta, 700); })); };
      pinta(); $('#mparar').onclick = () => { if (fim) return Y.abre('milhao'); if (n) { const v = Y.mexe(Y.bonus(DEGRAUS[n - 1] * (1 + Y.tit('quiz')), 'quiz')); Y.res(`Parou e levou +${fmt(v)} 💰`, true); } else Y.res('Desistiu sem ganhar', null); fim = true; $('#mparar').textContent = '💰 Jogar de novo'; }; } }; });

// ---------- forca ----------
const PALAVRAS = ['cassino', 'roleta', 'moeda', 'estrela', 'abacaxi', 'girafa', 'chocolate', 'foguete', 'brigadeiro', 'travesseiro', 'computador', 'borboleta', 'guarda-chuva', 'paralelepipedo', 'hipopotamo', 'tartaruga', 'melancia', 'sorvete', 'pipoca', 'dinossauro']; Y.PALAVRAS = PALAVRAS;
cab('forca', '🪢', 'Forca', 'até 250', () => { const w = pick(PALAVRAS), ok = new Set(['-']); let erros = 0, fim = false; const MAX = 6;
  return { html: `<div class="stage" style="min-height:110px"><div><div class="huge" id="fb" style="font-size:56px">😃</div><p class="who2" id="fe"></p></div></div><div class="word" id="fw"></div><div class="res" style="margin-top:10px"></div><div class="keys" id="fk">${'abcdefghijklmnopqrstuvwxyz'.split('').map((l) => `<button class="press" data-k="${l}">${l.toUpperCase()}</button>`).join('')}</div><div class="two"><button class="go alt press" id="fdica">💡 Usar dica${Y.tem('dica') ? ` (${S.inv.dica})` : ''}</button><button class="go press" id="fnova">🪢 Nova palavra</button></div>`,
    boot: () => { const pinta = () => { $('#fw').innerHTML = w.split('').map((l) => `<span>${ok.has(l) ? l.toUpperCase() : ''}</span>`).join(''); $('#fb').textContent = ['😃', '🙂', '😐', '😟', '😨', '😱', '💀'][erros]; $('#fe').textContent = `${MAX - erros} vidas`; };
      const chuta = (l) => { if (fim || ok.has(l)) return; ok.add(l); const b = $(`[data-k="${l}"]`, sh()); if (w.includes(l)) b && b.classList.add('y'); else { erros++; b && b.classList.add('n'); } pinta();
        if (w.split('').every((c) => ok.has(c))) { fim = true; const v = Y.mexe(Y.bonus(Math.max(40, 250 - erros * 40))); S.vit.forca = (S.vit.forca || 0) + 1; save(); Y.res(`Acertou! +${fmt(v)} 🎉`, true); }
        else if (erros >= MAX) { fim = true; Y.res(`Enforcado! Era ${w.toUpperCase()}`, false); } };
      $$('[data-k]', sh()).forEach((b) => (b.onclick = () => chuta(b.dataset.k)));
      Y.ao.itens = { dica: () => $('#fdica').click() };
      $('#fdica').onclick = () => { if (fim) return; if (!Y.tem('dica')) return toast('💡 Compre uma Dica na loja'); Y.gasta('dica'); chuta(pick(w.split('').filter((c) => !ok.has(c)))); };
      $('#fnova').onclick = () => Y.abre('forca'); pinta(); } }; });

// ---------- adivinha ----------
cab('adivinha', '🔢', 'Adivinha', '3× por dia', () => { if (Y.lim('adivinha').resta <= 0) return Y.cooldown('adivinha'); const alvo = rnd(1, 100); let tent = 0, fim = false; const L = Y.lim('adivinha');
  return { html: Y.chances([['Acertar em 1 a 3 chutes', '300'], ['Em 4 a 5 chutes', '150'], ['Em 6 a 7 chutes', '60']], '💰 Prêmios') + `<div class="stage" style="min-height:100px"><div><div class="huge" style="font-size:56px" id="ad">🤔</div><p class="who2" id="adt">Pensei num número de 1 a 100. Você tem 7 chutes!<br><span class="pill gold">Partida ${L.usados + 1} de ${L.max} hoje · sobram ${L.resta - 1} depois desta</span></p></div></div><div class="betin"><input id="adv" class="num" inputmode="numeric" placeholder="Seu chute"><button class="btn press" id="adgo">Chutar</button></div><div class="res" style="margin-top:10px"></div><div class="vits" id="adh"></div><button class="go alt press" id="adnovo" hidden>🔢 Novo número</button>`,
    boot: () => { Y.guardaSaida('adivinha', () => tent > 0 && !fim); const vai = () => { if (fim) return; const n = parseInt($('#adv').value); if (!(n >= 1 && n <= 100)) return toast('Um número de 1 a 100'); if (!tent) Y.gastaLim('adivinha'); tent++; $('#adv').value = ''; $('#adh').insertAdjacentHTML('beforeend', `<span>${n} ${n === alvo ? '✅' : n < alvo ? '⬆️' : '⬇️'}</span>`);
        if (n === alvo) { fim = true; $('#adnovo').hidden = false; const v = Y.mexe(Y.bonus(tent <= 3 ? 300 : tent <= 5 ? 150 : 60)); S.vit.adivinha = (S.vit.adivinha || 0) + 1; save(); $('#ad').textContent = '🎉'; Y.res(`Acertou em ${tent}! +${fmt(v)}`, true); }
        else if (tent >= 7) { fim = true; $('#adnovo').hidden = false; $('#ad').textContent = '😈'; Y.res(`Acabaram os chutes! Era ${alvo}`, false); } else { $('#ad').textContent = n < alvo ? '⬆️' : '⬇️'; Y.res(`É ${n < alvo ? 'maior' : 'menor'} que ${n} · ${7 - tent} chutes`, null); } };
      $('#adgo').onclick = vai; $('#adv').onkeydown = (e) => { if (e.key === 'Enter') vai(); }; $('#adnovo').onclick = () => { if (tent > 0 && !fim) return toast('Termine essa partida primeiro'); Y.abre('adivinha'); }; } }; });

// ---------- guess (termo) ----------
const TERMOS = ['sorte', 'moeda', 'prata', 'ouros', 'copas', 'jogar', 'festa', 'gatos', 'praia', 'livro', 'mundo', 'banco', 'carta', 'verde', 'noite', 'fruta', 'campo', 'forte', 'tempo', 'risco', 'lucro', 'nuvem', 'piano', 'trevo', 'sonho']; Y.TERMOS = TERMOS;
// ---------- guess: escolhe quantas letras (cada tamanho 1× por dia) e quantos chutes ----------
const GW = { 4: ['casa', 'bola', 'gato', 'mesa', 'vida', 'amor', 'lago', 'fogo', 'rato', 'pato', 'sapo', 'luar', 'mapa', 'dado', 'copo', 'mato', 'nave', 'ouro', 'rosa', 'sino', 'tela', 'pipa', 'jogo', 'pena', 'sola'],
  5: TERMOS, 6: ['escola', 'janela', 'cidade', 'sapato', 'banana', 'cavalo', 'tomate', 'parede', 'camisa', 'planta', 'queijo', 'jardim', 'gaveta', 'salada', 'pijama', 'cereja', 'girafa', 'coruja', 'futuro', 'roleta', 'moedas', 'bolota', 'pirata', 'piscar', 'brilho'],
  7: ['cadeira', 'sorvete', 'laranja', 'martelo', 'cozinha', 'abacaxi', 'caderno', 'tesoura', 'caminho', 'foguete', 'pintura', 'baralho', 'torneio', 'cassino', 'palhaco', 'vitoria', 'estrela', 'pantufa', 'formiga', 'bigodes', 'tomates', 'sapatos', 'escolas', 'panelas', 'girafas'] };
const GBASE = { 4: 200, 5: 300, 6: 450, 7: 650 }, GMULT = { 3: 2.3, 4: 1.7, 5: 1.3, 6: 1, 7: 0.8, 8: 0.6 };
[4, 5, 6, 7].forEach((n) => (Y.LIM['termo' + n] = 1));
Y.LIM.termo = 4; // só pra mostrar "x de 4 hoje" no botão
const guessResta = () => [4, 5, 6, 7].filter((n) => Y.lim('termo' + n).resta > 0);
Y.lim = ((orig) => (id) => { if (id !== 'termo') return orig(id); const r = guessResta().length, m = new Date(); m.setHours(24, 0, 0, 0); return { max: 4, usados: 4 - r, resta: r, volta: m - Date.now() }; })(Y.lim);
cab('termo', '🟩', 'Guess', '4 tamanhos por dia', () => {
  if (!guessResta().length) return Y.cooldown('termo');
  let n = guessResta()[0], ch = 6;
  return { html: Y.chances([['🟩 Letra no lugar certo', ''], ['🟨 Letra em outro lugar', ''], ['⬛ Não tem essa letra', ''], ['💰 Mais letras e menos chutes', 'pagam mais']], '📋 Como funciona') +
    `<div id="gsetup"><p class="lbl">Quantas letras? (cada uma 1× por dia)</p><div class="chips">${[4, 5, 6, 7].map((k) => `<button class="chip press" data-n="${k}" ${Y.lim('termo' + k).resta > 0 ? '' : 'disabled'}>${k} letras${Y.lim('termo' + k).resta > 0 ? '' : ' ✓'}</button>`).join('')}</div>
     <p class="lbl">Quantos chutes você quer ter?</p><div class="chips">${[3, 4, 5, 6, 7, 8].map((k) => `<button class="chip press" data-c="${k}">${k}</button>`).join('')}</div>
     <p class="sec num" id="gpr" style="margin-top:10px"></p><button class="go press" id="gok">🟩 Começar</button></div>
    <div id="gplay" hidden><p class="sec" id="ginfo" style="text-align:center"></p><div class="wordle" id="tw"></div><div class="betin"><input id="tv" autocomplete="off" autocapitalize="none"><button class="btn press" id="tgo">Enviar</button></div><div class="res" style="margin-top:10px"></div><button class="go alt press" id="tdica">💡 Dica${Y.tem('dica') ? ` (${S.inv.dica})` : ''}</button></div>`,
    boot: () => { let w, lin = [], fim = false, comecou = false;
      const premio = () => Math.round(GBASE[n] * GMULT[ch]);
      const pa = () => { $$('[data-n]', sh()).forEach((b) => b.classList.toggle('on', +b.dataset.n === n)); $$('[data-c]', sh()).forEach((b) => b.classList.toggle('on', +b.dataset.c === ch)); $('#gpr').textContent = `💰 Acertando: ${fmt(premio())} Yukoins (${n} letras, ${ch} chutes)`; }; pa();
      $$('[data-n]', sh()).forEach((b) => (b.onclick = () => { n = +b.dataset.n; pa(); })); $$('[data-c]', sh()).forEach((b) => (b.onclick = () => { ch = +b.dataset.c; pa(); }));
      const pinta = () => { $('#tw').innerHTML = Array.from({ length: ch }, (_, i) => `<div style="grid-template-columns:repeat(${n},${n > 5 ? 40 : 46}px)">${Array.from({ length: n }, (_, j) => { const g = lin[i]; if (!g) return '<span></span>'; const l = g[j]; return `<span class="${w[j] === l ? 'g' : w.includes(l) ? 'y' : 'x'}">${l}</span>`; }).join('')}</div>`).join(''); };
      $('#gok').onclick = () => { w = pick(GW[n]); comecou = true; Y.gastaLim('termo' + n); $('#gsetup').hidden = true; $('#gplay').hidden = false; $('#ginfo').textContent = `${n} letras · ${ch} chutes · vale ${fmt(premio())}`; $('#tv').maxLength = n; $('#tv').placeholder = `Palavra de ${n} letras`; pinta(); setTimeout(() => $('#tv').focus({ preventScroll: true }), 100); };
      const vai = () => { if (fim || !w) return; const g = $('#tv').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (g.length !== n || !/^[a-z]+$/.test(g)) return toast(`Precisa ter ${n} letras`); lin.push(g); $('#tv').value = ''; pinta();
        if (g === w) { fim = true; const v = Y.mexe(Y.bonus(premio())); S.vit.termo = (S.vit.termo || 0) + 1; save(); Y.res(`Acertou em ${lin.length}! +${fmt(v)} 🎉`, true); } else if (lin.length >= ch) { fim = true; Y.res(`Era ${w.toUpperCase()}`, false); } };
      $('#tgo').onclick = vai; $('#tv').onkeydown = (e) => { if (e.key === 'Enter') vai(); };
      Y.guardaSaida('termo' + n, () => comecou && !fim); Y.ao.sair = ((g) => () => { if (!comecou || fim) return true; return g(); })(Y.ao.sair);
      Y.ao.itens = { dica: () => $('#tdica').click() };
      $('#tdica').onclick = () => { if (!w) return toast('Comece a partida primeiro'); if (!Y.tem('dica')) return toast('💡 Compre uma Dica na loja'); Y.gasta('dica'); const i = rnd(0, n - 1); toast(`💡 A ${i + 1}ª letra é ${w[i].toUpperCase()}`); }; } }; });
}
