// ================== roleta de cassino de verdade ==================
{
const { $, $$, rnd, fmt, S, save, toast } = Y;
const ORDEM = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const VERM = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const cor = (n) => (n === 0 ? 'verde' : VERM.includes(n) ? 'vermelho' : 'preto');
const HEX = { verde: '#0f8a55', vermelho: '#c8243b', preto: '#231c21' };
const A = 360 / 37, C = 150;
const pt = (r, g) => { const t = (g - 90) * Math.PI / 180; return [C + r * Math.cos(t), C + r * Math.sin(t)]; };

function desenho() {
  const casas = ORDEM.map((n, i) => { const a0 = i * A - A / 2, a1 = a0 + A; const [x1, y1] = pt(118, a0), [x2, y2] = pt(118, a1), [x3, y3] = pt(90, a1), [x4, y4] = pt(90, a0); const [tx, ty] = pt(106, i * A);
    return `<path d="M${x1} ${y1}A118 118 0 0 1 ${x2} ${y2}L${x3} ${y3}A90 90 0 0 0 ${x4} ${y4}Z" fill="${HEX[cor(n)]}" stroke="#c9a45c" stroke-width=".8"/><text x="${tx}" y="${ty}" transform="rotate(${i * A} ${tx} ${ty})" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="#fff">${n}</text>`; }).join('');
  const raios = Array.from({ length: 8 }, (_, i) => { const [x, y] = pt(84, i * 45); return `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="#d9b36a" stroke-width="3" stroke-linecap="round"/>`; }).join('');
  return `<svg viewBox="0 0 300 300" role="img" aria-label="Roleta">
    <defs><radialGradient id="mad" cx="50%" cy="45%"><stop offset="70%" stop-color="#7a4520"/><stop offset="100%" stop-color="#3b200d"/></radialGradient><radialGradient id="cone" cx="50%" cy="40%"><stop offset="0%" stop-color="#8a5a2b"/><stop offset="100%" stop-color="#4a2a12"/></radialGradient></defs>
    <circle cx="150" cy="150" r="149" fill="url(#mad)"/><circle cx="150" cy="150" r="132" fill="#2b170a"/><circle cx="150" cy="150" r="128" fill="none" stroke="#c9a45c" stroke-width="1.5" opacity=".6"/>
    <g class="wheel" id="rw">${casas}<circle cx="150" cy="150" r="90" fill="url(#cone)" stroke="#c9a45c" stroke-width="2"/>${raios}<circle cx="150" cy="150" r="16" fill="#e8c574"/><circle cx="150" cy="150" r="7" fill="#fff4cf"/></g>
    <circle id="rb" cx="150" cy="24" r="6" fill="#fff" stroke="#bbb" stroke-width="1"/>
  </svg>`;
}

Y.jogo('roleta', { em: '🎡', nome: 'Roleta', tag: 'até 36×', cat: 'apostar', tela: () => {
  const ext = [['vermelho', '🔴 Vermelho'], ['preto', '⚫ Preto'], ['par', 'Par'], ['impar', 'Ímpar'], ['baixo', '1 a 18'], ['alto', '19 a 36'], ['d1', '1ª dúzia'], ['d2', '2ª dúzia'], ['d3', '3ª dúzia']];
  const nums = Array.from({ length: 36 }, (_, i) => i + 1);
  return {
    html: Y.chances([['🔴 ⚫ cor · par · ímpar · metade', Y.ev('roleta') ? '48,6% → 2,5×' : '48,6% → 2×'], ['🔢 dúzia', '32,4% → 3×'], ['🎯 número', Y.ev('roleta') ? '2,7% → 50×' : '2,7% → 36×']]) +
      `<div class="rwrap" id="rwrap">${desenho()}<div class="rres" id="rres"><div><b id="rnum">0</b><small id="rcor"></small></div></div></div><div class="res"></div>${Y.apostaBox()}
      <p class="lbl">Sua aposta: <b id="ralvo">🔴 Vermelho</b></p><div class="outside">${ext.map(([k, t]) => `<button class="press" data-r="${k}">${t}</button>`).join('')}</div>
      <div class="board"><button class="gr press" data-r="0">0</button>${nums.map((n) => `<button class="${VERM.includes(n) ? 'rd' : 'bk'} press" data-r="${n}">${n}</button>`).join('')}</div>
      <button class="go press" id="rgirar">🎡 Girar roleta</button>`,
    boot: () => {
      let alvo = 'vermelho', rotW = 0, rotB = 0, girando = false, raf;
      const nomes = Object.fromEntries(ext); const pa = () => { $$('[data-r]', Y.sheetEl).forEach((b) => b.classList.toggle('on', b.dataset.r === alvo)); $('#ralvo').textContent = nomes[alvo] || 'Número ' + alvo; }; pa();
      $$('[data-r]', Y.sheetEl).forEach((b) => (b.onclick = () => { if (girando) return; alvo = b.dataset.r; pa(); }));
      const mult = (n) => { const ev = Y.ev('roleta'); if (/^\d+$/.test(alvo)) return +alvo === n ? (ev ? 50 : 36) : 0; if (n === 0) return 0; const par = ev ? 2.5 : 2;
        return ({ vermelho: cor(n) === 'vermelho', preto: cor(n) === 'preto', par: n % 2 === 0, impar: n % 2 === 1, baixo: n <= 18, alto: n >= 19 })[alvo] ? par : /^d\d$/.test(alvo) ? (Math.ceil(n / 12) === +alvo[1] ? 3 : 0) : 0; };
      const wrap = $('#rwrap'), w = $('#rw'), ball = $('#rb'), rres = $('#rres');
      const girar = () => {
        const v = Y.aposta(); if (!Y.podeApostar(v)) return; girando = true; $('#rgirar').disabled = true; Y.res('', null);
        const n = Y.comSorte(() => rnd(0, 36), (z) => mult(z) > 0), i = ORDEM.indexOf(n);
        const W0 = rotW, W1 = rotW + 360 * 3 + ((360 - ((rotW + i * A) % 360)) % 360);
        const B0 = rotB, B1 = rotB - 360 * 5 - (((rotB % 360) + 360) % 360);
        const t0 = performance.now(), dur = 2500;
        const passo = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3;
          rotW = W0 + (W1 - W0) * e; w.setAttribute('transform', `rotate(${rotW} 150 150)`);
          rotB = B0 + (B1 - B0) * (1 - (1 - k) ** 2.4); const r = k < 0.7 ? 126 : 126 - 22 * Math.min(1, (k - 0.7) / 0.3) + Math.sin(k * 60) * 2 * (1 - k); const [bx, by] = pt(r, rotB); ball.setAttribute('cx', bx); ball.setAttribute('cy', by);
          if (k < 1) raf = requestAnimationFrame(passo);
          else setTimeout(() => {
            wrap.classList.add('pop'); $('#rnum').textContent = n; $('#rcor').textContent = { verde: '🟢 Verde', vermelho: '🔴 Vermelho', preto: '⚫ Preto' }[cor(n)]; rres.style.background = HEX[cor(n)];
            setTimeout(() => { rres.classList.add('on'); paga(); }, 260);
          }, 250);
        };
        // paga uma vez só (mesmo se fechar a janela no meio do giro)
        let pago = false;
        const paga = () => { if (pago) return; pago = true; const m = mult(n); if (m && /^\d+$/.test(alvo)) { S.st.numRoleta = (S.st.numRoleta || 0) + 1; if (S.st.numRoleta >= 3) Y.ganhaTit('sniper'); }
          const l = Y.fim(m ? Math.round(v * (m - 1)) : -v, 'roleta', v, 'roleta'); girando = false;
          if (document.body.contains(rres)) { Y.res(m ? `Deu ${n}! +${fmt(l)} 🎉` : `Deu ${n}... -${fmt(v)}`, !!m); const g = $('#rgirar'); if (g) { g.disabled = false; g.textContent = '🎡 Girar de novo'; } } else toast(m ? `🎡 Deu ${n}! +${fmt(l)}` : `🎡 Deu ${n}... -${fmt(v)}`); };
        Y.ao.fecha = () => { cancelAnimationFrame(raf); if (girando) paga(); };
        // se está mostrando o resultado, ele some e a roleta volta girando
        if (rres.classList.contains('on')) { rres.classList.remove('on'); wrap.classList.remove('pop'); wrap.classList.add('back'); setTimeout(() => wrap.classList.remove('back'), 320); }
        raf = requestAnimationFrame(passo);
      };
      $('#rgirar').onclick = girar;
    },
  };
} });
}
