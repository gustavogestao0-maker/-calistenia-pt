// ============================================================
// MOTOR DO FUNIL — chat sequencial estilo Typebot
// Não precisa mexer aqui pra trocar textos/preço, isso fica no config.js
// ============================================================

const chatEl = document.getElementById("chat");
const composerEl = document.getElementById("composer");

const state = {
  nome: "",
  objetivo: "",   // vem da pergunta 1 (maior desafio)
  pesoAtual: null,
  pesoMeta: null,
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function scrollToEnd() {
  chatEl.scrollTop = chatEl.scrollHeight;
}

async function showTyping(ms) {
  const row = document.createElement("div");
  row.className = "row host";
  row.innerHTML = `
    <img class="avatar" src="${CONFIG.avatar}" alt="" />
    <div class="typing"><span></span><span></span><span></span></div>
  `;
  chatEl.appendChild(row);
  scrollToEnd();
  await sleep(ms);
  row.remove();
}

// calcula o delay de "digitação" com base no tamanho do texto,
// em vez de chutar um número fixo em cada mensagem
function calcularDelay(texto) {
  const palavras = texto.replace(/<[^>]*>/g, "").trim().split(/\s+/).filter(Boolean).length;
  const base = 500;        // tempo mínimo de "reação" antes de começar a digitar
  const porPalavra = 60;   // ~60ms por palavra, ritmo de leitura rápida
  const calculado = base + palavras * porPalavra;
  return Math.min(Math.max(calculado, 700), 2600); // nunca menos de 0.7s, nunca mais de 2.6s
}

// host = mensagem do bot (bolha cinza, esquerda, com avatar)
async function hostBubble(html, { delay = null, showAvatar = true } = {}) {
  const tempoDigitando = delay !== null ? delay : calcularDelay(html);
  await showTyping(Math.min(tempoDigitando, 1400));
  const row = document.createElement("div");
  row.className = "row host";
  row.innerHTML = `
    ${showAvatar ? `<img class="avatar" src="${CONFIG.avatar}" alt="" />` : `<div class="avatar spacer"></div>`}
    <div class="bubble host">${html}</div>
  `;
  chatEl.appendChild(row);
  scrollToEnd();
  await sleep(150);
}

// guest = resposta selecionada pelo usuário (bolha laranja, direita)
function guestBubble(text) {
  const row = document.createElement("div");
  row.className = "row guest";
  row.innerHTML = `<div class="bubble guest">${text}</div>`;
  chatEl.appendChild(row);
  scrollToEnd();
}

function clearComposer() {
  composerEl.innerHTML = "";
}

// pergunta de múltipla escolha — some tudo e mostra só a bolha laranja da escolha
function askChoice(options) {
  return new Promise((resolve) => {
    clearComposer();
    const wrap = document.createElement("div");
    wrap.className = "choices";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = opt;
      btn.onclick = () => {
        clearComposer();
        guestBubble(opt);
        resolve(opt);
      };
      wrap.appendChild(btn);
    });
    composerEl.appendChild(wrap);
    scrollToEnd();
  });
}

// input de texto livre (nome)
function askText(placeholder) {
  return new Promise((resolve) => {
    clearComposer();
    const wrap = document.createElement("div");
    wrap.className = "input-row";
    wrap.innerHTML = `
      <input type="text" placeholder="${placeholder}" />
      <button>Enviar</button>
    `;
    const input = wrap.querySelector("input");
    const btn = wrap.querySelector("button");
    const submit = () => {
      const val = input.value.trim();
      if (!val) return;
      clearComposer();
      guestBubble(val);
      resolve(val);
    };
    btn.onclick = submit;
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    composerEl.appendChild(wrap);
    input.focus();
    scrollToEnd();
  });
}

// input numérico (peso)
function askNumber(placeholder) {
  return new Promise((resolve) => {
    clearComposer();
    const wrap = document.createElement("div");
    wrap.className = "input-row";
    wrap.innerHTML = `
      <input type="number" inputmode="numeric" placeholder="${placeholder}" />
      <button>Enviar</button>
    `;
    const input = wrap.querySelector("input");
    const btn = wrap.querySelector("button");
    const submit = () => {
      const val = input.value.trim();
      if (!val) return;
      clearComposer();
      guestBubble(val + " kg");
      resolve(val);
    };
    btn.onclick = submit;
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    composerEl.appendChild(wrap);
    input.focus();
    scrollToEnd();
  });
}

function ctaFinal(text, href) {
  return new Promise(() => {
    clearComposer();
    const a = document.createElement("a");
    a.className = "cta-final";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = text;
    composerEl.appendChild(a);
    scrollToEnd();
  });
}

function formatDatePlus(weeks) {
  const d = new Date();
  d.setDate(d.getDate() + weeks * 7);
  const meses = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  return `${d.getDate()} de ${meses[d.getMonth()]}`;
}

function weightChartSVG() {
  // curva decrescente simples, indo de "Agora" até a meta em 4 semanas
  return `
    <div class="chart-card">
      <div class="chart-label">O teu peso</div>
      <svg viewBox="0 0 300 120" width="100%" height="120" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ef4444"/>
            <stop offset="50%" stop-color="#f5c518"/>
            <stop offset="100%" stop-color="#1fae5f"/>
          </linearGradient>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f5c51833"/>
            <stop offset="100%" stop-color="#1fae5f11"/>
          </linearGradient>
        </defs>
        <path d="M10,15 C 90,20 120,95 160,100 S 260,100 290,95 L290,115 L10,115 Z" fill="url(#areaGrad)"/>
        <path d="M10,15 C 90,20 120,95 160,100 S 260,100 290,95" fill="none" stroke="url(#lineGrad)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="10" cy="15" r="4" fill="#ef4444"/>
        <circle cx="290" cy="95" r="4" fill="#1fae5f"/>
      </svg>
      <div class="chart-axis">
        <span>Semana 1</span><span>Semana 2</span><span>Semana 3</span><span>Semana 4</span>
      </div>
    </div>
  `;
}

// ============================================================
// FLUXO DO FUNIL (copy já adaptada para pt-PT)
// ============================================================
async function runFunnel() {

  // Etapa 1 — abertura + maior desafio
  await hostBubble("🔥 <b>Queres transformar o teu corpo sem precisar de ginásio?</b> 🔥", {});
  await hostBubble("Se queres perder peso, ganhar músculo e melhorar a tua saúde <b>com treinos de calistenia em casa</b>, tenho algo especial para ti.", { showAvatar: false });
  await hostBubble("Em apenas <b>15 minutos por dia</b>, podes ter resultados visíveis em 28 dias.", { showAvatar: false });
  await hostBubble("👉 Antes de te mostrar como, conta-me: <b>qual é o teu maior desafio hoje?</b>", {});
  state.objetivo = await askChoice(["Perder peso", "Ganhar massa muscular", "Melhorar a minha saúde e disposição", "Todos"]);

  // Etapa 2 — idade
  await hostBubble("Perfeito! Diz-me, qual é a tua idade?", {});
  await askChoice(["18 - 29 anos", "30 - 39 anos", "40 - 49 anos", "+ de 50 anos"]);

  // Etapa 3 — experiência prévia
  await hostBubble("Boa, e já experimentaste treinos de calistenia antes?", {});
  await askChoice(["Sim", "Não"]);

  // Etapa 4 — objetivo principal
  await hostBubble("Boa, e qual é o teu principal objetivo hoje?", {});
  await askChoice(["Perder peso", "Ganhar massa muscular", "Reduzir dores nas costas e articulações", "Desenvolver flexibilidade"]);

  // Etapa 5 — autoavaliação física
  await hostBubble("Boa, como descreverias o teu físico hoje?", {});
  await askChoice(["Acima do peso", "Um pouco acima do peso", "Médio", "Magro"]);

  // Etapa 6 — corpo dos sonhos
  await hostBubble('E qual seria o teu "corpo dos sonhos"?', {});
  await askChoice(["Apenas alguns tamanhos menores", "Forte com muitos músculos", "Magro com músculos fortes", "Magro"]);

  // Etapa 7 — captura de nome
  await hostBubble("Perfeito, vamos montar um plano exclusivo para ti, meu amigo!", {});
  await hostBubble("Mas antes diz-me <b>qual é o teu nome?</b> (Escreve abaixo e clica em enviar)", {});
  state.nome = await askText("Escreve o teu nome");

  // Etapa 8 — metabolismo
  await hostBubble(`Como é que o teu metabolismo funciona?`, {});
  await askChoice(["Ganho peso rapidamente, mas perco-o lentamente", "Tenho dificuldade em ganhar peso ou músculo", "Ganho ou perco peso facilmente"]);

  // Etapa 9 — histórico físico (já personalizado com nome)
  await hostBubble(`${state.nome}, há quanto tempo estiveste no melhor físico da tua vida?`, {});
  await askChoice(["Há menos de um ano", "1 a 2 anos atrás", "Há mais de 3 anos", "Não sei dizer"]);

  // Etapa 10 — reforço de retenção + região do corpo
  await hostBubble(`${state.nome}, já estou quase a terminar, só preciso que respondas a mais umas perguntinhas, por favor`, { showAvatar: false });
  await hostBubble("Qual zona do corpo gostarias de trabalhar primeiro?", {});
  await askChoice(["Abdómen", "Braço", "Pernas", "Peitoral"]);

  // Etapa 11 — frequência de exercício
  await hostBubble("Costumas fazer bastante exercício físico?", {});
  await askChoice(["Quase todos os dias", "Algumas vezes na semana", "Algumas vezes por mês", "Pouco"]);

  // Etapa 12 — rotina diária
  await hostBubble(`Entendi, ${state.nome}, diz-me, como descreverias o teu dia a dia?`, {});
  await askChoice(["Passo a maior parte do dia sentado", "Faço pausas ativas", "Estou de pé o dia todo"]);

  // Etapa 13 — sono
  await hostBubble("Quantas horas costumas dormir por noite?", {});
  await askChoice(["Menos de 5 horas", "5-6 horas", "7-8 horas", "Mais de 8 horas"]);

  // Etapa 14 — motivação principal
  await hostBubble("<b>Qual é o teu principal motivo para entrares em forma?</b>", {});
  await askChoice(["💪 Sentir-me mais confiante no meu corpo", "🍈 Sentir-me mais saudável e com mais energia", "❤️ Melhorar o meu relacionamento", "🏆 Outros"]);

  // Etapa 15 — peso atual
  await hostBubble(`Perfeito, ${state.nome}, diz-me qual é o teu peso atual em kg?`, {});
  state.pesoAtual = parseFloat(await askNumber("Ex: 80"));

  // Etapa 16 — peso desejado
  await hostBubble("Entendi! E qual é o peso que gostarias de alcançar, em kg?", {});
  state.pesoMeta = parseFloat(await askNumber("Ex: 80"));

  // Etapa 17 — prova social
  await hostBubble(`${state.nome}, estou a terminar de montar o teu plano de treino de calistenia, entretanto...`, {});
  await hostBubble("Deixa-me mostrar-te o resultado de alguns alunos que fizeram o treino de Calistenia...", { showAvatar: false });
  for (const dep of CONFIG.depoimentos) {
    await hostBubble(`${dep.texto}<img class="inline-photo" src="${dep.imagem}" alt="depoimento" />`, { showAvatar: false });
  }
  await hostBubble(`${state.nome}, gostarias de ter resultados incríveis como eles tiveram?`, {});
  await askChoice(["💪 EU QUERO!"]);

  // Etapa 18 — autoridade + checklist + CTA de aceite
  await hostBubble("Sabes o que todos eles têm em comum?", { showAvatar: false });
  await hostBubble("Seguiram o <b>Plano de Treinos</b> que criei personalizado para cada um deles e mais de <b>2370 homens</b> nos últimos dois anos.", { showAvatar: false });
  await hostBubble("Mas agora, deixa-me explicar-te como funciona...", { showAvatar: false });
  await hostBubble("Vais receber <b>treinos personalizados em vídeo-aulas</b> exclusivamente para ti, todos os dias! Exercícios que podes fazer em casa, sem qualquer equipamento", { showAvatar: false });
  await hostBubble(`
    <ul>
      <li>Perda de peso</li>
      <li>Ganho de massa magra</li>
      <li>Alívio de dores nas costas</li>
      <li>Melhoria da postura</li>
      <li>Aumento de testosterona</li>
      <li>Aumento da libido</li>
      <li>Melhoria da flexibilidade</li>
      <li>Pode ser feito em casa</li>
      <li>Sem aparelhos, não precisas de comprar NADA.</li>
    </ul>
  `, { showAvatar: false });
  await hostBubble(`${state.nome}, estás preparado para esta transformação na tua vida?`, {});
  await askChoice(["SIM, ACEITO O DESAFIO!"]);

  // Etapa 19 — plano pronto + gráfico
  const dataMeta = formatDatePlus(CONFIG.duracaoMeta);
  await hostBubble(`<b>${state.nome}, o teu Plano de treino de calistenia para ${state.objetivo.toLowerCase()} está pronto!</b>`, {});
  await hostBubble("De acordo com as informações que me deste", { showAvatar: false });
  await hostBubble(`A previsão é que estarás com <b>${state.pesoMeta || "--"} kg até ${dataMeta}</b>`, { showAvatar: false });
  await hostBubble(weightChartSVG(), { delay: 2200, showAvatar: false }); // gráfico tem pouco texto, mas é denso visualmente — delay manual
  await hostBubble("Estás preparado para esta transformação?", {});
  await askChoice(["SIM, ESTOU PREPARADO!"]);

  // Etapa 20 — quebra de objeção de preço + oferta + garantia + bónus + CTA final
  await hostBubble(`${state.nome}, não gosto de ver que uma mensalidade de calistenia em ginásios em Portugal pode chegar a <b>${CONFIG.precoGinasioMin}-${CONFIG.precoGinasioMax}€ por mês</b>! Fora nutricionistas e personal trainers! Acho um absurdo isso...`, {});
  await hostBubble("Por isso quero oferecer-te isto sem qualquer custo. Sim, é isso mesmo, <b>o acompanhamento é totalmente gratuito.</b>", { showAvatar: false });
  await hostBubble(`Mas, para manter tudo a funcionar e garantir que tens a melhor experiência, cobramos uma pequena <b>taxa de inscrição ÚNICA de APENAS ${CONFIG.precoOferta}</b>. É o valor que a plataforma me cobra para alojar as aulas dos treinos.`, { showAvatar: false });
  await hostBubble("Esta pequena contribuição ajuda-me a manter tudo isto vivo, a continuar a apoiar e a transformar a vida de tantos homens. E é também uma forma de selarmos o nosso compromisso juntos. <b>Pagas só 1 vez e tens acesso para sempre com todas as atualizações e novos treinos!</b>", { showAvatar: false });
  await hostBubble(`${state.nome}, além disso, se em até <b>${CONFIG.garantiaDias} dias</b> sentires que não estás a ver a mudança que esperavas, prometo que <b>devolvo cada cêntimo</b>.`, { showAvatar: false });
  await hostBubble("Quando finalizares o pagamento, vou libertar 3 bónus extra para ti por estares comigo até agora...", {});

  clearComposer();
  await ctaFinal(`✅ QUERO COMEÇAR A MINHA TRANSFORMAÇÃO! — ${CONFIG.precoOferta}`, CONFIG.linkCheckout);
}

runFunnel();
