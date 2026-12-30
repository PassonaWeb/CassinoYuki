// ================== jogos de aposta ==================
{
const { $, $$, rnd, pick, shuffle, fmt, S, save, toast } = Y;
const sh = () => Y.sheetEl;
const x = (n) => String(n).replace('.', ',');
const ap = (id, em, nome, tag, tela) => Y.jogo(id, { em, nome, tag, cat: 'apostar', tela });

// ---------- cartas ----------
const NAIPES = ['♠', '♥', '♦', '♣'], NOMES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
Y.baralho = () => shuffle(NAIPES.flatMap((n) => NOMES.map((v, i) => ({ v: i + 1, n, t: v }))));
Y.cartaHTML = (c, esconde, extra = '') => esconde ? `<div class="card back ${extra}">?</div>` : `<div class="card ${c.n === '♥' || c.n === '♦' ? 'r' : ''} ${extra}">${c.t}${c.n}</div>`;
const flip = (el) => el && el.animate([{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });

// ---------- moeda ----------
ap('moeda', '🪙', 'Moeda', '2×', () => ({
  html: Y.chances([['✅ Acertar o lado', '50% → paga 2×'], ['❌ Errar', '50%']]) + `<div class="stage"><div class="huge" id="coin">🪙</div></div><div class="res"></div>${Y.apostaBox()}<div class="two"><button class="go press" data-l="cara">🙂 Cara</button><button class="go press" data-l="coroa">👑 Coroa</button></div>`,
  boot: () => $$('[data-l]', sh()).forEach((b) => (b.onclick = () => {
    const v = Y.aposta(); if (!Y.podeApostar(v)) return; const lado = b.dataset.l, el = $('#coin');
    $$('[data-l]', sh()).forEach((z) => (z.disabled = true));
    el.animate([{ transform: 'rotateY(0) translateY(0)' }, { transform: 'rotateY(900deg) translateY(-50px)' }, { transform: 'rotateY(1800deg) translateY(0)' }], { duration: 800, easing: 'ease-out' });
    const r = Y.comSorte(() => (Math.random() < 0.5 ? 'cara' : 'coroa'), (z) => z === lado);
    setTimeout(() => { el.textContent = r === 'cara' ? '🙂' : '👑'; const l = Y.fim(r === lado ? v : -v, 'moeda', v); Y.res(r === lado ? `Deu ${r}! +${fmt(l)} 🎉` : `Deu ${r}... -${fmt(v)}`, r === lado); $$('[data-l]', sh()).forEach((z) => (z.disabled = false)); }, 800);
  })),
}));

// ---------- dado ----------
ap('dado', '🎲', 'Dado', '5×', () => ({
  html: Y.chances([['🎯 Acertar o número', '16,7% → paga 5×'], ['❌ Errar', '83,3%']]) + `${S.flag.dadoProx ? '<p class="sec">🎲 Dado viciado ativo: o próximo resultado já foi "preparado"</p>' : ''}<div class="stage"><div class="dice">${Y.dieHTML('die')}</div></div><div class="res"></div>${Y.apostaBox()}<p class="lbl">Escolha seu número</p><div class="three">${[1, 2, 3, 4, 5, 6].map((n) => `<button class="go press" style="margin:0" data-n="${n}">${'⚀⚁⚂⚃⚄⚅'[n - 1]} ${n}</button>`).join('')}</div>`,
  boot: () => $$('[data-n]', sh()).forEach((b) => (b.onclick = () => {
    const v = Y.aposta(); if (!Y.podeApostar(v)) return; const n = +b.dataset.n, el = $('#die');
    let r; if (S.flag.dadoProx) { r = S.flag.dadoProx; delete S.flag.dadoProx; } else r = Y.comSorte(() => rnd(1, 6), (z) => z === n);
    Y.rola(el, r); $$('[data-n]', sh()).forEach((x) => (x.disabled = true));
    setTimeout(() => { $$('[data-n]', sh()).forEach((x) => (x.disabled = false)); const l = Y.fim(r === n ? v * 4 : -v, 'dado', v, 'dado'); Y.res(r === n ? `Caiu ${r}! +${fmt(l)} 🎯` : `Caiu ${r}, você chutou ${n}`, r === n); }, 1050);
  })),
}));

// ---------- jokenpô ----------
ap('jokenpo', '✊', 'Jokenpô', '2×', () => ({
  html: Y.chances([['🎉 Ganhar', '33,3% → paga 2×'], ['🤝 Empatar', '33,3% → devolve'], ['😈 Perder', '33,3%']]) + `<div class="stage"><div class="huge" id="jk">✊ ✋</div></div><div class="res"></div>${Y.apostaBox()}<div class="three"><button class="go press" data-j="pedra">✊ Pedra</button><button class="go press" data-j="papel">✋ Papel</button><button class="go press" data-j="tesoura">✌️ Tesoura</button></div>`,
  boot: () => { const E = { pedra: '✊', papel: '✋', tesoura: '✌️' }, G = { pedra: 'tesoura', papel: 'pedra', tesoura: 'papel' };
    $$('[data-j]', sh()).forEach((b) => (b.onclick = () => { const v = Y.aposta(); if (!Y.podeApostar(v)) return; const e = b.dataset.j; const y = Y.comSorte(() => pick(Object.keys(E)), (z) => G[e] === z || z === e); const el = $('#jk');
      el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 200, iterations: 3 }); el.textContent = '✊ ✊';
      setTimeout(() => { el.textContent = `${E[e]} ${E[y]}`; const r = e === y ? 0 : G[e] === y ? 1 : -1; const l = Y.fim(r * v, 'jokenpo', v); Y.res(r > 0 ? `Você ganhou! +${fmt(l)}` : r < 0 ? `A Yuki ganhou 😈 -${fmt(v)}` : 'Empate! Devolvido 🤝', r > 0 ? true : r < 0 ? false : null); }, 620); })); },
}));

// ---------- caça-níquel ----------
ap('slots', '🎰', 'Caça-níquel', 'até 20×', () => { const S7 = [['🍒', 30, 3], ['🍋', 25, 4], ['🍇', 18, 5], ['🔔', 12, 6], ['⭐', 8, 8], ['💎', 5, 10], ['7️⃣', 2, 20]];
  return { html: Y.chances([['🍒🍒🍒', '2,7% → 3×'], ['🍋🍋🍋', '1,56% → 4×'], ['🍇🍇🍇', '0,58% → 5×'], ['🔔🔔🔔', '0,17% → 6×'], ['⭐⭐⭐', '0,05% → 8×'], ['💎💎💎', '0,013% → 10×'], ['7️⃣7️⃣7️⃣', '0,0008% → 20×'], ['😅 Dupla', '47,3% → devolve']]) + `<div class="stage"><div class="neon"><div class="reel" id="reel"><span>🍒</span><span>🍋</span><span>7️⃣</span></div></div></div><div class="res"></div>${Y.apostaBox()}<button class="go press" id="girar">🎰 Girar</button>`,
    boot: () => { const roda = () => { let r = Math.random() * 100; for (const s of S7) if ((r -= s[1]) < 0) return s; return S7[0]; };
      $('#girar').onclick = () => { const v = Y.aposta(); if (!Y.podeApostar(v)) return; const reel = $('#reel'); reel.classList.remove('win'); reel.classList.add('spin'); $('#girar').disabled = true;
        const t = Y.comSorte(() => [roda(), roda(), roda()], (z) => z[0][0] === z[1][0] || z[1][0] === z[2][0] || z[0][0] === z[2][0]);
        const spans = $$('span', reel); [0, 1, 2].forEach((i) => setTimeout(() => { spans[i].textContent = t[i][0]; if (i === 2) reel.classList.remove('spin'); }, 500 + i * 250));
        setTimeout(() => { ($('#girar') || {}).disabled = false; const tr = t[0][0] === t[1][0] && t[1][0] === t[2][0], du = !tr && (t[0][0] === t[1][0] || t[1][0] === t[2][0] || t[0][0] === t[2][0]); if (tr) reel.classList.add('win'); if (tr && t[0][0] === '7️⃣') Y.ganhaTit('rei7'); const l = Y.fim(tr ? v * (t[0][2] - 1) : du ? 0 : -v, 'slots', v, 'slots'); Y.res(tr ? `${t[0][2] >= 10 ? 'JACKPOT' : 'Trinca'}! +${fmt(l)} 💰` : du ? 'Dupla! Aposta devolvida 😅' : `Não foi dessa vez... -${fmt(v)}`, tr ? true : du ? null : false); }, 1100); }; } }; });

// ---------- corrida ----------
ap('corrida', '🐎', 'Corrida', '4,5×', () => { const N = ['Pé de Pano', 'Relâmpago', 'Biscoito', 'Trovão', 'Paçoquinha']; let esc = 1;
  return { html: Y.chances([['🥇 Seu cavalo vencer', '20% → paga 4,5×'], ['❌ Perder', '80%']]) + `<div class="track" id="track">${N.map((n, i) => `<div class="lane" data-h="${i + 1}"><span>🏇</span><i>${i + 1}. ${n}</i></div>`).join('')}</div><div class="res" style="margin-top:8px"></div>${Y.apostaBox()}<p class="lbl">Seu cavalo</p><div class="chips">${N.map((n, i) => `<button class="chip press" data-c="${i + 1}">${i + 1}. ${n}</button>`).join('')}</div><button class="go press" id="largar">🏁 Largar!</button>`,
    boot: () => { const pc = () => { $$('[data-c]', sh()).forEach((c) => c.classList.toggle('on', +c.dataset.c === esc)); $$('.lane', sh()).forEach((l) => l.classList.toggle('me', +l.dataset.h === esc)); }; pc();
      $$('[data-c]', sh()).forEach((c) => (c.onclick = () => { esc = +c.dataset.c; pc(); }));
      $('#largar').onclick = () => { const v = Y.aposta(); if (!Y.podeApostar(v)) return; $('#largar').disabled = true;
        let pago = false; const venc = Y.comSorte(() => rnd(1, 5), (z) => z === esc); const pos = [0, 0, 0, 0, 0], sp = $$('.lane span', sh());
        const tick = setInterval(() => { for (let i = 0; i < 5; i++) pos[i] = Math.min(i + 1 === venc ? 100 : 93, pos[i] + Math.random() * 6 + (i + 1 === venc ? 1.2 : 0)); sp.forEach((s, i) => (s.style.left = `calc(${pos[i]}% - ${pos[i] * 0.34}px)`)); if (pos[venc - 1] >= 100) { clearInterval(tick); if (pago) return; pago = true; ($('#largar') || {}).disabled = false; const l = Y.fim(venc === esc ? Math.round(v * 3.5) : -v, 'corrida', v); Y.res(venc === esc ? `🥇 ${N[venc - 1]} venceu! +${fmt(l)}` : `${N[venc - 1]} venceu... -${fmt(v)}`, venc === esc); } }, 90);
        Y.ao.fecha = () => { clearInterval(tick); if (!pago) { pago = true; const l = Y.fim(venc === esc ? Math.round(v * 3.5) : -v, 'corrida', v); toast(venc === esc ? `🐎 Seu cavalo venceu! +${fmt(l)}` : `🐎 Seu cavalo perdeu... -${fmt(v)}`); } }; }; } }; });

// ---------- campo minado ----------
ap('minas', '💣', 'Campo minado', 'até 50×', () => { let nb = 3, st = null;
  const multi = (b, k) => { let m = 1; for (let i = 0; i < k; i++) m *= (25 - i) / (25 - b - i); return Math.min(100, m * 0.97); }; // teto de 100×
  const tab = () => [1, 3, 5, 10].map((b) => [`💣 ${b} · 1ª casa ${Math.round((25 - b) / 25 * 100)}%`, [1, 3, 5].map((k) => `${k}→${x(multi(b, k).toFixed(2))}×`).join(' ')]);
  return { html: Y.chances(tab()) + `<div class="stage" style="min-height:0"><div class="mines" id="mines">${Array.from({ length: 25 }, (_, i) => `<button class="press" data-m="${i}" aria-label="Casa ${i + 1}">❔</button>`).join('')}</div></div><div class="res"></div>${Y.apostaBox()}<div class="cfg"><p class="lbl">Quantas bombas?</p><div class="chips">${[1, 3, 5, 7, 10].map((b) => `<button class="chip press" data-nb="${b}">💣 ${b}</button>`).join('')}</div></div><button class="go press" id="mgo">💣 Começar</button>`,
    boot: () => { const cs = $$('[data-m]', sh()), go = $('#mgo'); const pb = () => $$('[data-nb]', sh()).forEach((c) => c.classList.toggle('on', +c.dataset.nb === nb)); pb();
      $$('[data-nb]', sh()).forEach((c) => (c.onclick = () => { if (st) return toast('Termine a rodada primeiro'); nb = +c.dataset.nb; pb(); }));
      const m = () => multi(st.b.length, st.ab.length);
      go.onclick = () => {
        if (st) { if (!st.ab.length) return toast('Abra pelo menos uma casa'); const mm = m(); if (mm >= 10) Y.ganhaTit('desarmador'); Y.devolve(st.v); const l = st.v + Y.fim(Math.round(st.v * mm) - st.v, 'minas', st.v, 'minas'); Y.res(`Sacou ${x(mm.toFixed(2))}× · +${fmt(l)} 💰`, true); st.b.forEach((i) => { if (!st.ab.includes(i)) cs[i].textContent = '💣'; }); st = null; go.textContent = '💣 Começar'; return; }
        const v = Y.aposta(); if (!Y.podeApostar(v)) return; Y.mexe(-v, { pessoal: true, stake: true }); const b = []; while (b.length < nb) { const i = rnd(0, 24); if (!b.includes(i)) b.push(i); }
        st = { v, b, ab: [] }; cs.forEach((c) => { c.className = 'press'; c.textContent = '❔'; }); Y.res(`Cuidado com as ${nb} bombas!`, null); go.textContent = 'Sacar';
      };
      cs.forEach((c) => (c.onclick = () => { if (!st) return toast('Aperte Começar primeiro'); const i = +c.dataset.m; if (st.ab.includes(i)) return;
        if (st.b.includes(i)) { if (Math.random() < Y.sorte()) { const livre = [...Array(25).keys()].find((k) => !st.b.includes(k) && !st.ab.includes(k)); st.b = st.b.map((z) => (z === i ? livre : z)); } else { c.className = 'b'; c.textContent = '💥'; st.b.forEach((z) => { if (z !== i) cs[z].textContent = '💣'; }); Y.devolve(st.v); Y.fim(-st.v, 'minas', st.v); Y.res(`Bomba! -${fmt(st.v)}`, false); st = null; go.textContent = '💣 Começar'; return; } }
        st.ab.push(i); c.className = 's'; c.textContent = '💎'; c.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' }); Y.res(`${x(m().toFixed(2))}× · ${fmt(st.v * m())} no bolso`, null); go.textContent = `Sacar ${fmt(st.v * m())}`; }));
      Y.ao.fecha = () => { if (st) { Y.mexe(st.v, { pessoal: true, devolve: true }); } }; } }; });

// ---------- foguete ----------
// ---------- foguete (crash) ----------
ap('foguete', '🚀', 'Foguete', 'até 100×', () => { let alvo = 0;
  const k = 0.18, M = (t) => Math.exp(k * t), T0 = 4, W = 300, Hh = 190, X0 = 34, Y0 = 200;
  return { html: Y.chances([['Chegar a 1,5×', '64,7%'], ['Chegar a 2×', '48,5%'], ['Chegar a 3×', '32,3%'], ['Chegar a 5×', '19,4%'], ['Chegar a 10×', '9,7%'], ['Chegar a 100×', '0,97%']], '📊 Chance de o foguete chegar lá') +
    `<div class="crash" id="cr"><div class="stars" id="crs"></div><svg viewBox="0 0 340 230" id="crsvg"><defs><linearGradient id="crg" x1="0" x2="1"><stop offset="0" stop-color="#ff4d8d"/><stop offset="1" stop-color="#ffd43b"/></linearGradient><filter id="crgl"><feGaussianBlur stdDeviation="3"/></filter></defs><g id="crgrid"></g><path id="crp2" fill="none" stroke="url(#crg)" stroke-width="10" opacity=".35" filter="url(#crgl)"/><path id="crp" fill="none" stroke="url(#crg)" stroke-width="4" stroke-linecap="round"/></svg><div id="crm"></div><div class="rk2" id="crk">🚀</div><div class="crx"><b class="num" id="crv">1,00×</b><small id="crl">PAGAMENTO ATUAL</small></div></div>
    <div class="res" style="margin-top:8px"></div>${Y.apostaBox()}<div class="cfg"><p class="lbl">Pular sozinho em (opcional)</p><div class="chips"><button class="chip press on" data-a="0">✋ Eu pulo</button>${[1.5, 2, 3, 5, 10].map((a) => `<button class="chip press" data-a="${a}">${x(a)}×</button>`).join('')}</div></div><button class="go press" id="voar">🚀 Decolar</button>`,
    boot: () => { const pa = () => $$('[data-a]', sh()).forEach((c) => c.classList.toggle('on', +c.dataset.a === alvo)); pa();
      $$('[data-a]', sh()).forEach((c) => (c.onclick = () => { alvo = +c.dataset.a; pa(); }));
      const svg = $('#crsvg'), P = $('#crp'), P2 = $('#crp2'), rk = $('#crk'), cv = $('#crv'), cl = $('#crl'), grid = $('#crgrid'), mk = $('#crm'), stars = $('#crs'), cr = $('#cr');
      stars.innerHTML = Array.from({ length: 40 }, () => `<i style="left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;--s:${(Math.random() * 2 + 1).toFixed(1)}px"></i>`).join('');
      let st = null, raf;
      const pos = (t, m, tm, mm) => [X0 + (t / tm) * W, Y0 - ((m - 1) / (mm - 1)) * Hh];
      const desenha = (t, m) => { const tm = Math.max(T0, t), mm = Math.max(M(T0), m); let d = '';
        for (let i = 0; i <= 40; i++) { const tt = (t * i) / 40, [a, b] = pos(tt, M(tt), tm, mm); d += (i ? 'L' : 'M') + a.toFixed(1) + ' ' + b.toFixed(1); }
        P.setAttribute('d', d); P2.setAttribute('d', d);
        const ys = [1, 1 + (mm - 1) * 0.33, 1 + (mm - 1) * 0.66, mm], xs = [0, tm / 3, (2 * tm) / 3, tm];
        grid.innerHTML = ys.map((y) => { const [, b] = pos(0, y, tm, mm); return `<line x1="${X0}" x2="${X0 + W}" y1="${b}" y2="${b}" stroke="rgba(255,255,255,.08)"/><text x="4" y="${b + 4}" fill="rgba(255,255,255,.55)" font-size="10">${x(y.toFixed(1))}×</text>`; }).join('') + xs.map((q) => { const [a] = pos(q, 1, tm, mm); return `<text x="${a}" y="${Y0 + 18}" fill="rgba(255,255,255,.45)" font-size="10" text-anchor="middle">${Math.round(q)}s</text>`; }).join('');
        const [a, b] = pos(t, m, tm, mm), r = cr.getBoundingClientRect(), sx = r.width / 340, sy = r.height / 230;
        const ang = t < T0 ? Math.atan2(k * M(t) * (Hh / (M(T0) - 1)), W / T0) * 180 / Math.PI : 90;
        rk.style.transform = `translate(${a * sx}px,${b * sy}px) translate(-50%,-50%) rotate(${45 - ang}deg)`;
        stars.style.setProperty('--v', t > T0 ? Math.min(6, 1 + (t - T0) / 2) : 0);
        mk.innerHTML = st.bots.filter((q) => q.saiu).map((q) => { const [c, e] = pos(q.t, q.m, tm, mm); return `<span class="crbot" style="left:${(c / 340) * 100}%;top:${(e / 230) * 100}%">${Y.pfp(q.n, 22)}<small>${q.n} ${x(q.m.toFixed(2))}×</small></span>`; }).join('');
      };
      const acaba = (ok, mult) => { if (!st || st.fim) return; st.fim = true; if (!ok) cancelAnimationFrame(raf); const v = st.v; $('#voar').textContent = '🚀 Decolar de novo'; $('#voar').classList.remove('cash');
        if (ok) { if (mult >= 10) Y.ganhaTit('astronauta'); const l = Y.fim(Math.round(v * mult) - v, 'foguete', v, 'foguete'); cl.textContent = `VOCÊ PULOU EM ${x(mult.toFixed(2))}×`; Y.res(`Pulou em ${x(mult.toFixed(2))}×! +${fmt(l)} 🪂`, true); }
        else { const l = Y.fim(-v, 'foguete', v, 'foguete'); Y.res(`Explodiu em ${x(st.crash.toFixed(2))}× 💥 -${fmt(v)}`, false); } };
      const passo = () => { if (!st) return; const t = (Y.agora() - st.t0) / 1000, m = M(t);
        st.bots.forEach((q) => { if (!q.saiu && m >= q.alvo && q.alvo < st.crash) { q.saiu = true; q.t = Math.log(q.alvo) / k; q.m = q.alvo; } });
        if (m >= st.crash) { const tc = Math.log(st.crash) / k; desenha(tc, st.crash); cv.textContent = x(st.crash.toFixed(2)) + '×'; rk.textContent = '💥'; cr.classList.add('boom'); cl.textContent = 'EXPLODIU'; if (!st.fim) { if (st.pulou) { st.fim = true; } else acaba(false); } st.voando = false; $('#voar').disabled = false; return; }
        desenha(t, m); cv.textContent = x(m.toFixed(2)) + '×';
        if (!st.pulou) { $('#voar').textContent = `🪂 Pular agora · ${fmt(st.v * m)}`; if (st.alvo && m >= st.alvo) { st.pulou = true; acaba(true, st.alvo); } }
        raf = requestAnimationFrame(passo); };
      $('#voar').onclick = () => {
        if (st && st.voando) { if (st.pulou) return; st.pulou = true; const m = M((Y.agora() - st.t0) / 1000); acaba(true, Math.min(m, st.crash)); $('#voar').disabled = true; return; }
        const v = Y.aposta(); if (!Y.podeApostar(v)) return;
        const voo = () => Math.max(1, Math.floor((0.97 / Math.max(1e-6, Math.random())) * 100) / 100); const crash = Y.comSorte(voo, (z) => z >= (alvo || 2));
        const nomes = shuffle(Object.keys(S.bots)).slice(0, 4);
        st = { v, crash, alvo, t0: Y.agora(), voando: true, pulou: false, fim: false, bots: nomes.map((n) => ({ n, alvo: 1.1 + Math.random() * Math.random() * 6 })) };
        rk.textContent = '🚀'; cr.classList.remove('boom'); cl.textContent = 'PAGAMENTO ATUAL'; Y.res('', null); $('#voar').classList.add('cash');
        raf = requestAnimationFrame(passo); };
      st = { bots: [] }; desenha(0.001, 1); st = null;
      Y.ao.fecha = () => { cancelAnimationFrame(raf); if (st && !st.fim && st.voando) { const m = Math.min(M((Y.agora() - st.t0) / 1000), st.crash); if (m < st.crash) { st.pulou = true; acaba(true, m); toast(`🚀 Pulou em ${x(m.toFixed(2))}×`); } else acaba(false); } }; } }; });

// ---------- maior ou menor ----------
ap('mm', '↕️', 'Maior ou menor', 'até 20×', () => ({
  html: Y.chances([['Com um 2: maior', '92%'], ['Com um 6: maior', '58%'], ['Com um 7', '50% cada lado'], ['Cada acerto', '× 0,90 ÷ chance (até 20×)']]) + `<div class="stage"><div id="mmc">${Y.cartaHTML(null, true, 'big')}</div></div><div class="res"></div>${Y.apostaBox()}<div class="two"><button class="go press" id="maior">⬆️ Maior</button><button class="go press" id="menor">⬇️ Menor</button></div><button class="go alt press" id="mmgo">🃏 Começar</button>`,
  boot: () => { let st = null; const mostra = (c) => { $('#mmc').innerHTML = Y.cartaHTML(c, false, 'big'); flip($('#mmc .card')); };
    $('#mmgo').onclick = () => { if (st && st.m > 1) { Y.devolve(st.v); const l = st.v + Y.fim(Math.round(st.v * st.m) - st.v, 'maiormenor', st.v, 'cartas'); Y.res(`Sacou ${x(st.m.toFixed(2))}× · +${fmt(l)} 💰`, true); st = null; $('#mmgo').textContent = '🃏 Começar'; return; } if (st) return toast('Acerte pelo menos uma antes de sacar');
      const v = Y.aposta(); if (!Y.podeApostar(v)) return; Y.mexe(-v, { pessoal: true, stake: true }); st = { v, b: Y.baralho(), m: 1 }; st.c = st.b.pop(); mostra(st.c); Y.res('A próxima é maior ou menor?', null); $('#mmgo').textContent = 'Sacar'; };
    const joga = (maior) => { if (!st) return toast('Aperte Começar primeiro'); const a = st.c.v, p = maior ? (13 - a) / 12 : (a - 1) / 12; let nv = st.b.pop(); if (nv.v !== a && !(maior ? nv.v > a : nv.v < a) && Math.random() < Y.sorte() * 0.3) nv = st.b.pop(); mostra(nv); st.c = nv;
      if (nv.v === a) return Y.res('Empate! Passa 🤝', null);
      if (maior ? nv.v > a : nv.v < a) { st.m = Math.min(20, st.m * (0.9 / Math.max(p, 0.08))); if (st.m >= 8) Y.ganhaTit('cartas'); Y.res(`Acertou! ${x(st.m.toFixed(2))}× · ${fmt(st.v * st.m)}`, true); $('#mmgo').textContent = `Sacar ${fmt(st.v * st.m)}`; }
      else { Y.devolve(st.v); Y.fim(-st.v, 'maiormenor', st.v); Y.res(`Errou! -${fmt(st.v)}`, false); st = null; $('#mmgo').textContent = '🃏 Começar'; } };
    $('#maior').onclick = () => joga(true); $('#menor').onclick = () => joga(false); Y.ao.fecha = () => { if (st) Y.mexe(st.v, { pessoal: true, devolve: true }); }; },
}));

// ---------- pôquer (5 cartas, uma troca) ----------
const avalia = (m) => { const v = m.map((c) => (c.v === 1 ? 14 : c.v)).sort((a, b) => b - a), cnt = {}; v.forEach((z) => (cnt[z] = (cnt[z] || 0) + 1)); const grp = Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0]); const flush = m.every((c) => c.n === m[0].n); const u = [...new Set(v)]; let seq = u.length === 5 && v[0] - v[4] === 4; if (u.join() === '14,5,4,3,2') seq = true;
  const tipo = seq && flush ? 8 : grp[0][1] === 4 ? 7 : grp[0][1] === 3 && grp[1][1] === 2 ? 6 : flush ? 5 : seq ? 4 : grp[0][1] === 3 ? 3 : grp[0][1] === 2 && grp[1][1] === 2 ? 2 : grp[0][1] === 2 ? 1 : 0;
  return { tipo, nome: ['Carta alta', 'Um par', 'Dois pares', 'Trinca', 'Sequência', 'Flush', 'Full house', 'Quadra', 'Straight flush'][tipo], k: [tipo, ...grp.map((g) => +g[0])] }; };
const compara = (a, b) => { for (let i = 0; i < Math.max(a.k.length, b.k.length); i++) { if ((a.k[i] || 0) !== (b.k[i] || 0)) return (a.k[i] || 0) - (b.k[i] || 0); } return 0; };
Y.avalia = avalia; Y.compara = compara;
ap('poker', '♠️', 'Pôquer', '2×', () => ({
  html: Y.chances([['🎉 Mão mais forte que a da Yuki', '~50% → paga 2×'], ['🤝 Empate', 'devolve'], ['🃏 Dica', 'troque as cartas soltas']]) + `<p class="who2">🎀 Yuki</p><div class="hand" id="py"></div><p class="who2" id="pyn"></p><p class="who2">Você · toque nas cartas pra trocar</p><div class="hand" id="pm"></div><p class="who2" id="pmn"></p><div class="res"></div>${Y.apostaBox()}<button class="go press" id="pgo">♠️ Dar as cartas</button>`,
  boot: () => { let st = null; const pinta = (rev) => { $('#py').innerHTML = (st ? st.y : Array(5).fill(null)).map((c) => Y.cartaHTML(c, !rev)).join(''); $('#pm').innerHTML = (st ? st.m : Array(5).fill(null)).map((c, i) => (st ? Y.cartaHTML(c, false, st.sel.includes(i) ? 'sel press' : 'press') : Y.cartaHTML(null, true))).join(''); $$('#pm .card', sh()).forEach((el, i) => (el.onclick = () => { if (!st || st.fase !== 'troca') return; st.sel = st.sel.includes(i) ? st.sel.filter((z) => z !== i) : [...st.sel, i]; pinta(); })); $('#pmn').textContent = st ? avalia(st.m).nome : ''; $('#pyn').textContent = rev && st ? avalia(st.y).nome : ''; }; pinta();
    $('#pgo').onclick = () => {
      if (!st) { const v = Y.aposta(); if (!Y.podeApostar(v)) return; Y.mexe(-v, { pessoal: true, stake: true }); const b = Y.baralho(); st = { v, b, m: b.splice(0, 5), y: b.splice(0, 5), sel: [], fase: 'troca' }; pinta(); Y.res('Escolha as cartas pra trocar (ou nenhuma)', null); $('#pgo').textContent = '🔄 Trocar e mostrar'; return; }
      st.sel.forEach((i) => (st.m[i] = st.b.pop())); const ay = avalia(st.y); const ficar = ay.tipo >= 1 ? st.y.map((c, i) => (st.y.filter((d) => d.v === c.v).length > 1 ? -1 : i)).filter((i) => i >= 0) : st.y.map((c, i) => [c.v, i]).sort((p, q) => p[0] - q[0]).slice(0, 3).map((p) => p[1]); ficar.forEach((i) => (st.y[i] = st.b.pop()));
      let am = avalia(st.m); if (compara(am, avalia(st.y)) < 0 && Math.random() < Y.sorte() * 0.5) { st.y = st.b.splice(0, 5); }
      am = avalia(st.m); const c = compara(am, avalia(st.y)); st.sel = []; st.fase = 'fim'; pinta(true); Y.devolve(st.v); const l = Y.fim(c > 0 ? st.v : c < 0 ? -st.v : 0, 'poker', st.v, 'cartas');
      Y.res(c > 0 ? `${am.nome} vence! +${fmt(l)} ♠️` : c < 0 ? `A Yuki venceu com ${avalia(st.y).nome} 😈` : 'Empate! Devolvido', c > 0 ? true : c < 0 ? false : null); st = null; $('#pgo').textContent = '♠️ Dar as cartas de novo'; };
    Y.ao.itens = { carta: () => { if (!st || !st.jog) return toast('🃏 Use a carta durante uma mão'); $('#carta').click(); } };
    Y.ao.fecha = () => { if (st) Y.mexe(st.v, { pessoal: true, devolve: true }); }; },
}));

// ---------- blackjack ----------
const pts = (m) => { let t = 0, a = 0; m.forEach((c) => { t += c.v === 1 ? 11 : Math.min(10, c.v); if (c.v === 1) a++; }); while (t > 21 && a) { t -= 10; a--; } return t; };
Y.pts = pts;
ap('blackjack', '🂡', 'Blackjack', '2× · BJ 2,5×', () => ({
  html: Y.chances([['🎉 Ganhar', '~43% → paga 2×'], ['🤑 Blackjack (21 de cara)', '~4,8% → paga 2,5×'], ['🤝 Empate', '~9% → devolve']]) + `<p class="who2">🎀 Yuki <b id="by"></b></p><div class="hand" id="bjy"></div><p class="who2">Você <b id="bm"></b></p><div class="hand" id="bjm"></div><div class="res" style="margin-top:8px"></div>${Y.apostaBox()}<div class="three" id="bjacts" style="margin-top:12px"><button class="go press" style="margin:0" id="pedir">➕ Pedir</button><button class="go press" style="margin:0" id="parar">✋ Parar</button><button class="go press" style="margin:0" id="dobrar">✖️2 Dobrar</button></div><button class="go alt press" id="carta" hidden>🃏 Carta na manga</button><button class="go alt press" id="bjgo">🂡 Dar as cartas</button>`,
  boot: () => { let st = null; const pinta = (rev) => { $('#bjy').innerHTML = st ? st.y.map((c, i) => Y.cartaHTML(c, i === 1 && !rev)).join('') : Y.cartaHTML(null, true) + Y.cartaHTML(null, true); $('#bjm').innerHTML = st ? st.m.map((c) => Y.cartaHTML(c)).join('') : Y.cartaHTML(null, true) + Y.cartaHTML(null, true); $('#bm').textContent = st ? `(${pts(st.m)})` : ''; $('#by').textContent = st && rev ? `(${pts(st.y)})` : ''; $('#carta').hidden = !(st && st.jog && Y.tem('carta')); }; pinta();
    const acaba = () => { st.jog = false; while (pts(st.y) < 17) st.y.push(st.b.pop()); let m = pts(st.m), y = pts(st.y);
      if (m <= 21 && (y > 21 || m > y) === false && m !== y && Math.random() < Y.sorte() * 0.5) { st.y = [st.b.pop(), st.b.pop()]; while (pts(st.y) < 17) st.y.push(st.b.pop()); y = pts(st.y); }
      pinta(true); const bj = m === 21 && st.m.length === 2; const r = m > 21 ? -1 : y > 21 || m > y ? 1 : m === y ? 0 : -1; Y.devolve(st.v);
      const l = Y.fim(r > 0 ? Math.round(st.v * (bj ? 1.5 : 1)) : r * st.v, 'blackjack', st.v, 'cartas'); Y.res(r > 0 ? `${bj ? 'BLACKJACK! ' : ''}Você ganhou +${fmt(l)}` : r < 0 ? (m > 21 ? `Estourou (${m}) 💥` : `A Yuki fez ${y} 😈`) : 'Empate! Devolvido', r > 0 ? true : r < 0 ? false : null); st = null; $('#bjgo').hidden = false; };
    $('#bjgo').onclick = () => { const v = Y.aposta(); if (!Y.podeApostar(v)) return; Y.mexe(-v, { pessoal: true, stake: true }); const b = Y.baralho(); st = { v, b, m: [b.pop(), b.pop()], y: [b.pop(), b.pop()], jog: true }; $('#bjgo').hidden = true; Y.res('Pedir ou parar?', null); pinta(); if (pts(st.m) === 21) acaba(); };
    $('#pedir').onclick = () => { if (!st || !st.jog) return toast('Aperte Dar as cartas'); st.m.push(st.b.pop()); pinta(); flip($('#bjm .card:last-child')); if (pts(st.m) >= 21) acaba(); };
    $('#parar').onclick = () => { if (!st || !st.jog) return toast('Aperte Dar as cartas'); acaba(); };
    $('#dobrar').onclick = () => { if (!st || !st.jog) return toast('Aperte Dar as cartas'); if (st.m.length > 2) return toast('Só dá pra dobrar com 2 cartas'); if (S.saldo < st.v) return toast('💸 Sem saldo pra dobrar'); Y.mexe(-st.v, { pessoal: true, stake: true }); st.v *= 2; st.m.push(st.b.pop()); pinta(); acaba(); };
    $('#carta').onclick = () => { if (!st || !Y.tem('carta')) return; Y.gasta('carta'); const velha = st.m.pop(); st.m.push(st.b.pop()); pinta(); flip($('#bjm .card:last-child')); toast(`🃏 Trocou ${velha.t}${velha.n}`); if (pts(st.m) >= 21) acaba(); };
    Y.ao.itens = { carta: () => { if (!st || !st.jog) return toast('🃏 Use a carta durante uma mão'); $('#carta').click(); } };
    Y.ao.fecha = () => { if (st) Y.mexe(st.v, { pessoal: true, devolve: true }); }; },
}));

// ---------- jogo da velha contra a Yuki ----------
ap('velha', '⭕', 'Jogo da velha', '2×', () => ({
  html: Y.chances([['🏆 Ganhar da Yuki', 'paga 2×'], ['🤝 Deu velha', 'devolve'], ['😈 Perder', 'perde a aposta']], '📋 Como paga') + `<div class="stage"><div class="ttt" id="vt"></div></div><div class="res"></div>${Y.apostaBox()}<button class="go press" id="vgo">⭕ Começar</button>`,
  boot: () => { const LN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], ganha = (t, p) => LN.find((l) => l.every((i) => t[i] === p));
    let st = null;
    const pinta = (lin) => { const t = st ? st.t : Array(9).fill(''); $('#vt').innerHTML = t.map((c, i) => `<button class="press ${c === 'X' ? 'mx' : c === 'O' ? 'mo' : ''} ${lin && lin.includes(i) ? 'w' : ''}" data-c="${i}" ${!st || c || st.vez ? 'disabled' : ''}>${c === 'X' ? '✕' : c === 'O' ? '○' : ''}</button>`).join('');
      $$('[data-c]', sh()).forEach((b) => (b.onclick = () => joga(+b.dataset.c))); };
    const fimJ = (r, lin) => { pinta(lin); const v = st.v; st = null; $('#vgo').hidden = false;
      if (r === 0) { Y.mexe(v, { pessoal: true, devolve: true }); Y.rodada(false); Y.res('Deu velha! Devolvido 🤝', null); } else { Y.devolve(v); const l = Y.fim(r > 0 ? v : -v, 'velha', v); Y.res(r > 0 ? `Três em linha! +${fmt(l)} 🎉` : 'A Yuki fez a linha 😼', r > 0); } };
    const confere = () => { const g = ganha(st.t, 'X') || ganha(st.t, 'O'); if (g) { fimJ(st.t[g[0]] === 'X' ? 1 : -1, g); return true; } if (st.t.every(Boolean)) { fimJ(0); return true; } return false; };
    const yuki = () => { st.vez = 1; pinta(); setTimeout(() => { if (!st) return; const t = st.t, livres = t.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0), tenta = (p) => livres.find((i) => { t[i] = p; const g = ganha(t, p); t[i] = ''; return g; });
      let j = tenta('O'); if (j == null && Math.random() < 0.75) j = tenta('X'); if (j == null && !t[4] && Math.random() < 0.6) j = 4; if (j == null) j = pick(livres); t[j] = 'O'; st.vez = 0; if (!confere()) pinta(); }, 650); };
    const joga = (i) => { if (!st || st.vez || st.t[i]) return; st.t[i] = 'X'; if (!confere()) yuki(); };
    $('#vgo').onclick = () => { const v = Y.aposta(); if (!Y.podeApostar(v)) return; Y.mexe(-v, { pessoal: true, stake: true }); st = { v, t: Array(9).fill(''), vez: 0 }; $('#vgo').hidden = true; Y.res(Math.random() < 0.5 ? 'Você começa!' : 'A Yuki começa!', null); if ($('.res', sh()).textContent.includes('Yuki')) yuki(); else pinta(); };
    pinta(); Y.ao.fecha = () => { if (st) Y.mexe(st.v, { pessoal: true, devolve: true }); }; },
}));
}
// jogo da velha contra a Yuki saiu (dava pra ganhar sempre); a velha continua nos desafios entre pessoas
delete Y.GAMES.velha;
