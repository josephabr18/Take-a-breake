# Pegue um fôlego — Design Spec

Site one-page (scroll vertical) que conecta estudantes a profissionais de saúde mental.
Efeito principal: hero com vídeo controlado por scroll (scrub). Demais seções com
animações de entrada suaves e uma camada decorativa de grafismos girando.

## 1. Stack técnica

- `public/index.html` — arquivo único, CSS e JS inline.
- `server.js` — Express estático na porta 3000.
- GSAP 3 + plugin ScrollTrigger via CDN.
- Google Fonts: Fredoka (peso 600) e Poppins (peso 400).
- Sem dependências além de `express`.

```js
// server.js
const express = require('express');
const app = express();
app.use(express.static('public'));
app.get('/', (req, res) => res.sendFile(__dirname + '/public/index.html'));
app.listen(3000, () => console.log('Server running at http://localhost:3000'));
```

Rodar: `npm init -y` → `npm install express` → `node server.js`.

## 2. Estrutura de arquivos

```
/server.js
/public/index.html
/public/assets/hero-video.mp4
/public/assets/ilustracao-ciano.png
/public/assets/ilustracao-roxo.png
/public/assets/grafismo-azul.svg
/public/assets/grafismo-laranja.svg
/public/assets/grafismo-verde.svg
/public/assets/grafismo-roxo.svg
```

Os 7 arquivos de asset já existem na raiz do projeto e devem ser movidos para
`public/assets/` no início da implementação. Dimensões confirmadas:
- `ilustracao-ciano.png`: 1191×1684
- `ilustracao-roxo.png`: 1191×1685 (praticamente idêntico — cross-fade sem "pulo")
- `grafismo-*.svg`: cada um com seu próprio `viewBox`, cor de preenchimento já embutida.

## 3. Identidade visual

**Tipografia**
- Títulos: Fredoka SemiBold (600).
- Texto corrido: Poppins Regular (400).

**Cores (CSS variables em `:root`)**

| Variável | Hex |
|---|---|
| `--laranja` | `#F68F51` |
| `--roxo` | `#7D62AA` |
| `--ciano` | `#6FCBDC` |
| `--magenta` | `#992372` |
| `--verde` | `#3FAE49` |
| `--vermelho` | `#E6463B` |
| `--rosa` | `#EE5081` |
| `--amarelo` | `#F7D95D` |
| `--preto` | `#111111` |
| `--off-white` | `#F5F5F5` |

## 4. Regra global de acessibilidade

`prefers-reduced-motion: reduce` afeta os 3 sistemas de scroll-trigger:

1. **Hero**: sem extração pesada de frames nem pin/scrub. Extrai-se apenas 1 frame
   (o último) como imagem estática de fundo. A seção vira altura `auto` (não 400vh,
   sem pin) com os 3 blocos de conteúdo (frase 1, frase 2, bloco final + CTAs)
   empilhados verticalmente, cada um com fade-in simples ao entrar na viewport
   (toggle, não scrub).
2. **Transição de cor + cross-fade (Seção 3)**: vira fade direto entre estado inicial
   (ciano / `ilustracao-ciano.png`) e final (roxo / `ilustracao-roxo.png`) ao entrar
   na viewport, sem interpolação contínua presa ao scroll.
3. **Grafismos**: ficam estáticos, sem rotação contínua. O fade-out ao entrar na
   Seção 5 ainda ocorre (é um fade simples de aparecer/sumir, não rotação).

Todo conteúdo e CTA permanece acessível e navegável por teclado em qualquer modo.

## 5. Seção 0 — Loading

- Fundo `#111111`, full-screen, `z-index` máximo.
- Centro: "Pegue um fôlego" — Fredoka SemiBold ~48px, cor `--laranja`.
- Barra de progresso fina, 200px, preenchimento laranja proporcional a
  `framesExtraidos / totalFrames`.
- Abaixo: "Preparando seu espaço…" — Poppins ~11px, esmaecido.
- Ao chegar a 100%: fade out 0.8s.
- Em reduced-motion: `totalFrames = 1`, então a barra preenche quase instantaneamente
  e a tela some normalmente.

## 6. Seção 1 — Hero (scroll-driven video)

### 6.1 Extração de frames

- Altura da seção: 400vh. Canvas `position: sticky` 100vw × 100vh.
- No load do `<video>`, aguardar `loadedmetadata` para ler `video.duration` real.
- Calcular `totalFrames = Math.min(72, Math.round(duration * 12))` (≈12fps, teto 72
  frames — cobre vídeos de até 6s confortavelmente).
- Para cada frame: `video.currentTime = i / 12`, aguardar `seeked`, desenhar em um
  canvas offscreen redimensionado para **largura ~960px** (altura proporcional ao
  aspect ratio do vídeo), converter para `ImageBitmap` e guardar em array.
- Tela de loading reflete o progresso (`i / totalFrames`).
- O `<video>` nunca dá autoplay — usado só como fonte de frames.

### 6.2 Pin + scrub

- Um `ScrollTrigger` único: `trigger: '#hero'`, `start: 'top top'`, `end: 'bottom bottom'`,
  `pin: true`, `scrub: true`.
- `onUpdate(self)`: `frameIndex = Math.floor(self.progress * (totalFrames - 1))`.
  Redesenha o canvas só se `frameIndex` mudou desde o último frame (evita trabalho
  redundante).
- Desenho via `requestAnimationFrame` para suavidade.

### 6.3 Overlays de texto (sobre área escura do frame)

Mapeados pelo mesmo `progress` (0→1) do ScrollTrigger do hero:

1. **0% – 10%**: nada visível.
2. **10% – 32%**: "Faça uma pausa" — fade in + leve translateY, centralizado,
   Fredoka SemiBold ~96px desktop (responsivo). Fade out ao final do range.
3. **32% – 38%**: transição (ambas as frases ocultas).
4. **38% – 62%**: "Cuide de sua saúde mental" — fade in, centralizado, Fredoka
   SemiBold ~72px. Fade out ao final do range.
5. **62% – 78%**: transição (vazio).
6. **78% – 100%**: bloco final, ainda com a seção pinada, sobre o frame final do
   vídeo:
   - Texto Poppins branco, 2–3 linhas: *"Conectamos estudantes a profissionais de
     saúde mental de um jeito simples, acolhedor e sem julgamento."*
   - CTA primário (preenchido `--laranja`, texto escuro): **"Quero conversar"** →
     scroll suave até `#diretorio` (Seção 4).
   - CTA secundário (contorno 1.5px laranja, transparente, texto laranja): **"Sou
     profissional"** → scroll suave até `#cadastro` (Seção 5).

Após `progress = 1`, o pin libera e o scroll segue normal.

### 6.4 Barra de progresso de scroll (opcional)

Linha vertical 2px na borda direita, `z-index: 100`:
- Trilho: `rgba(246,143,81,0.15)`.
- Preenchimento: `rgba(246,143,81,0.8)`, cresce de cima para baixo conforme o
  scroll geral da página (0–100% do documento, não só do hero).

## 7. Camada decorativa global — 4 grafismos girando

- Container `position: fixed`, cobre a viewport, `pointer-events: none`,
  `z-index` abaixo do conteúdo das seções e acima do `background` delas.
- Visível a partir da Seção 2 (oculto/`opacity:0` durante o hero).
- 4 SVGs posicionados próximos aos cantos:
  - `grafismo-azul` — canto superior esquerdo
  - `grafismo-laranja` — canto superior direito
  - `grafismo-verde` — canto inferior esquerdo
  - `grafismo-roxo` — canto inferior direito
- Rotação contínua amarrada a um `ScrollTrigger` de scroll geral (da Seção 2 até a
  Seção 5), `scrub: true`. Cada blob gira em velocidade/sentido levemente
  diferentes (ex.: azul +120deg, laranja −90deg, verde +200deg, roxo −150deg ao
  longo do range total) para um efeito orgânico, mas discreto.
- **Fade-out**: ao entrar na Seção 5 (`#cadastro`), os 4 blobs animam
  `opacity → 0` (toggle simples ao cruzar o topo da seção), deixando o fundo
  laranja limpo.
- Reduced motion: blobs renderizados na posição inicial, sem rotação; o fade-out
  na Seção 5 continua ocorrendo (é uma transição de opacidade simples).

## 8. Seção 2 — Alunos

- `id="alunos"`, fundo `--ciano`.
- Layout 2 colunas (desktop): texto+CTA à esquerda, `ilustracao-ciano.png` à
  direita. Mobile: empilhado, ilustração abaixo do texto.
- Título (Fredoka): "Você não está sozinho".
- Texto (Poppins, 2–3 linhas): proposta de ajudar o aluno a encontrar e falar com
  um profissional de forma simples e acolhedora.
- CTA preenchido (`--laranja`): **"Encontrar um profissional"** → scroll até
  `#diretorio`.
- Animação de entrada: fade + leve slide-up ao entrar na viewport (`ScrollTrigger`
  toggle, sem scrub).

## 9. Seção 3 — Profissionais (transição de cor + cross-fade)

- `id="profissionais"`.
- Layout 2 colunas: texto+CTA à esquerda, ilustrações à direita.
- **Transição de fundo**: `ScrollTrigger` com `scrub` na seção interpola
  `background-color` de `--ciano` (`#6FCBDC`) para `--roxo` (`#7D62AA`) conforme o
  scroll atravessa a seção (via GSAP animando uma custom property CSS lida pelo
  `background-color`).
- **Cross-fade de ilustração**: `ilustracao-ciano.png` (por cima, `position:
  absolute`) e `ilustracao-roxo.png` (por baixo), mesmo container/tamanho. A
  opacidade da imagem de cima anima de 1 → 0 no mesmo `scrub` da transição de cor.
- Título (Fredoka): "Faça parte da rede".
- Texto (Poppins, curto): convite ao profissional para alcançar estudantes que
  precisam de apoio e fazer parte de uma rede de acolhimento.
- CTA: **"Cadastre-se gratuitamente"** → scroll até `#cadastro`.
- Reduced motion: fundo e cross-fade trocam de estado (ciano→roxo,
  ilustração-ciano→ilustração-roxo) via fade simples ao entrar na viewport, sem
  interpolação contínua.

## 10. Seção 4 — Diretório / Contatos

- `id="diretorio"`, fundo `--roxo`.
- Título (Fredoka): "Encontre quem pode te ajudar".
- Texto breve (Poppins): "Fique à vontade para entrar em contato com qualquer
  profissional desta lista."
- **Card central** `--magenta` com leve gradiente, contendo:
  - Subtítulo: "Procure um profissional da saúde".
  - Campo de busca (placeholder: "Digite a linha de atuação; especialização;
    cidade; estado…") — filtra por texto livre contra nome, especialidade,
    cidade e estado.
  - Botão **"Filtro"**: toggle que expande/colapsa um painel contendo:
    - **Estado**: grade com as 27 UFs (AC, AL, AP, AM, BA, CE, DF, ES, GO, MA, MT,
      MS, MG, PA, PB, PR, PE, PI, RJ, RN, RS, RO, RR, SC, SP, SE, TO) — seleção
      única, clique novamente desmarca.
    - **Cidade**: dropdown populado dinamicamente. Se um Estado estiver
      selecionado, lista apenas as cidades do dataset naquela UF; caso contrário,
      lista todas as cidades do dataset (ordem alfabética). Trocar o Estado reseta
      a Cidade selecionada.
    - **Gênero**: opções "Feminino", "Masculino", "Não-binário".
    - **Limpar**: reseta busca + todos os filtros.
  - Lista de cards de profissionais: avatar (círculo colorido com iniciais) +
    nome + linha "Cidade, UF · Gênero" + seta (abre modal).
- **Filtragem real em JS** sobre o array fictício abaixo (texto + estado + cidade
  + gênero combinados, todos opcionais).
- **Modal de perfil** (ao clicar num card): avatar grande, nome, registro
  profissional (CRP/CRM) visível, especialidade, cidade/UF, modalidade, telefone,
  email, botão "Voltar"/fechar. Contato via telefone/e-mail profissional (sem
  redes sociais pessoais, dado que parte do público é menor de idade).

### 10.1 Dataset fictício (10 profissionais)

| # | Nome | Cidade | UF | Gênero | Especialidade | Registro | Modalidade | Email | Telefone |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Mariana Albuquerque | São Paulo | SP | Feminino | Psicóloga Clínica | CRP 06/123456 | Online e presencial | mariana.albuquerque@example.com | (11) 91234-5678 |
| 2 | Rafael Tanaka | Curitiba | PR | Masculino | Psicólogo Infantil | CRP 08/987654 | Presencial | rafael.tanaka@example.com | (41) 99876-5432 |
| 3 | Beatriz Nascimento | Salvador | BA | Feminino | Psiquiatra | CRM 17/45678 | Online | beatriz.nascimento@example.com | (71) 98765-4321 |
| 4 | Lucas Pereira | Porto Alegre | RS | Masculino | Terapeuta Familiar | CRP 07/234567 | Presencial | lucas.pereira@example.com | (51) 99123-4567 |
| 5 | Ana Yumi Sato | Campinas | SP | Feminino | Neuropsicóloga | CRP 06/345678 | Online e presencial | ana.sato@example.com | (19) 98234-5678 |
| 6 | Gabriel Souza | Belo Horizonte | MG | Masculino | Psicólogo Clínico | CRP 04/456789 | Online | gabriel.souza@example.com | (31) 99345-6789 |
| 7 | Camila Ribeiro | Recife | PE | Feminino | Psicanalista | CRP 02/567890 | Presencial | camila.ribeiro@example.com | (81) 98456-7890 |
| 8 | Thiago Martins | Brasília | DF | Masculino | Psicólogo Escolar | CRP 01/678901 | Online | thiago.martins@example.com | (61) 99567-8901 |
| 9 | Júlia Fernandes | Florianópolis | SC | Não-binário | Terapeuta Cognitivo-Comportamental | CRP 12/789012 | Online e presencial | julia.fernandes@example.com | (48) 98678-9012 |
| 10 | Pedro Henrique Lima | Fortaleza | CE | Masculino | Psiquiatra | CRM 08/56789 | Presencial | pedro.lima@example.com | (85) 99789-0123 |

**Avatares**: círculo com as duas iniciais do nome (ex. "MA"), cor de fundo
escolhida em rotação a partir da paleta (`--laranja`, `--verde`, `--ciano`,
`--rosa`, `--amarelo`, `--vermelho`...), texto em `--off-white` ou `--preto`
conforme contraste.

## 11. Seção 5 — Cadastro de profissionais

- `id="cadastro"`, fundo `--laranja`. Sem ilustração de pessoas — visual limpo.
- Título (Fredoka): "Cadastre-se como profissional".
- Texto curto (Poppins) convidando o profissional a se juntar à rede.
- Formulário (campos): Nome, Registro profissional (CRP/CRM/etc.), Especialidade,
  Cidade, Estado (select com as 27 UFs), Modalidade (select: Online / Presencial /
  Online e presencial), Email, Telefone.
- Botão "Enviar cadastro" — front-end only: ao submeter (com `preventDefault`),
  exibe mensagem de sucesso simulada (sem backend, sem persistência) e limpa o
  formulário.

## 12. Rodapé

- Faixa simples, fundo `--preto` (faz par com a tela de loading e contrasta com o
  `--laranja` da Seção 5).
- Esquerda: nome do projeto "Pegue um fôlego" (Fredoka SemiBold, `--laranja`).
- Centro: "© 2026 Pegue um fôlego" (Poppins, `--off-white`).
- Linha de crise, sempre visível, destacada: "Em crise? Ligue 188 — CVV (24h,
  gratuito)" (Poppins, `--amarelo`, peso maior/negrito para garantir destaque
  sobre o fundo preto).

## 13. Ordem de build (incremental)

1. Servidor Express + estático + mover assets + fontes + CSS variables + esqueleto
   de todas as seções (sem animação).
2. Hero: extração de frames + loading + scrub por scroll + overlays das duas
   frases + reveal do bloco final com CTAs.
3. Seções Alunos e Profissionais (layout 2 colunas + animações de entrada).
4. Profissionais: transição de cor de fundo + cross-fade das ilustrações.
5. Camada de grafismos girando (+ fade-out na Seção 5).
6. Diretório: dataset, busca, painel de filtro, lista de cards, modal de perfil.
7. Cadastro com sucesso simulado + rodapé com linha de crise.
8. `prefers-reduced-motion` (todos os 3 sistemas) + ajustes de responsividade
   mobile-first.

Cada etapa deve ser testada (`node server.js` → `http://localhost:3000`) antes de
seguir para a próxima, pois os 3 sistemas de ScrollTrigger (scrub do vídeo,
transição de cor/cross-fade, rotação dos blobs) tendem a conflitar se construídos
juntos.
