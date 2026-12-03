// ============================================================
// CONFIG DO FUNIL — edita tudo aqui, não precisa mexer no script.js
// ============================================================
const CONFIG = {
  avatar: "assets/avatar.jpg",
  nomeCoach: "Coach", // aparece em nenhum lugar visível, só referência interna

  precoOferta: "9,90€",
  precoGinasioMin: "40",
  precoGinasioMax: "89",
  garantiaDias: 90,
  duracaoMeta: 4, // semanas até a "meta" no gráfico

  // link de checkout — troca pelo teu link real (Stripe / outro gateway que aceite PT)
  linkCheckout: "https://pay.hotmart.com/R107211570X?checkoutMode=10",

  depoimentos: [
    {
      texto:
        "Vê só o resultado do Marcinho, 53 anos, que mesmo comendo o que gosta, <b>conseguiu perder 17 kg e livrar-se da dor nas costas</b> que o atormentava todos os dias...",
      imagem: "assets/depoimento1.jpg",
    },
    {
      texto:
        "O Marcelo, 37 anos — a Valéria, a esposa dele, foi quem me procurou — e disse que ele <b>tinha muitas dores nas articulações</b>. Com apenas 40 minutos por dia, ele conseguiu <b>perder 7 kg</b> e alcançar este resultado incrível...",
      imagem: "assets/depoimento2.jpg",
    },
  ],
};
