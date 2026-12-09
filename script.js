/* =========================================================
   CONFIGURAÇÕES — EDITE AQUI
   ========================================================= */
const CONFIG = {
  // Links de checkout de cada plano (Hotmart, Kiwify, Mercado Pago, etc.)
  checkout: {
    '1-crianca': 'https://pay.cakto.com.br/3475zav_1434278',
    'irmaos': 'https://pay.cakto.com.br/r328rjo_1434345',
    'familia': 'https://pay.cakto.com.br/kp9a5kk_1434369',
  },
  // Número do WhatsApp com DDI + DDD (somente números). Ex.: 5511999999999
  whatsapp: '5511999999999',
  mensagemWhatsapp: 'Olá! Quero saber mais sobre o vídeo personalizado do Papai Noel 🎅',
  // Vídeo de exemplo: caminho de um .mp4 (ex.: 'video/exemplo.mp4')
  // ou link de embed do YouTube (ex.: 'https://www.youtube.com/embed/ID_DO_VIDEO')
  VIDEO_EXEMPLO: 'video/exemplo-papai-noel.mp4',
  // (Opcional) Endereço de um formulário para receber as respostas do quiz por e-mail.
  // Crie grátis em https://formspree.io e cole aqui. Ex.: 'https://formspree.io/f/abcdwxyz'
  formEndpoint: '',
};

/* =========================================================
   QUIZ DE PERSONALIZAÇÃO (abre ao clicar em "Quero este")
   ========================================================= */
const PLANOS = {
  '1-crianca': { nome: '1 Criança', preco: '9,90', min: 1, max: 1, padrao: 1, rotulo: 'Criança' },
  'irmaos':    { nome: '2 Crianças', preco: '15,90', min: 2, max: 2, padrao: 2, rotulo: 'Criança' },
  'familia':   { nome: 'Família Toda', preco: '29,90', min: 1, max: 5, padrao: 3, rotulo: 'Pessoa' },
};
const SUGESTOES_SONHO = ['Ser astronauta', 'Ser jogador de futebol', 'Ser bailarina', 'Ser médico(a)', 'Ser professor(a)', 'Conhecer o Polo Norte'];
const SUGESTOES_ESPECIAL = ['Aprendeu a ler', 'Foi muito bem na escola', 'Ajudou em casa', 'Foi muito obediente', 'Cuidou do irmãozinho', 'Perdeu o primeiro dentinho'];
const TOTAL_PERGUNTAS = 3;

const quiz = { plano: null, qtd: 1, pessoas: [], responsavel: '', email: '', passo: 0 };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nomeDe = (i) => quiz.pessoas[i].nome.trim() || `${PLANOS[quiz.plano].rotulo.toLowerCase()} ${i + 1}`;

document.querySelectorAll('.js-checkout').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    abrirQuiz(btn.dataset.plano);
  });
});

function abrirQuiz(plano) {
  const p = PLANOS[plano];
  quiz.plano = plano;
  quiz.passo = 0;
  quiz.qtd = p.padrao;
  quiz.pessoas = Array.from({ length: p.max }, () => ({ nome: '', idade: '', sonho: '', especial: '' }));
  $('quiz-plano').textContent = `🎅 ${p.nome} — R$ ${p.preco}`;
  $('quiz').classList.add('aberto');
  document.body.style.overflow = 'hidden';
  if (typeof fbq === 'function') {
    fbq('track', 'ViewContent', { content_name: p.nome, value: Number(p.preco.replace(',', '.')), currency: 'BRL' });
  }
  renderQuiz();
}

function fecharQuiz() {
  $('quiz').classList.remove('aberto');
  document.body.style.overflow = '';
}
$('quiz').addEventListener('click', (e) => { if (e.target.id === 'quiz') fecharQuiz(); });
document.addEventListener('keydown', (e) => e.key === 'Escape' && fecharQuiz());

function renderQuiz() {
  const p = PLANOS[quiz.plano];
  const rot = p.rotulo.toLowerCase();
  const corpo = $('quiz-corpo');
  const passo = quiz.passo;
  $('quiz-erro').textContent = '';
  $('quiz-titulo').style.display = '';
  $('quiz-acoes').style.display = '';
  $('quiz-voltar').style.display = passo === 0 ? 'none' : '';
  $('quiz-avancar').textContent = passo === TOTAL_PERGUNTAS ? `🎁 Finalizar pedido — R$ ${p.preco}` : 'Próxima →';
  $('quiz-barra').style.width = `${(passo / TOTAL_PERGUNTAS) * 100}%`;
  $('quiz-etapa').textContent = passo < TOTAL_PERGUNTAS ? `Pergunta ${passo + 1} de ${TOTAL_PERGUNTAS}` : 'Último passo!';

  let html = '';

  if (passo === 0) {
    $('quiz-titulo').textContent = quiz.qtd > 1 || p.max > 1 ? `Qual o nome e a idade de cada ${rot}? 🎄` : 'Qual o nome e a idade da criança? 🎄';
    $('quiz-sub').textContent = 'O Papai Noel vai chamar pelo nome e falar a idade no vídeo.';
    if (p.max > p.min) {
      html += `<div class="q-card"><span class="q-card__titulo">Quantas pessoas vão aparecer no vídeo?</span><div class="q-qtd">`;
      for (let n = p.min; n <= p.max; n++) html += `<button type="button" class="${n === quiz.qtd ? 'ativo' : ''}" data-qtd="${n}">${n}</button>`;
      html += `</div></div>`;
    }
    for (let i = 0; i < quiz.qtd; i++) {
      const pe = quiz.pessoas[i];
      html += `<div class="q-card">
        ${quiz.qtd > 1 ? `<span class="q-card__titulo">🎅 ${p.rotulo} ${i + 1}</span>` : ''}
        <div class="q-linha">
          <label class="q-campo">Nome<input type="text" data-i="${i}" data-campo="nome" value="${esc(pe.nome)}" placeholder="Ex.: Miguel" maxlength="40" /></label>
          <label class="q-campo">Idade<input type="number" data-i="${i}" data-campo="idade" value="${esc(pe.idade)}" placeholder="Ex.: 6" min="0" max="120" inputmode="numeric" /></label>
        </div>
      </div>`;
    }
  }

  if (passo === 1 || passo === 2) {
    const campo = passo === 1 ? 'sonho' : 'especial';
    const sugestoes = passo === 1 ? SUGESTOES_SONHO : SUGESTOES_ESPECIAL;
    $('quiz-titulo').textContent = passo === 1
      ? (quiz.qtd > 1 ? `Qual é o sonho de cada ${rot}? ✨` : `Qual é o maior sonho de ${nomeDe(0)}? ✨`)
      : (quiz.qtd > 1 ? 'O que cada um fez de especial este ano? 🌟' : `O que ${nomeDe(0)} fez de especial este ano? 🌟`);
    $('quiz-sub').textContent = passo === 1
      ? 'Por exemplo, o que quer ser quando crescer. Toque numa sugestão ou escreva.'
      : 'O Papai Noel vai elogiar essa conquista e dizer que está na Lista dos Bem-Comportados!';
    for (let i = 0; i < quiz.qtd; i++) {
      const valor = quiz.pessoas[i][campo];
      html += `<div class="q-card">
        <span class="q-card__titulo">🎄 ${esc(nomeDe(i))}</span>
        <label class="q-campo"><textarea rows="2" data-i="${i}" data-campo="${campo}" maxlength="150" placeholder="${passo === 1 ? 'Ex.: ser veterinária' : 'Ex.: aprendeu a andar de bicicleta'}">${esc(valor)}</textarea></label>
        <div class="q-chips">${sugestoes.map((s) => `<button type="button" class="q-chip ${valor === s ? 'ativo' : ''}" data-i="${i}" data-campo="${campo}" data-valor="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      </div>`;
    }
  }

  if (passo === TOTAL_PERGUNTAS) {
    $('quiz-titulo').textContent = 'Para onde enviamos o vídeo? 📧';
    $('quiz-sub').textContent = 'Você recebe o vídeo no seu e-mail em até 10 minutos.';
    html += `<div class="q-card">
      <label class="q-campo">Seu nome<input type="text" data-campo="responsavel" value="${esc(quiz.responsavel)}" placeholder="Ex.: Juliana" maxlength="60" /></label>
      <label class="q-campo" style="margin-top:10px">Seu e-mail<input type="email" data-campo="email" value="${esc(quiz.email)}" placeholder="seuemail@exemplo.com" maxlength="80" inputmode="email" /></label>
    </div>
    <div class="q-resumo"><h4>📜 Resumo do pedido</h4><ul>`;
    for (let i = 0; i < quiz.qtd; i++) {
      const pe = quiz.pessoas[i];
      html += `<li><strong>${esc(pe.nome)}, ${esc(pe.idade)} anos</strong><br/>✨ Sonho: ${esc(pe.sonho)}<br/>🌟 Especial: ${esc(pe.especial)}</li>`;
    }
    html += `</ul><div class="q-total"><span>${esc(p.nome)}</span><span>R$ ${p.preco}</span></div></div>`;
  }

  corpo.innerHTML = html;
  const primeiro = corpo.querySelector('input, textarea');
  if (primeiro && innerWidth > 700) primeiro.focus();
}

/* Guarda o que a pessoa digita */
$('quiz-corpo').addEventListener('input', (e) => {
  const el = e.target;
  const campo = el.dataset.campo;
  if (!campo) return;
  el.classList.remove('invalido');
  if (el.dataset.i !== undefined) {
    quiz.pessoas[el.dataset.i][campo] = el.value;
    const chips = el.closest('.q-card').querySelectorAll('.q-chip');
    chips.forEach((c) => c.classList.toggle('ativo', c.dataset.valor === el.value));
  } else {
    quiz[campo] = el.value;
  }
});

/* Cliques nas sugestões e na quantidade */
$('quiz-corpo').addEventListener('click', (e) => {
  const chip = e.target.closest('.q-chip');
  if (chip) {
    const card = chip.closest('.q-card');
    const area = card.querySelector('textarea');
    area.value = chip.dataset.valor;
    area.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  const qtd = e.target.closest('[data-qtd]');
  if (qtd) {
    quiz.qtd = Number(qtd.dataset.qtd);
    renderQuiz();
  }
});

/* Enter avança */
$('quiz-corpo').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); avancarQuiz(); }
});

function validarPasso() {
  const campos = [...$('quiz-corpo').querySelectorAll('input, textarea')];
  let ok = true;
  campos.forEach((el) => {
    let valido = el.value.trim() !== '';
    if (el.dataset.campo === 'idade') valido = valido && Number(el.value) >= 0 && Number(el.value) <= 120;
    if (el.dataset.campo === 'email') valido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
    el.classList.toggle('invalido', !valido);
    if (!valido) ok = false;
  });
  if (!ok) {
    $('quiz-erro').textContent = quiz.passo === TOTAL_PERGUNTAS
      ? '⚠️ Preencha seu nome e um e-mail válido.'
      : '⚠️ Preencha todos os campos para o Papai Noel caprichar no vídeo!';
    const primeiroInvalido = $('quiz-corpo').querySelector('.invalido');
    if (primeiroInvalido) primeiroInvalido.focus();
  }
  return ok;
}

function avancarQuiz() {
  if (!validarPasso()) return;
  if (quiz.passo < TOTAL_PERGUNTAS) {
    quiz.passo++;
    renderQuiz();
    $('quiz').querySelector('.quiz__box').scrollTop = 0;
  } else {
    finalizarPedido();
  }
}

function voltarQuiz() {
  if (quiz.passo > 0) { quiz.passo--; renderQuiz(); }
}

function textoPedido() {
  const p = PLANOS[quiz.plano];
  let t = `🎅 *NOVO PEDIDO — Vídeo do Papai Noel*\n\n📦 Pacote: ${p.nome} (R$ ${p.preco})\n👤 Responsável: ${quiz.responsavel}\n📧 E-mail: ${quiz.email}\n`;
  for (let i = 0; i < quiz.qtd; i++) {
    const pe = quiz.pessoas[i];
    t += `\n*${p.rotulo} ${i + 1}:* ${pe.nome}, ${pe.idade} anos\n✨ Sonho: ${pe.sonho}\n🌟 Fez de especial: ${pe.especial}\n`;
  }
  return t;
}

async function finalizarPedido() {
  const p = PLANOS[quiz.plano];
  const pedido = {
    pacote: p.nome, preco: p.preco, responsavel: quiz.responsavel, email: quiz.email,
    pessoas: quiz.pessoas.slice(0, quiz.qtd),
  };
  localStorage.setItem('ultimoPedidoPapaiNoel', JSON.stringify(pedido));

  // Envia os dados para um formulário (ex.: Formspree), se configurado
  if (CONFIG.formEndpoint) {
    try {
      await fetch(CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...pedido, resumo: textoPedido() }),
      });
    } catch (err) { console.warn('Falha ao enviar o formulário', err); }
  }

  const link = CONFIG.checkout[quiz.plano];
  const temCheckout = link && link !== '#';
  const destino = temCheckout ? link : linkWhats(textoPedido());

  $('quiz-barra').style.width = '100%';
  $('quiz-etapa').textContent = 'Concluído!';
  $('quiz-titulo').textContent = '';
  $('quiz-titulo').style.display = 'none';
  $('quiz-sub').textContent = '';
  $('quiz-erro').textContent = '';
  $('quiz-acoes').style.display = 'none';
  $('quiz-corpo').innerHTML = `<div class="q-sucesso">
    <div class="q-sucesso__icone">🎅🎁</div>
    <h3 class="quiz__titulo">Oba! O Papai Noel já recebeu as informações!</h3>
    <p class="quiz__sub">${temCheckout ? 'Agora é só concluir o pagamento' : 'Agora é só enviar o pedido e concluir o pagamento'} para receber o vídeo no e-mail <strong>${esc(quiz.email)}</strong> em até 10 minutos.</p>
    <a href="${esc(destino)}" target="_blank" rel="noopener" class="btn btn--grande btn--pulse">${temCheckout ? '💳 Ir para o pagamento' : '📲 Enviar pedido e pagar'} — R$ ${p.preco}</a>
  </div>`;
  if (typeof fbq === 'function') {
    fbq('track', 'InitiateCheckout', { content_name: p.nome, value: Number(p.preco.replace(',', '.')), currency: 'BRL' });
  }
  window.open(destino, '_blank');
}

/* ---------- WhatsApp ---------- */
function linkWhats(msg) {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
}
document.querySelectorAll('.js-whats').forEach((a) => (a.href = linkWhats(CONFIG.mensagemWhatsapp)));

/* ---------- Contagem de dias até o Natal ---------- */
(function contagem() {
  const hoje = new Date();
  let natal = new Date(hoje.getFullYear(), 11, 25);
  if (hoje > natal) natal = new Date(hoje.getFullYear() + 1, 11, 25);
  const dias = Math.ceil((natal - hoje) / 86400000);
  document.getElementById('dias-natal').textContent = dias;
  document.getElementById('ano').textContent = hoje.getFullYear();
})();

/* ---------- Modal do vídeo de exemplo ---------- */
function abrirExemplo() {
  const box = document.getElementById('modal-video');
  const v = CONFIG.VIDEO_EXEMPLO;
  if (v) {
    box.innerHTML = v.includes('youtube')
      ? `<iframe src="${v}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`
      : `<video src="${v}" controls autoplay playsinline></video>`;
  }
  document.getElementById('modal').classList.add('aberto');
}
function fecharExemplo(e, forcar) {
  if (forcar || e.target.id === 'modal') {
    document.getElementById('modal').classList.remove('aberto');
    const box = document.getElementById('modal-video');
    if (CONFIG.VIDEO_EXEMPLO) box.innerHTML = '';
  }
}
document.addEventListener('keydown', (e) => e.key === 'Escape' && fecharExemplo(e, true));

/* ---------- Animação ao rolar ---------- */
const alvos = document.querySelectorAll('.passo, .depoimento, .plano, .mini-card, .garantia, .faq');
alvos.forEach((el) => el.classList.add('revelar'));
const obs = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visivel'); obs.unobserve(en.target); }
  });
}, { threshold: 0.15 });
alvos.forEach((el) => obs.observe(el));

/* ---------- Neve caindo ---------- */
(function neve() {
  const canvas = document.getElementById('neve');
  const ctx = canvas.getContext('2d');
  let flocos = [];
  function ajustar() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const qtd = Math.min(120, Math.floor(innerWidth / 12));
    flocos = Array.from({ length: qtd }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3 + 1,
      v: Math.random() * 1 + 0.4,
      d: Math.random() * Math.PI * 2,
    }));
  }
  function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.shadowColor = 'rgba(0,0,0,0.15)';
    ctx.shadowBlur = 3;
    flocos.forEach((f) => {
      f.d += 0.01;
      f.y += f.v;
      f.x += Math.sin(f.d) * 0.5;
      if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(desenhar);
  }
  addEventListener('resize', ajustar);
  ajustar();
  desenhar();
})();
