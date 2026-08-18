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
  const base = 800;        // tempo mínimo de "reação" aumentado para parecer mais humano
  const porPalavra = 120;  // Aumentado de 60ms para 120ms por palavra (ritmo mais natural)
  const calculado = base + palavras * porPalavra;
  return Math.min(Math.max(calculado, 1200), 4500); // Mínimo 1.2s, Máximo 4.5s para textos longos
}

// host = mensagem do bot (bolha cinza, esquerda, com avatar)
async function hostBubble(html, { delay = null, showAvatar = true } = {}) {
  const tempoDigitando = delay !== null ? delay : calcularDelay(html);
  await showTyping(tempoDigitando);
  const row = document.createElement("div");
  row.className = "row host";
  row.innerHTML = `
    ${showAvatar ? `<img class="avatar" src="${CONFIG.avatar}" alt="" />` : `<div class="avatar spacer"></div>`}
    <div class="bubble host">${html}</div>
  `;
  chatEl.appendChild(row);
  scrollToEnd();
  await sleep(600); // Pequena pausa após a mensagem aparecer para o usuário ler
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
  await hostBubble("Ótimo, vamos criar um plano exclusivo para ti!", {});
  await hostBubble("Mas antes, diz-me: <b>qual é o teu nome?</b> (Escreve abaixo e clica em 'Enviar')", {});
  state.nome = await askText("O teu nome");

  // Etapa 8 — metabolismo
  await hostBubble(`Como descreverias o teu metabolismo?`, {});
  await askChoice(["Ganho peso facilmente, mas perco-o com dificuldade", "Tenho dificuldade em ganhar peso ou massa muscular", "Ganho ou perco peso com facilidade"]);

  // Etapa 9 — histórico físico (já personalizado com nome)
  await hostBubble(`${state.nome}, há quanto tempo estiveste na tua melhor forma física?`, {});
  await askChoice(["Há menos de 1 ano", "Há 1 a 2 anos", "Há mais de 3 anos", "Não sei precisar"]);

  // Etapa 10 — reforço de retenção + região do corpo
  await hostBubble(`${state.nome}, estou quase a terminar, só preciso que respondas a mais algumas perguntas, por favor`, { showAvatar: false });
  await hostBubble("Que zona do corpo gostarias de trabalhar primeiro?", {});
  await askChoice(["Abdómen (Barriga)", "Braços", "Pernas", "Peitoral (Peito)"]);

  // Etapa 11 — frequência de exercício
  await hostBubble("Costumas praticar exercício físico regularmente?", {});
  await askChoice(["Quase todos os dias", "Algumas vezes por semana", "Algumas vezes por mês", "Pouco ou nunca"]);

  // Etapa 12 — rotina diária
  await hostBubble(`Certo, ${state.nome}, como descreverias o teu dia a dia?`, {});
  await askChoice(["Passo a maior parte do dia sentado/a", "Faço pausas ativas", "Estou de pé o dia todo"]);

  // Etapa 13 — sono
  await hostBubble("Quantas horas costumas dormir por noite, em média?", {});
  await askChoice(["Menos de 5 horas", "5 a 6 horas", "7 a 8 horas", "Mais de 8 horas"]);

  // Etapa 14 — motivação principal
  await hostBubble("<b>Qual é a tua principal motivação para entrares em forma?</b>", {});
  await askChoice(["💪 Sentir-me mais confiante com o meu corpo", "⚡ Sentir-me mais saudável e com mais energia", "❤️ Melhorar a minha vida pessoal/relacionamentos", "🏆 Outros motivos"]);

  // Etapa 15 — peso atual
  await hostBubble(`Ótimo, ${state.nome}, qual é o teu peso atual em kg?`, {});
  state.pesoAtual = parseFloat(await askNumber("Ex: 80"));

  // Etapa 16 — peso desejado
  await hostBubble("Certo! E qual é o peso que gostarias de alcançar, em kg?", {});
  state.pesoMeta = parseFloat(await askNumber("Ex: 80"));

  // Etapa 17 — prova social
  await hostBubble(`${state.nome}, estou a finalizar a criação do teu plano de treino de calistenia, entretanto...`, {});
  await hostBubble("Deixa-me mostrar-te os resultados de alguns alunos que seguiram o treino de Calistenia...", { showAvatar: false });
  for (const dep of CONFIG.depoimentos) {
    await hostBubble(`${dep.texto}<img class="inline-photo" src="${dep.imagem}" alt="depoimento" />`, { showAvatar: false });
  }
  await hostBubble(`${state.nome}, gostarias de alcançar resultados incríveis como os deles?`, {});
  await askChoice(["💪 SIM, EU QUERO!"]);

  // Etapa 18 — autoridade + checklist + CTA de aceite
  await hostBubble("Sabes o que todos eles têm em comum?", { showAvatar: false });
  await hostBubble("Seguiram o <b>Plano de Treinos</b> que criei, personalizado para cada um, e que já ajudou mais de <b>2370 homens</b> nos últimos dois anos.", { showAvatar: false });
  await hostBubble("Mas agora, deixa-me explicar-te como funciona o teu plano...", { showAvatar: false });
  await hostBubble("Vais receber <b>treinos personalizados em vídeo-aulas</b>, exclusivos para ti, todos os dias! Exercícios que podes fazer em casa, sem necessidade de equipamento.", { showAvatar: false });
  await hostBubble(`
    <ul>
      <li>Perda de peso eficaz</li>
      <li>Ganho de massa muscular</li>
      <li>Alívio de dores nas costas e articulações</li>
      <li>Melhoria da postura e flexibilidade</li>
      <li>Aumento natural de testosterona</li>
      <li>Aumento da libido e energia</li>
      
      <li>Pode ser feito em casa, sem ginásio</li>
      <li>Sem aparelhos, não precisas de comprar NADA</li>
    </ul>
  `, { showAvatar: false });
  await hostBubble(`${state.nome}, estás pronto para esta transformação na tua vida?`, {});
  await askChoice(["SIM, ACEITO O DESAFIO!"]);

  // Etapa 19 — plano pronto + gráfico
  const dataMeta = formatDatePlus(CONFIG.duracaoMeta);
  await hostBubble(`<b>${state.nome}, o teu Plano de Treino de Calistenia para ${state.objetivo.toLowerCase()} está pronto!</b>`, {});
  await hostBubble("De acordo com as informações que me deste,", { showAvatar: false });
  await hostBubble(`A previsão é que atingirás os <b>${state.pesoMeta || "--"} kg até ${dataMeta}</b>.`, { showAvatar: false });
  await hostBubble(weightChartSVG(), { delay: 3500, showAvatar: false }); // gráfico é visualmente denso, precisa de mais tempo para "gerar"
  await hostBubble("Estás pronto para esta transformação?", {});
  await askChoice(["SIM, ESTOU PRONTO!"]);

  // Etapa 20 — quebra de objeção de preço + oferta + garantia + bónus + CTA final
  await hostBubble(`${state.nome}, é frustrante ver que uma mensalidade de calistenia nos <b>principais ginásios</b> pode chegar a <b>${CONFIG.precoGinasioMin}-${CONFIG.precoGinasioMax}€ por mês</b>! Sem contar nutricionistas e personal trainers! Considero isso um exagero...`, {});
  await hostBubble("Por isso, quero oferecer-te isto sem qualquer custo. Sim, é isso mesmo: <b>o acompanhamento é totalmente gratuito.</b>", { showAvatar: false });
  await hostBubble(`No entanto, para manter tudo a funcionar e garantir que tens a melhor experiência, cobramos uma pequena <b>taxa de acesso ÚNICA de APENAS ${CONFIG.precoOferta}</b>. Este valor cobre os custos da plataforma para alojar as aulas e os treinos.`, { showAvatar: false });
  await hostBubble("Esta pequena contribuição ajuda-me a manter este projeto vivo, a continuar a apoiar e a transformar a vida de tantos homens. É também uma forma de selarmos o nosso compromisso. <b>Pagas apenas 1 vez e tens acesso vitalício com todas as atualizações e novos treinos!</b>", { showAvatar: false });
  await hostBubble(`${state.nome}, além disso, se em até <b>${CONFIG.garantiaDias} dias</b> sentires que não estás a ver a mudança que esperavas, prometo que <b>te devolvo cada cêntimo</b>.`, { showAvatar: false });
  await hostBubble("Quando finalizares o pagamento, vou disponibilizar 3 bónus extra para ti, como agradecimento por teres chegado até aqui...", {});

  clearComposer();
  await ctaFinal(`✅ QUERO COMEÇAR A MINHA TRANSFORMAÇÃO AGORA! — ${CONFIG.precoOferta}`, CONFIG.linkCheckout);
}

runFunnel();
