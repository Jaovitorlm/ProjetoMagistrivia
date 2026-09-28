# Artes para gerar (GPT Image, Gemini ou Midjourney)

O visual novo funciona sem nenhuma destas imagens: ícones, moeda, baú e coroa são SVG no código. As artes abaixo deixam o jogo mais vivo. Mantenha o mesmo estilo dos retratos atuais (`docs/character-art-prompts.md`).

Entregue em PNG ou WebP, fundo como indicado e 512 px ou mais. Coloque os arquivos em `public/` com os nomes sugeridos e eu faço a integração.

## 1. Expressões dos personagens (prioridade alta)

Usadas no acerto e no erro das questões e na tela de vitória ou derrota. São 10 imagens: 5 personagens × 2 expressões.

- Arquivos: `public/characters/<nome>-feliz.webp` e `public/characters/<nome>-triste.webp`
- Nomes: `magna`, `codex`, `marcial`, `erario`, `sofia`
- Prompt, trocando o personagem pelo trecho do prompt original dele:

> Same character as the reference image, same outfit, same art style (premium charming 3D animated game illustration, tactile sculpted forms, soft studio lighting). Expression: **celebrating, big joyful smile, one fist raised** / **disappointed but kind, small sad smile, shoulders slightly down**. Square image, centered bust, plain background in the character's color with soft halo, 8% safe margin, designed for circular cropping. No text, letters, logos, watermark or border.

Envie o retrato atual junto como referência, para manter o rosto igual.

## 2. Insígnias das patentes (prioridade média)

Aparecem na aba Coleção, em "Carreira". São 8 imagens: Estagiário(a), Bacharel, Advogado(a), Juiz(a) Substituto(a), Juiz(a) Titular, Desembargador(a), Ministro(a) do STJ e Ministro(a) do STF.

- Arquivos: `public/ranks/1.webp` a `public/ranks/8.webp`

> Game achievement badge icon for a Brazilian law trivia game, rank "<PATENTE>". Glossy 3D emblem, shield shape with laurel and a small gavel or scales of justice, color progression from bronze (first ranks) to silver, gold and finally royal purple with diamonds (Ministro do STF). Centered, transparent background, strong silhouette readable at 48 px. No text, letters or numbers.

## 3. Mascote da Lei Seca (opcional)

Um "Vade Mecum" vivo, para a tela da Lei Seca.

- Arquivo: `public/characters/vade-mecum.webp`

> Cute living law book mascot "Vade Mecum" for a trivia game: thick orange hardcover codebook with big friendly eyes and a smile, small arms holding a lightning bolt, pages fluttering. Premium 3D animated game style, soft studio lighting, transparent background. No text on the cover.

## 4. Ícone do app e prévia de link (recomendado)

Hoje `public/icon-*.png`, `apple-touch-icon.png` e `og-image.png` ainda estão no visual escuro antigo.

> App icon for "Magistrivia", a Brazilian law trivia game: colorful prize wheel with 6 slices (blue, green, red, amber, purple, cyan) and a golden crown in the center, glossy 3D, on bright blue (#1b5fe0) rounded-square background. No text.

Gere em 1024 px. Eu produzo os tamanhos 32, 180, 192, 512 e a versão "maskable".
