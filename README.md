# Funil de Calistenia — pt-PT (Europa)

Funil de chat (estilo Typebot) em pt-PT, adaptado pra rodar na Europa toda, pronto pra subir na Vercel.

## O que editar antes de publicar

Abre o `config.js` e ajusta:

- `linkCheckout` → o teu link real de checkout (gateway que aceite pagamentos da Europa toda, não só PT)
- `precoOferta` → já está em 6,90€
- `precoGinasioMin` / `precoGinasioMax` → hoje está 40-50€ (referência PT); como vai rodar pra Europa toda, considera revisar pra uma faixa que sirva de média europeia
- Pixel/tracker (Meta Ads etc.) ainda não está implementado no `index.html`/`script.js` — instala o pixel da campanha Europa (não amarrado a nenhum local específico) antes de rodar tráfego
- `avatar`, `depoimentos[].imagem` → **troca pelas tuas próprias fotos** antes de rodar tráfego pago (as imagens que vieram no zip são só placeholder pra testares o funil, provavelmente sem licença de uso comercial)

## Como subir no GitHub + Vercel

1. Cria um repositório novo no GitHub (pode ser privado).
2. Dentro da pasta deste projeto, roda:
   ```
   git init
   git add .
   git commit -m "funil calistenia pt-PT"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/SEU-REPO.git
   git push -u origin main
   ```
3. Na Vercel: **Add New → Project → Import Git Repository** → escolhe esse repositório.
4. Como é HTML/CSS/JS puro (sem framework), a Vercel detecta sozinho — não precisa configurar build command nem output directory, deixa em branco/"Other".
5. Deploy. Pronto, já fica no ar com URL tipo `seu-projeto.vercel.app`.

## Estrutura

```
index.html      → estrutura da página (só o container do chat)
style.css       → visual (cores, bolhas, botões — laranja = seleção, azul = botão)
config.js       → TUDO que muda por oferta: preço, textos de depoimento, imagens, link de checkout
script.js       → motor do funil (sequência das 20 etapas mapeadas)
assets/         → avatar.jpg, depoimento1.jpg, depoimento2.jpg (placeholders — trocar)
```

## Testar localmente antes de subir

Não dá pra abrir o `index.html` direto no navegador (fetch de arquivo local trava em alguns navegadores) — usa um servidor simples:

```
npx serve .
```

ou

```
python3 -m http.server 8080
```

e abre `http://localhost:8080`.
