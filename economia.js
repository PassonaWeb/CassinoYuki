// ================== economia: daily, carreira, cofre, loja, mochila ==================
{
const { $, $$, rnd, pick, fmt, S, save, toast } = Y;
S.flag = S.flag || {};

// ---------- ganhos sem apostar ----------
Y.CARGOS = [[0, '🧽 Estagiário', 1], [10, '🍹 Garçom do cassino', 1.6], [25, '🃏 Crupiê', 2.5], [50, '🎰 Gerente de mesa', 4], [100, '🕴️ Supervisor', 6], [180, '💼 Diretor', 9], [300, '🏛️ Vice-presidente', 14], [500, '🤝 Sócio da Yuki', 22]];
Y.cargo = (n = S.trabN) => { const i = Y.CARGOS.filter((c) => n >= c[0]).length - 1; return { i, c: Y.CARGOS[i], p: Y.CARGOS[i + 1] }; };
const H = 3600e3;
// semanal volta toda segunda 00h, não importa quando pegou
Y.proxSegunda = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7)); return d.getTime(); };
Y.espera = { daily: () => S.daily + 20 * H - Date.now(), semanal: () => (S.semanal ? Y.proxSegunda(S.semanal) - Date.now() : 0), trab: () => S.trab + (Y.ev('chuva') ? 10 * 60e3 : H) - Date.now(), esmola: () => S.esmola + 10 * 60e3 - Date.now() };
Y.daily = () => { if (Y.espera.daily() > 0) return toast(`⏳ Daily volta em ${Y.tempo(Y.espera.daily())}`); const v = Y.bonus(rnd(200, 400) * Y.escala() * (S.perm.dobro || S.flag.dobro ? 2 : 1) * (1 + Y.tit('daily')), 'daily'); S.daily = Date.now(); delete S.flag.dobro; Y.mexe(v, { pessoal: true, j: 'daily' }); toast(`🎁 Daily: +${fmt(v)}`); Y.render(); };
Y.semanal = () => { if (Y.espera.semanal() > 0) return toast(`⏳ Semanal volta em ${Y.tempo(Y.espera.semanal())}`); const v = Y.bonus(rnd(2500, 4000) * Y.escala() * (S.perm.semanal || S.flag.semanalx ? 2 : 1) * (1 + Y.tit('daily')), 'daily'); S.semanal = Date.now(); delete S.flag.semanalx; Y.mexe(v, { pessoal: true, j: 'semanal' }); toast(`📅 Semanal: +${fmt(v)}`); Y.render(); };
Y.trabalhar = () => {
  if (Y.espera.trab() > 0) return toast(`😮‍💨 Descansa! Volta em ${Y.tempo(Y.espera.trab())}`);
  const a = Y.cargo(); S.trabN++; S.trab = Date.now(); if (S.trabN >= 500) Y.ganhaTit('workaholic');
  const ima = S.flag.ima ? 2 : 1; delete S.flag.ima;
  const v = Y.bonus(rnd(50, 120) * Y.escala() * a.c[2] * ima * (S.perm.ima ? 1.5 : 1) * (1 + Y.tit('trab')), 'trab'); Y.mexe(v, { pessoal: true, j: 'trab' });
  const b = Y.cargo(); toast(b.i > a.i ? `🎉 PROMOÇÃO! Agora você é ${b.c[1]}` : `💼 +${fmt(v)} pelo bico${ima > 1 ? ' (ímã 2×)' : ''}`); Y.render();
};
Y.esmola = () => { if (S.saldo >= 50) return toast('🥺 Esmola é só pra quem tem menos de 50'); if (Y.espera.esmola() > 0) return toast(`⏳ Volta em ${Y.tempo(Y.espera.esmola())}`); S.esmola = Date.now(); const v = rnd(30, 50) * (Y.ev('chuva') ? 3 : 1); Y.mexe(v, { pessoal: true, j: 'esmola' }); toast(`🥺 A Yuki ficou com dó: +${v}`); Y.render(); };

// ---------- cofre ----------
Y.jogo('cofre', { em: '🏦', nome: 'Cofre', tag: '', tela: () => !S.temCofre ? { html: `<div class="cool"><div class="huge">🏦</div><b>Você ainda não tem cofre</b><p class="sec">Compre na loja por ${fmt(Y.preco(5000))}. Dinheiro no cofre não pode ser roubado nem apostado.</p><button class="go press" id="cfbuy">🏦 Comprar cofre</button></div>`, boot: () => { $('#cfbuy').onclick = () => { Y.compraCofre(); if (S.temCofre) Y.abre('cofre'); }; } } : ({
  html: `<p class="sec" style="margin-top:8px">Dinheiro no cofre não pode ser roubado nem apostado.</p><div class="stat"><div><small>👛 Na carteira</small><b class="num" id="cf-s"></b></div><div><small>🏦 No cofre</small><b class="num" id="cf-c"></b></div></div><p class="lbl">Valor</p><div class="betin"><input id="cfv" class="num" inputmode="decimal" placeholder="Ex.: 5000, 10k, tudo"></div><div class="two"><button class="go press" id="cf-g">⬇️ Guardar</button><button class="go alt press" id="cf-t">⬆️ Tirar</button></div>`,
  boot: () => { const p = () => { $('#cf-s').textContent = '🪙 ' + fmt(S.saldo); $('#cf-c').textContent = '🪙 ' + fmt(S.cofre); }; p();
    const val = (max) => { const t = $('#cfv').value.trim().toLowerCase(); return t === 'tudo' ? max : Y.lerValor(t); };
    $('#cf-g').onclick = () => { const v = val(S.saldo); if (!(v > 0) || v > S.saldo) return toast('💸 Valor inválido'); S.saldo -= v; S.cofre += v; Y.reg({ k: 'cofre', v }); save(); Y.pinta(-v); p(); toast(`🏦 Guardou ${fmt(v)}`); };
    $('#cf-t').onclick = () => { const v = val(S.cofre); if (!(v > 0) || v > S.cofre) return toast('🏦 Valor inválido'); S.cofre -= v; S.saldo += v; Y.reg({ k: 'cofre', v: -v }); save(); Y.pinta(v); p(); toast(`👛 Tirou ${fmt(v)}`); }; } }) });

// ---------- itens ----------
const RAR = { comum: ['⚪ Comum', '#c9b1bf', 0.9], raro: ['🔵 Raro', '#6fb8ff', 0.55], epico: ['🟣 Épico', '#c58bff', 0.3], lendario: ['🟡 Lendário', '#ffc94d', 0.12] };
Y.RAR = RAR;
Y.ITENS = {
  bala: ['🍬', 'Bala da Yuki', 80, 'comum', 'A próxima rapidinha paga +50%'],
  pacote: ['🎫', 'Pacote de bilhetes', 220, 'raro', '+5 bilhetes na loteria do dia (não conta no limite)'],
  raspadinha: ['🎟️', 'Raspadinha', 100, 'comum', 'Raspe e ganhe de 0 a 1k'],
  energetico: ['⚡', 'Energético', 150, 'comum', 'Libera o trabalhar na hora'],
  colete: ['🦺', 'Colete', 350, 'comum', 'Se o próximo roubo der errado, não paga multa'],
  dobro: ['📅', 'Daily em dobro', 800, 'raro', 'O próximo daily paga 2×'],
  semanal: ['🗓️', 'Semanal em dobro', 7500, 'epico', 'O próximo semanal paga 2×'],
  dica: ['💡', 'Dica', 200, 'comum', 'Revela uma letra no Guess ou na Forca'],
  ima: ['🧲', 'Ímã de moedas', 250, 'raro', 'O próximo trabalhar paga 2×'],
  mira: ['🎯', 'Mira', 450, 'raro', 'O próximo quiz que acertar vale 2×'],
  dado: ['🎲', 'Dado viciado', 1200, 'raro', 'Palpite de par ou ímpar no próximo dado (75%)'],
  trevo: ['🍀', 'Trevo da sorte', 1500, 'raro', '+10% de sorte por 1 hora'],
  lupa: ['🔍', 'Lupa', 3000, 'raro', 'Tira 2 erradas no próximo quiz ou milhão'],
  seguro: ['🛡️', 'Seguro antirroubo', 3000, 'raro', 'Ninguém te rouba por 24 horas'],
  caixa: ['🎁', 'Caixa surpresa', 2500, 'epico', 'Um item aleatório (pode vir lendário!)'],
  carta: ['🃏', 'Carta na manga', 3500, 'epico', 'Troca sua última carta no blackjack'],
  luva: ['🧤', 'Luva de ladrão', 4000, 'epico', 'O próximo roubo tem 65% de chance'],
  amuleto: ['🧿', 'Amuleto', 6000, 'epico', '+10% em tudo que ganhar por 1 hora'],
  curativo: ['🩹', 'Curativo', 15000, 'lendario', 'Devolve metade das próximas 3 perdas (até 25k)'],
};
const EVOL = { trevo: '+5% de sorte pra sempre', ima: 'trabalhar paga 1,5× pra sempre', amuleto: '+5% em tudo pra sempre', dobro: 'daily em dobro pra sempre', semanal: 'semanal em dobro pra sempre', raspadinha: 'Raspadinha de Ouro: 1 grátis por dia com prêmio 2×', seguro: 'vira Escudo: 2 cargas contra roubo que voltam em 1h30', colete: 'multa de roubo pela metade pra sempre' };
Y.EVOL = EVOL;
Y.raspaOuro = () => { const dia = new Date().toLocaleDateString('pt-BR'); if (!S.perm.raspadinha) return; if (S.raspOuro === dia) return toast('🎟️ Já raspou hoje. Volta amanhã!'); S.raspOuro = dia; const r = Math.random(), v = 2 * (r < 0.3 ? rnd(20, 120) : r < 0.75 ? rnd(150, 400) : rnd(500, 1000)); Y.mexe(v, { pessoal: true, j: 'raspadinha' }); toast(`🎟️✨ Raspadinha de Ouro: +${fmt(v)}`); Y.render(); };
Y.tem = (k) => (S.inv[k] || 0) > 0;
Y.gasta = (k) => { S.inv[k]--; if (!S.inv[k]) delete S.inv[k]; save(); };
const USAR = {
  bala: () => { S.flag.bala = 1; return '🍬 A próxima rapidinha paga +50%'; },
  raspadinha: () => { const r = Math.random(), v = r < 0.35 ? 0 : r < 0.7 ? rnd(20, 120) : r < 0.92 ? rnd(150, 400) : rnd(500, 1000); if (v) Y.mexe(v, { pessoal: true, j: 'raspadinha' }); return v ? `🎟️ Raspou e ganhou ${fmt(v)}!` : '🎟️ Nada... tenta outra 🥲'; },
  energetico: () => { S.trab = 0; return '⚡ Energia total! O trabalhar já está liberado'; },
  dica: () => { S.flag.dica = 1; return '💡 No próximo Guess ou Forca, aperte "Usar dica"'; },
  ima: () => { S.flag.ima = 1; return '🧲 O próximo trabalhar paga 2×'; },
  mira: () => { S.flag.mira = 1; return '🎯 O próximo quiz que você acertar vale 2×'; },
  dado: () => { S.flag.dadoProx = rnd(1, 6); const certo = Math.random() < 0.75, par = S.flag.dadoProx % 2 === 0; return `🎲 Palpite: o próximo dado vai cair *${(par === certo) ? 'PAR' : 'ÍMPAR'}* (acerta 75%)`; },
  trevo: () => { S.ativos.trevo = Math.max(Date.now(), S.ativos.trevo || 0) + H; return '🍀 +10% de sorte por 1 hora'; },
  lupa: () => { S.flag.lupa = 1; return '🔍 No próximo quiz ou milhão, 2 erradas somem'; },
  seguro: () => { S.ativos.seguro = Date.now() + 24 * H; return '🛡️ Protegido de roubos por 24 horas'; },
  caixa: () => { const pool = Object.keys(Y.ITENS).filter((k) => k !== 'caixa'); const r = Math.random(); const rar = r < 0.5 ? 'comum' : r < 0.82 ? 'raro' : r < 0.96 ? 'epico' : 'lendario'; const k = pick(pool.filter((x) => Y.ITENS[x][3] === rar)); S.inv[k] = (S.inv[k] || 0) + 1; return `🎁 Saiu: ${Y.ITENS[k][0]} ${Y.ITENS[k][1]} (${RAR[rar][0]})!`; },
  carta: () => 'Use a carta durante um blackjack, no botão "🃏 Carta na manga"',
  luva: () => { S.flag.luva = 1; return '🧤 O próximo roubo tem 65% de chance'; },
  amuleto: () => { S.ativos.amuleto = Math.max(Date.now(), S.ativos.amuleto || 0) + H; return '🧿 +10% em tudo por 1 hora'; },
  pacote: () => { Y.addBil(5); return '🎟️ +5 bilhetes na loteria de hoje'; },
  colete: () => { S.flag.colete = 1; return '🦺 Se o próximo roubo der errado, você não paga multa'; },
  dobro: () => { S.flag.dobro = 1; return '📅 O próximo daily paga 2×'; },
  semanal: () => { S.flag.semanalx = 1; return '🗓️ O próximo semanal paga 2×'; },
  curativo: () => { S.inv.curativoUsos = (S.inv.curativoUsos || 0) + 3; return '🩹 As próximas 3 perdas devolvem metade'; },
};
Y.usar = (k) => { if (!Y.tem(k)) return; if (k === 'carta') return toast(USAR.carta()); Y.gasta(k); const t = USAR[k](); save(); toast(t.replace(/\*/g, '')); Y.render(); };
Y.vender = (k) => { if (!Y.tem(k)) return; const v = Math.round(Y.ITENS[k][2] * 0.5); Y.gasta(k); Y.mexe(v, { pessoal: true, j: 'venda' }); toast(`🏷️ Vendeu por ${fmt(v)}`); Y.render(); };
Y.evoluir = (k) => { if ((S.inv[k] || 0) < 5) return toast('♾️ Precisa de 5 iguais pra evoluir'); S.inv[k] -= 5; if (!S.inv[k]) delete S.inv[k]; S.perm[k] = 1; if (k === 'seguro') S.escudo = { cargas: 2, volta: 0 }; save(); toast(`♾️ Evoluiu! ${Y.ITENS[k][0]} ${EVOL[k]}`); Y.render(); };

// ---------- loja (estoque muda de hora em hora) ----------
const semente = (n) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
const ORDEM = ['comum', 'raro', 'epico', 'lendario', 'mitico'];
const QTD = { comum: [3, 6], raro: [2, 4], epico: [1, 2], lendario: [1, 1] };
const chaveLoja = () => { const h = Math.floor(Date.now() / H); return S.lojaRef && S.lojaRef.h === h ? `${h}:${S.lojaRef.s}` : `${h}`; };
Y.estoque = () => { const h = Math.floor(Date.now() / H); const seed = S.lojaRef && S.lojaRef.h === h ? S.lojaRef.s : h * 7919; const r = semente(seed);
  return Object.keys(Y.ITENS).filter((k) => r() < RAR[Y.ITENS[k][3]][2]).map((k) => { const [a, b] = QTD[Y.ITENS[k][3]]; return [k, a + Math.floor(r() * (b - a + 1))]; }).sort((x, y) => ORDEM.indexOf(Y.ITENS[x[0]][3]) - ORDEM.indexOf(Y.ITENS[y[0]][3]) || Y.ITENS[x[0]][2] - Y.ITENS[y[0]][2]); };
Y.resta = (k) => { const e = Y.estoque().find((x) => x[0] === k); if (!e) return 0; if (!S.compras || S.compras.c !== chaveLoja()) S.compras = { c: chaveLoja() }; return e[1] - (S.compras[k] || 0); };
Y.compraCofre = () => { if (S.temCofre) return; const p = Y.preco(5000); if (S.saldo < p) return toast(`💸 O cofre custa ${fmt(p)}`); S.temCofre = true; Y.mexe(-p, { pessoal: true }); toast('🏦 Cofre comprado! Agora dá pra guardar dinheiro'); Y.render(); };
Y.preco = (p) => Math.max(1, Math.round(p * Y.escala() * (1 - Y.tit('loja') - (Y.ev('blackfriday') ? 0.4 : 0))));
Y.comprar = (k) => { const p = Y.preco(Y.ITENS[k][2]); if (Y.resta(k) <= 0) return toast('📦 Esgotado! Volta na próxima troca'); if (S.saldo < p) return toast('💸 Saldo insuficiente'); S.compras[k] = (S.compras[k] || 0) + 1; S.inv[k] = (S.inv[k] || 0) + 1; Y.mexe(-p, { pessoal: true }); toast(`${Y.ITENS[k][0]} ${Y.ITENS[k][1]} foi pra mochila!`); Y.render(); };
Y.refresh = () => { const p = Y.preco(20000); if (S.saldo < p) return toast(`💸 O refresh custa ${fmt(p)}`); S.lojaRef = { h: Math.floor(Date.now() / H), s: rnd(1, 2e9) }; Y.mexe(-p, { pessoal: true }); toast('🔄 Estoque novo! A próxima troca continua no horário'); Y.render(); };
Y.compraTit = (k) => { const t = Y.TIT[k]; if (S.titulos.includes(k)) return; if (S.saldo < t[2]) return toast('💸 Saldo insuficiente'); S.titulos.push(k); Y.mexe(-t[2], { pessoal: true }); toast(`🏷️ Comprou ${t[0]} ${t[1]}! Equipe no Perfil`); Y.render(); };

Y.mochilaHTML = () => {
  const ks = Object.keys(S.inv).filter((k) => Y.ITENS[k] && S.inv[k] > 0);
  const perms = Object.keys(S.perm).map((k) => k === 'raspadinha' ? `<button class="chip press" onclick="Y.raspaOuro()">♾️ 🎟️ ${S.raspOuro === new Date().toLocaleDateString('pt-BR') ? 'Raspadinha de Ouro: amanhã tem mais' : 'Raspar a de Ouro (grátis hoje)'}</button>` : `<span>♾️ ${k === 'seguro' ? '🛡️ Escudo' : Y.ITENS[k]?.[0] || '📅'} ${EVOL[k] || ''}</span>`).join('');
  const atv = [Y.ativo('trevo') && `🍀 Trevo: ${Y.tempo(S.ativos.trevo - Date.now())}`, Y.ativo('amuleto') && `🧿 Amuleto: ${Y.tempo(S.ativos.amuleto - Date.now())}`, Y.ativo('seguro') && `🛡️ Seguro: ${Y.tempo(S.ativos.seguro - Date.now())}`, S.inv.curativoUsos > 0 && `🩹 Curativo: ${S.inv.curativoUsos} usos`, S.flag.mira && '🎯 Mira pronta', S.flag.lupa && '🔍 Lupa pronta', S.flag.luva && '🧤 Luva pronta', S.flag.bala && '🍬 Bala pronta', S.flag.ima && '🧲 Ímã pronto'].filter(Boolean).map((t) => `<span>${t}</span>`).join('');
  return (atv || perms ? `<div class="vits" style="margin-bottom:10px">${atv}${perms}</div>` : '') + (ks.length ? ks.map((k) => { const it = Y.ITENS[k]; return `<div class="row"><em>${it[0]}</em><div><b>${it[1]} ×${S.inv[k]}</b><small><i>${it[4]}</i></small></div><div style="display:flex;flex-direction:column;gap:6px"><button class="btn press" data-usar="${k}">Usar</button>${EVOL[k] ? `<button class="btn alt press" data-evol="${k}">♾️ ${S.inv[k]}/5</button>` : ''}<button class="btn alt press" data-vender="${k}">Vender ${fmt(it[2] / 2)}</button><button class="btn alt press" data-enviar="${k}">🎁 Enviar</button></div></div>`; }).join('') : '<p class="sec">Vazia. Passa na loja 🛍️</p>');
};
document.addEventListener('click', (e) => { const t = e.target.closest('[data-usar],[data-vender],[data-evol],[data-buy],[data-buyt],[data-enviar]'); if (!t) return; if (t.dataset.enviar) { Y.enviarIt = t.dataset.enviar; return Y.abre('enviar'); } if (t.dataset.usar) Y.usar(t.dataset.usar); if (t.dataset.vender) Y.vender(t.dataset.vender); if (t.dataset.evol) Y.evoluir(t.dataset.evol); if (t.dataset.buy) Y.comprar(t.dataset.buy); if (t.dataset.buyt) Y.compraTit(t.dataset.buyt); });

Y.view('loja', (el) => {
  const est = Y.estoque(), min = 60 - new Date().getMinutes();
  el.innerHTML = `<h2>🛍️ Lojinha da Yuki</h2><p class="sec">Estoque novo em <b class="num">${min} min</b>${Y.ev('blackfriday') ? ' · 🛒 <b>BLACK FRIDAY -40%</b>' : ''}</p>
  ${!S.temCofre ? `<div class="row"><em>🏦</em><div><b>Cofre</b><span class="rar" style="color:#ffd43b">♾️ Pra sempre</span><small>Guarda dinheiro: ninguém rouba e não dá pra apostar</small></div><button class="btn press num" id="buycofre">🪙 ${fmt(Y.preco(5000))}</button></div>` : ''}${est.map(([k]) => { const it = Y.ITENS[k], p = Y.preco(it[2]), q = Y.resta(k); return `<div class="row ${q <= 0 ? 'lock' : ''}"><em>${it[0]}</em><div><b>${it[1]}</b><span class="rar" style="color:${RAR[it[3]][1]}">${RAR[it[3]][0]}</span> <span class="pill ${q <= 0 ? '' : q === 1 ? 'red' : ''}">${q <= 0 ? 'Esgotado' : `📦 Restam ${q}`}</span><small>${it[4]}</small></div><button class="btn press num" data-buy="${k}" ${S.saldo < p || q <= 0 ? 'disabled' : ''}>🪙 ${fmt(p)}${p < it[2] ? `<br><s style="font-size:12px;opacity:.7">${fmt(it[2])}</s>` : ''}</button></div>`; }).join('')}
  <div class="row"><em>🔄</em><div><b>Refresh da loja</b><small>Troca o estoque agora. A próxima troca continua em ${min} min!</small></div><button class="btn press num" id="refresh">🪙 ${fmt(Y.preco(20000))}</button></div>
  <h2>🏷️ Títulos à venda</h2><p class="sec">Só o título que você usa dá bônus.</p>
  ${Object.entries(Y.TIT).filter(([, t]) => t[2]).map(([k, t]) => `<div class="row ${S.titulos.includes(k) ? 'lock' : ''}"><em>${t[0]}</em><div><b>${t[1]}</b><small>🎁 ${t[5]}</small></div><button class="btn press num" data-buyt="${k}" ${S.titulos.includes(k) || S.saldo < t[2] ? 'disabled' : ''}>${S.titulos.includes(k) ? '✅ Seu' : '🪙 ' + fmt(t[2])}</button></div>`).join('')}
  ${Y.luxoHTML ? Y.luxoHTML() : ''}
  <h2>🎒 Mochila</h2>${Y.mochilaHTML()}`;
  $('#refresh', el).onclick = Y.refresh; const bc = $('#buycofre', el); if (bc) bc.onclick = Y.compraCofre;
});

Y.jogo('enviar', { em: '🎁', nome: 'Enviar item', tag: '', tela: () => { const k = Y.enviarIt, it = Y.ITENS[k], bots = Object.keys(S.bots);
  return { html: `<div class="row" style="margin-top:10px"><em>${it[0]}</em><div><b>${it[1]}</b><small>Você tem ${S.inv[k] || 0}</small></div></div><p class="lbl">Pra quem?</p><div class="pick">${bots.map((n) => `<button class="press" data-q="${n}">${Y.pfp(n, 44)}${n}</button>`).join('')}</div><p class="lbl">Quantos?</p><div class="betin"><input id="enq" class="num" inputmode="numeric" value="1"></div><button class="go press" id="engo">🎁 Enviar</button>`,
    boot: () => { let q = bots[0]; const pa = () => $$('[data-q]', Y.sheetEl).forEach((b) => b.classList.toggle('on', b.dataset.q === q)); pa(); $$('[data-q]', Y.sheetEl).forEach((b) => (b.onclick = () => { q = b.dataset.q; pa(); }));
      $('#engo').onclick = () => { const n = parseInt($('#enq').value); if (!(n > 0) || n > (S.inv[k] || 0)) return toast('Quantidade inválida'); S.inv[k] -= n; if (!S.inv[k]) delete S.inv[k]; save(); Y.fecha(); toast(`🎁 Enviou ${n}× ${it[0]} ${it[1]} pra ${q}`); }; } }; } });
}
