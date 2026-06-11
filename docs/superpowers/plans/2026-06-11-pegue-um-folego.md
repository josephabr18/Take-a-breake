# Pegue um fôlego — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete one-page "Pegue um fôlego" site: Express server serving a single-page site with a scroll-driven hero video, animated content sections, a color-transition cross-fade, rotating decorative blobs, a filterable professional directory, and a simulated registration form.

**Architecture:** `server.js` is a static Express server serving `public/`. `public/index.html` holds all markup, CSS and most JS inline. The one exception is `public/js/core.js` — a small, dependency-free module holding pure data/logic (directory dataset, filter function, avatar helpers, frame-count math, color interpolation) that is unit-tested with Node's built-in test runner (`node --test`, zero extra npm packages) and loaded into the page via a plain `<script src>` tag. GSAP 3 + ScrollTrigger (CDN) drive all scroll animations: hero pin/scrub, color transition + cross-fade, and blob rotation are three independent ScrollTrigger instances built and tested one at a time.

**Tech Stack:** Node.js + Express (static server), vanilla JS, GSAP 3 + ScrollTrigger (CDN), Google Fonts (Fredoka 600, Poppins 400), Node built-in test runner (`node:test`, `node:assert/strict`).

Spec reference: `docs/superpowers/specs/2026-06-11-pegue-um-folego-design.md`

---

### Task 1: Project setup, asset organization, and HTML/CSS skeleton

**Files:**
- Create: `package.json`
- Create: `server.js`
- Create: `public/index.html`
- Move: `hero-video.mp4`, `ilustracao-ciano.png`, `ilustracao-roxo.png`, `grafismo-azul.svg`, `grafismo-laranja.svg`, `grafismo-verde.svg`, `grafismo-roxo.svg` → `public/assets/`

- [ ] **Step 1: Create folders and move existing assets**

```powershell
New-Item -ItemType Directory -Force public/assets | Out-Null
New-Item -ItemType Directory -Force public/js | Out-Null
New-Item -ItemType Directory -Force test | Out-Null
Move-Item hero-video.mp4 public/assets/hero-video.mp4
Move-Item ilustracao-ciano.png public/assets/ilustracao-ciano.png
Move-Item ilustracao-roxo.png public/assets/ilustracao-roxo.png
Move-Item grafismo-azul.svg public/assets/grafismo-azul.svg
Move-Item grafismo-laranja.svg public/assets/grafismo-laranja.svg
Move-Item grafismo-verde.svg public/assets/grafismo-verde.svg
Move-Item grafismo-roxo.svg public/assets/grafismo-roxo.svg
```

Expected: `public/assets/` contains all 7 files; `public/js/` and `test/` exist and are empty.

- [ ] **Step 2: Initialize npm and install Express**

```powershell
npm init -y
npm install express
```

Expected: `package.json` and `package-lock.json` created, `node_modules/express` exists.

- [ ] **Step 3: Add a test script to `package.json`**

Open `package.json` and add `"test": "node --test"` inside `"scripts"`, e.g.:

```json
{
  "name": "pegue-um-folego",
  "version": "1.0.0",
  "scripts": {
    "test": "node --test"
  },
  "dependencies": {
    "express": "^4.19.2"
  }
}
```

(Keep whatever `npm init -y` generated for the other fields — only the `scripts.test` line needs to be added.)

- [ ] **Step 4: Write `server.js`**

```js
const express = require('express');
const app = express();
app.use(express.static('public'));
app.get('/', (req, res) => res.sendFile(__dirname + '/public/index.html'));
app.listen(3000, () => console.log('Server running at http://localhost:3000'));
```

- [ ] **Step 5: Write `public/index.html` skeleton (head, CSS variables, base styles)**

Create `public/index.html` with this content:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pegue um fôlego</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&family=Poppins:wght@400&display=swap" rel="stylesheet">
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<style>
:root {
  --laranja: #F68F51;
  --roxo: #7D62AA;
  --ciano: #6FCBDC;
  --magenta: #992372;
  --verde: #3FAE49;
  --vermelho: #E6463B;
  --rosa: #EE5081;
  --amarelo: #F7D95D;
  --preto: #111111;
  --off-white: #F5F5F5;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  font-family: 'Poppins', sans-serif;
  color: var(--preto);
  background: var(--off-white);
  overflow-x: hidden;
}
h1, h2, h3 { font-family: 'Fredoka', sans-serif; font-weight: 600; }
p { line-height: 1.6; }
img { max-width: 100%; }

.section { position: relative; padding: 6rem 1.5rem; min-height: 100vh; display: flex; align-items: center; }
.section-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}
.section-grid img { width: 100%; height: auto; display: block; }
.section h2 { font-size: clamp(1.8rem, 4vw, 2.75rem); margin-bottom: 1rem; }
.section p { max-width: 480px; margin-bottom: 1.5rem; }

.btn {
  font-family: 'Poppins', sans-serif;
  font-weight: 600;
  font-size: 1rem;
  padding: 0.9rem 2rem;
  border-radius: 999px;
  border: 1.5px solid transparent;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  transition: transform 0.2s ease;
}
.btn:hover { transform: translateY(-2px); }
.btn-primary { background: var(--laranja); color: var(--preto); }
.btn-outline { background: transparent; border-color: var(--laranja); color: var(--laranja); }

@media (max-width: 860px) {
  .section-grid { grid-template-columns: 1fr; gap: 2rem; }
  .section { padding: 4rem 1.25rem; }
}
</style>
</head>
<body>
</body>
</html>
```

- [ ] **Step 6: Add the loading screen, scroll progress bar, and decorative blobs markup/CSS**

Inside `<body>`, add (this is the first content, before the hero section):

```html
<div id="loading">
  <h1 id="loading-title">Pegue um fôlego</h1>
  <div id="loading-bar"><div id="loading-bar-fill"></div></div>
  <p id="loading-text">Preparando seu espaço…</p>
</div>

<div id="scroll-progress"><div id="scroll-progress-fill"></div></div>

<div id="blobs" aria-hidden="true">
  <img src="assets/grafismo-azul.svg" class="blob blob-azul" alt="">
  <img src="assets/grafismo-laranja.svg" class="blob blob-laranja" alt="">
  <img src="assets/grafismo-verde.svg" class="blob blob-verde" alt="">
  <img src="assets/grafismo-roxo.svg" class="blob blob-roxo" alt="">
</div>
```

Add to the `<style>` block:

```css
#loading {
  position: fixed; inset: 0; background: var(--preto); z-index: 1000;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;
}
#loading-title { color: var(--laranja); font-size: 48px; text-align: center; }
#loading-bar { width: 200px; height: 4px; background: rgba(246,143,81,0.2); border-radius: 999px; overflow: hidden; }
#loading-bar-fill { width: 0%; height: 100%; background: var(--laranja); }
#loading-text { font-size: 11px; color: rgba(245,245,245,0.5); }

#scroll-progress { position: fixed; top: 0; right: 0; width: 2px; height: 100vh; background: rgba(246,143,81,0.15); z-index: 100; }
#scroll-progress-fill { width: 100%; height: 0%; background: rgba(246,143,81,0.8); }

#blobs { position: fixed; inset: 0; pointer-events: none; z-index: 1; opacity: 0; }
.blob { position: absolute; width: 220px; height: auto; }
.blob-azul { top: -40px; left: -40px; }
.blob-laranja { top: -40px; right: -40px; }
.blob-verde { bottom: -40px; left: -40px; }
.blob-roxo { bottom: -40px; right: -40px; }
```

- [ ] **Step 7: Add the hero section markup/CSS (no animation yet)**

Add after the blobs `<div>`:

```html
<section id="hero">
  <div class="hero-sticky">
    <canvas id="hero-canvas"></canvas>
    <div class="hero-overlay hero-line1"><h1>Faça uma pausa</h1></div>
    <div class="hero-overlay hero-line2"><h1>Cuide de sua saúde mental</h1></div>
    <div class="hero-overlay hero-final">
      <p>Conectamos estudantes a profissionais de saúde mental de um jeito simples, acolhedor e sem julgamento.</p>
      <div class="hero-cta-row">
        <a href="#diretorio" class="btn btn-primary" data-scroll-to="#diretorio">Quero conversar</a>
        <a href="#cadastro" class="btn btn-outline" data-scroll-to="#cadastro">Sou profissional</a>
      </div>
    </div>
  </div>
</section>
```

Add to `<style>`:

```css
#hero { position: relative; height: 400vh; background: var(--preto); }
.hero-sticky { position: sticky; top: 0; width: 100%; height: 100vh; overflow: hidden; }
#hero-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.hero-overlay {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; opacity: 0; pointer-events: none; padding: 0 1.5rem; gap: 1.5rem;
}
.hero-line1 h1 { color: var(--off-white); font-size: clamp(2.5rem, 9vw, 6rem); }
.hero-line2 h1 { color: var(--off-white); font-size: clamp(2rem, 7vw, 4.5rem); }
.hero-final { color: var(--off-white); }
.hero-final p { max-width: 560px; font-size: 1.1rem; font-family: 'Poppins', sans-serif; }
.hero-cta-row { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
```

- [ ] **Step 8: Add Sections 2 (Alunos), 3 (Profissionais), 4 (Diretório), 5 (Cadastro) and the footer**

Add after `</section>` (hero):

```html
<section id="alunos" class="section" style="background: var(--ciano);">
  <div class="section-grid">
    <div>
      <h2>Você não está sozinho</h2>
      <p>Sabemos que dar o primeiro passo pode ser difícil. Por isso criamos um jeito simples e acolhedor de encontrar um profissional de saúde mental para conversar, sem julgamentos.</p>
      <a href="#diretorio" class="btn btn-primary" data-scroll-to="#diretorio">Encontrar um profissional</a>
    </div>
    <div>
      <img src="assets/ilustracao-ciano.png" alt="Ilustração de duas pessoas conversando em poltronas">
    </div>
  </div>
</section>

<section id="profissionais" class="section" style="background: var(--ciano);">
  <div class="section-grid">
    <div>
      <h2>Faça parte da rede</h2>
      <p>Estudantes estão procurando apoio. Cadastre-se para ser encontrado, ampliar seu alcance e fazer parte de uma rede de acolhimento à saúde mental.</p>
      <a href="#cadastro" class="btn btn-primary" data-scroll-to="#cadastro">Cadastre-se gratuitamente</a>
    </div>
    <div class="cross-fade">
      <img src="assets/ilustracao-roxo.png" alt="Ilustração de duas pessoas conversando em poltronas" class="cross-fade-bottom">
      <img src="assets/ilustracao-ciano.png" alt="" class="cross-fade-top">
    </div>
  </div>
</section>

<section id="diretorio" class="section" style="background: var(--roxo); display: block;">
  <div style="max-width: 1100px; margin: 0 auto; width: 100%;">
    <h2 style="color: var(--off-white); text-align:center;">Encontre quem pode te ajudar</h2>
    <p style="color: var(--off-white); text-align:center; max-width: 600px; margin: 1rem auto 2.5rem;">Fique à vontade para entrar em contato com qualquer profissional desta lista.</p>
    <div class="diretorio-card">
      <h3>Procure um profissional da saúde</h3>
      <div class="diretorio-search-row">
        <input type="text" id="busca-input" placeholder="Digite a linha de atuação; especialização; cidade; estado…">
        <button id="filtro-toggle" type="button" class="btn-outline-light">Filtro</button>
      </div>
      <div id="filtro-painel" hidden>
        <div class="filtro-grupo">
          <span class="filtro-label">Estado</span>
          <div id="uf-grid" class="uf-grid"></div>
        </div>
        <div class="filtro-grupo">
          <label class="filtro-label" for="cidade-select">Cidade</label>
          <select id="cidade-select"><option value="">Todas</option></select>
        </div>
        <div class="filtro-grupo">
          <label class="filtro-label" for="genero-select">Gênero</label>
          <select id="genero-select">
            <option value="">Todos</option>
            <option value="Feminino">Feminino</option>
            <option value="Masculino">Masculino</option>
            <option value="Não-binário">Não-binário</option>
          </select>
        </div>
        <button id="limpar-filtros" type="button" class="btn-outline-light">Limpar</button>
      </div>
      <div id="prof-list" class="prof-list"></div>
    </div>
  </div>
</section>

<section id="cadastro" class="section" style="background: var(--laranja); display: block;">
  <div style="max-width: 640px; margin: 0 auto; width: 100%;">
    <h2>Cadastre-se como profissional</h2>
    <p>Leva poucos minutos. Depois disso, alunos poderão te encontrar diretamente pelo diretório.</p>
    <form id="cadastro-form">
      <label>Nome<input type="text" name="nome" required></label>
      <label>Registro profissional (CRP/CRM/etc.)<input type="text" name="registro" required></label>
      <label>Especialidade<input type="text" name="especialidade" required></label>
      <label>Cidade<input type="text" name="cidade" required></label>
      <label>Estado
        <select name="estado" id="cadastro-estado" required>
          <option value="">Selecione</option>
        </select>
      </label>
      <label>Modalidade
        <select name="modalidade" required>
          <option value="">Selecione</option>
          <option value="Online">Online</option>
          <option value="Presencial">Presencial</option>
          <option value="Online e presencial">Online e presencial</option>
        </select>
      </label>
      <label>Email<input type="email" name="email" required></label>
      <label>Telefone<input type="tel" name="telefone" required></label>
      <button type="submit" class="btn btn-primary">Enviar cadastro</button>
    </form>
    <div id="cadastro-sucesso" hidden>Cadastro recebido! Em breve nossa equipe entra em contato.</div>
  </div>
</section>

<footer class="footer">
  <span class="footer-brand">Pegue um fôlego</span>
  <span class="footer-copy">© 2026 Pegue um fôlego</span>
  <span class="footer-crisis">Em crise? Ligue 188 — CVV (24h, gratuito)</span>
</footer>

<div id="prof-modal" class="modal" hidden>
  <div class="modal-content">
    <button id="modal-fechar" class="modal-fechar" aria-label="Fechar">×</button>
    <div id="modal-body"></div>
  </div>
</div>

<script src="js/core.js"></script>
<script>
// App logic added in later tasks
</script>
```

Add to `<style>`:

```css
.cross-fade { position: relative; }
.cross-fade img { width: 100%; height: auto; display: block; }
.cross-fade-bottom { position: relative; z-index: 1; }
.cross-fade-top { position: absolute; inset: 0; z-index: 2; }

.diretorio-card { background: linear-gradient(160deg, var(--magenta), #7a1c5a); color: var(--off-white); border-radius: 24px; padding: 2.5rem; }
.diretorio-card h3 { margin-bottom: 1.5rem; }
.diretorio-search-row { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1rem; }
#busca-input { flex: 1 1 240px; padding: 0.8rem 1.2rem; border-radius: 999px; border: none; font-family: 'Poppins', sans-serif; }
.btn-outline-light { background: transparent; border: 1.5px solid var(--off-white); color: var(--off-white); border-radius: 999px; padding: 0.8rem 1.5rem; font-family: 'Poppins', sans-serif; font-weight: 600; cursor: pointer; }
#filtro-painel { background: rgba(0,0,0,0.15); border-radius: 16px; padding: 1.25rem; margin-bottom: 1.5rem; display: grid; gap: 1rem; }
.filtro-label { display: block; font-weight: 600; margin-bottom: 0.5rem; }
.uf-grid { display: grid; grid-template-columns: repeat(9, 1fr); gap: 0.4rem; }
.uf-grid button { border: 1px solid var(--off-white); background: transparent; color: var(--off-white); border-radius: 6px; padding: 0.3rem; font-size: 0.75rem; cursor: pointer; font-family: 'Poppins', sans-serif; }
.uf-grid button.active { background: var(--off-white); color: var(--magenta); }
#cidade-select, #genero-select { width: 100%; padding: 0.6rem; border-radius: 8px; border: none; font-family: 'Poppins', sans-serif; }
.prof-list { display: grid; gap: 0.75rem; }
.prof-card {
  display: flex; align-items: center; gap: 1rem;
  background: rgba(255,255,255,0.08); border-radius: 14px; padding: 0.9rem 1.2rem;
  cursor: pointer; border: none; text-align: left; color: var(--off-white);
  font-family: 'Poppins', sans-serif; width: 100%;
}
.prof-avatar {
  width: 48px; height: 48px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Fredoka', sans-serif; font-weight: 600; color: var(--preto); flex-shrink: 0;
}
.prof-info { flex: 1; }
.prof-info strong { display: block; font-family: 'Fredoka', sans-serif; }
.prof-arrow { font-size: 1.25rem; }

#cadastro-form { display: grid; gap: 1rem; margin-top: 2rem; }
#cadastro-form label { display: flex; flex-direction: column; gap: 0.4rem; font-weight: 600; }
#cadastro-form input, #cadastro-form select { padding: 0.7rem 1rem; border-radius: 10px; border: none; font-family: 'Poppins', sans-serif; }
#cadastro-sucesso { margin-top: 1.5rem; background: var(--preto); color: var(--amarelo); padding: 1rem 1.5rem; border-radius: 12px; font-weight: 600; }
#cadastro-sucesso[hidden] { display: none; }

.modal { position: fixed; inset: 0; background: rgba(17,17,17,0.6); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 1rem; }
.modal[hidden] { display: none; }
.modal-content { background: var(--off-white); border-radius: 20px; padding: 2rem; max-width: 420px; width: 100%; position: relative; }
.modal-fechar { position: absolute; top: 1rem; right: 1rem; background: none; border: none; font-size: 1.5rem; cursor: pointer; }

.footer { background: var(--preto); color: var(--off-white); display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; padding: 1.5rem 2rem; }
.footer-brand { font-family: 'Fredoka', sans-serif; font-weight: 600; color: var(--laranja); font-size: 1.25rem; }
.footer-crisis { color: var(--amarelo); font-weight: 600; }
```

- [ ] **Step 9: Verify the skeleton in the browser**

Run:
```powershell
node server.js
```
Expected console output: `Server running at http://localhost:3000`

Open `http://localhost:3000`. The `#loading` overlay will cover everything (it stays visible until Task 4 wires up the JS that hides it — that's expected). To check the skeleton underneath: open DevTools → Elements, select `<div id="loading">`, and toggle it off (uncheck in the Styles pane or add `display:none` temporarily — no need to save). Confirm:
- Hero section is black, full-height, with 3 hidden overlay blocks (they exist in the DOM but `opacity: 0`).
- Seção 2 (ciano) shows "Você não está sozinho" + paragraph + laranja button + ciano illustration.
- Seção 3 (ciano background for now) shows "Faça parte da rede" + button + the two stacked illustrations (roxo visible, ciano on top covering it — expected, cross-fade wired in Task 7).
- Seção 4 (roxo) shows the magenta card with search input, "Filtro" button, hidden filter panel, empty professional list.
- Seção 5 (laranja) shows the registration form.
- Footer (black) shows brand name, copyright, and the CVV crisis line in yellow.
- No console errors except a 404 for `js/core.js` (expected — created in Task 2).

- [ ] **Step 10: Create `.gitignore`**

Create `.gitignore` at the project root:

```
node_modules/
```

- [ ] **Step 11: Commit**

```powershell
git init
git add .
git commit -m "Set up Express server and page skeleton for Pegue um fôlego"
```

If the user prefers not to initialize git, skip this step and proceed.

---

### Task 2: `core.js` — directory dataset, filter logic, and hero/cross-fade math (TDD)

This is the only part of the app with automated tests. `public/js/core.js` is plain,
dependency-free JS using a UMD-style wrapper so it works both as a Node module
(for `node --test`) and as a browser global (`window.PUFCore`), loaded via the
`<script src="js/core.js"></script>` tag already added in Task 1.

**Files:**
- Create: `public/js/core.js`
- Create: `test/core.test.js`

- [ ] **Step 1: Write failing tests for the dataset and avatar helpers**

Create `test/core.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  UF_LIST,
  PROFESSIONALS,
  getInitials,
  pickAvatarColor,
  getCitiesForState
} = require('../public/js/core.js');

test('UF_LIST has all 27 unique Brazilian states', () => {
  assert.equal(UF_LIST.length, 27);
  assert.equal(new Set(UF_LIST).size, 27);
});

test('PROFESSIONALS has 10 entries with all required fields', () => {
  assert.equal(PROFESSIONALS.length, 10);
  const requiredFields = ['nome', 'cidade', 'uf', 'genero', 'especialidade', 'registro', 'modalidade', 'email', 'telefone'];
  for (const p of PROFESSIONALS) {
    for (const field of requiredFields) {
      assert.ok(p[field], `${p.nome} is missing field "${field}"`);
    }
  }
});

test('getInitials returns first and last name initials, uppercase', () => {
  assert.equal(getInitials('Mariana Albuquerque'), 'MA');
  assert.equal(getInitials('Pedro Henrique Lima'), 'PL');
});

test('pickAvatarColor cycles through the palette', () => {
  assert.equal(pickAvatarColor(0), pickAvatarColor(8));
  assert.notEqual(pickAvatarColor(0), pickAvatarColor(1));
});

test('getCitiesForState returns sorted, deduped cities for a given UF', () => {
  assert.deepEqual(getCitiesForState('SP'), ['Campinas', 'São Paulo']);
});

test('getCitiesForState with empty string returns all cities sorted', () => {
  const todas = getCitiesForState('');
  const esperado = Array.from(new Set(PROFESSIONALS.map(p => p.cidade))).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  assert.deepEqual(todas, esperado);
});
```

- [ ] **Step 2: Run tests, verify they fail**

```powershell
npm test
```

Expected: fails with `Error: Cannot find module '../public/js/core.js'` (the file doesn't exist yet).

- [ ] **Step 3: Create `public/js/core.js` with the dataset and avatar helpers**

```js
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.PUFCore = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const UF_LIST = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

  const PROFESSIONALS = [
    { nome: 'Mariana Albuquerque', cidade: 'São Paulo', uf: 'SP', genero: 'Feminino', especialidade: 'Psicóloga Clínica', registro: 'CRP 06/123456', modalidade: 'Online e presencial', email: 'mariana.albuquerque@example.com', telefone: '(11) 91234-5678' },
    { nome: 'Rafael Tanaka', cidade: 'Curitiba', uf: 'PR', genero: 'Masculino', especialidade: 'Psicólogo Infantil', registro: 'CRP 08/987654', modalidade: 'Presencial', email: 'rafael.tanaka@example.com', telefone: '(41) 99876-5432' },
    { nome: 'Beatriz Nascimento', cidade: 'Salvador', uf: 'BA', genero: 'Feminino', especialidade: 'Psiquiatra', registro: 'CRM 17/45678', modalidade: 'Online', email: 'beatriz.nascimento@example.com', telefone: '(71) 98765-4321' },
    { nome: 'Lucas Pereira', cidade: 'Porto Alegre', uf: 'RS', genero: 'Masculino', especialidade: 'Terapeuta Familiar', registro: 'CRP 07/234567', modalidade: 'Presencial', email: 'lucas.pereira@example.com', telefone: '(51) 99123-4567' },
    { nome: 'Ana Yumi Sato', cidade: 'Campinas', uf: 'SP', genero: 'Feminino', especialidade: 'Neuropsicóloga', registro: 'CRP 06/345678', modalidade: 'Online e presencial', email: 'ana.sato@example.com', telefone: '(19) 98234-5678' },
    { nome: 'Gabriel Souza', cidade: 'Belo Horizonte', uf: 'MG', genero: 'Masculino', especialidade: 'Psicólogo Clínico', registro: 'CRP 04/456789', modalidade: 'Online', email: 'gabriel.souza@example.com', telefone: '(31) 99345-6789' },
    { nome: 'Camila Ribeiro', cidade: 'Recife', uf: 'PE', genero: 'Feminino', especialidade: 'Psicanalista', registro: 'CRP 02/567890', modalidade: 'Presencial', email: 'camila.ribeiro@example.com', telefone: '(81) 98456-7890' },
    { nome: 'Thiago Martins', cidade: 'Brasília', uf: 'DF', genero: 'Masculino', especialidade: 'Psicólogo Escolar', registro: 'CRP 01/678901', modalidade: 'Online', email: 'thiago.martins@example.com', telefone: '(61) 99567-8901' },
    { nome: 'Júlia Fernandes', cidade: 'Florianópolis', uf: 'SC', genero: 'Não-binário', especialidade: 'Terapeuta Cognitivo-Comportamental', registro: 'CRP 12/789012', modalidade: 'Online e presencial', email: 'julia.fernandes@example.com', telefone: '(48) 98678-9012' },
    { nome: 'Pedro Henrique Lima', cidade: 'Fortaleza', uf: 'CE', genero: 'Masculino', especialidade: 'Psiquiatra', registro: 'CRM 08/56789', modalidade: 'Presencial', email: 'pedro.lima@example.com', telefone: '(85) 99789-0123' }
  ];

  const AVATAR_COLORS = ['#F68F51', '#3FAE49', '#6FCBDC', '#EE5081', '#F7D95D', '#E6463B', '#7D62AA', '#992372'];

  function getInitials(nome) {
    const partes = nome.trim().split(/\s+/);
    const primeira = partes[0][0];
    const ultima = partes[partes.length - 1][0];
    return (primeira + ultima).toUpperCase();
  }

  function pickAvatarColor(index) {
    return AVATAR_COLORS[index % AVATAR_COLORS.length];
  }

  function getCitiesForState(uf) {
    const cidades = PROFESSIONALS
      .filter(function (p) { return !uf || p.uf === uf; })
      .map(function (p) { return p.cidade; });
    return Array.from(new Set(cidades)).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
  }

  return {
    UF_LIST: UF_LIST,
    PROFESSIONALS: PROFESSIONALS,
    getInitials: getInitials,
    pickAvatarColor: pickAvatarColor,
    getCitiesForState: getCitiesForState
  };
});
```

- [ ] **Step 4: Run tests, verify they pass**

```powershell
npm test
```

Expected: all 6 tests pass.

- [ ] **Step 5: Write failing tests for `filterProfessionals`**

Add `filterProfessionals` to the destructured `require` at the top of `test/core.test.js`:

```js
const {
  UF_LIST,
  PROFESSIONALS,
  getInitials,
  pickAvatarColor,
  getCitiesForState,
  filterProfessionals
} = require('../public/js/core.js');
```

Then append to the end of `test/core.test.js`:

```js
test('filterProfessionals with no filters returns the full list', () => {
  assert.equal(filterProfessionals(PROFESSIONALS, {}).length, 10);
});

test('filterProfessionals filters by uf', () => {
  const resultado = filterProfessionals(PROFESSIONALS, { uf: 'SP' });
  assert.equal(resultado.length, 2);
  assert.ok(resultado.every(p => p.uf === 'SP'));
});

test('filterProfessionals filters by genero', () => {
  const resultado = filterProfessionals(PROFESSIONALS, { genero: 'Não-binário' });
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].nome, 'Júlia Fernandes');
});

test('filterProfessionals matches free text against nome, especialidade, cidade and uf', () => {
  assert.equal(filterProfessionals(PROFESSIONALS, { text: 'psiquiatra' }).length, 2);
  assert.equal(filterProfessionals(PROFESSIONALS, { text: 'curitiba' }).length, 1);
  assert.equal(filterProfessionals(PROFESSIONALS, { text: 'mariana' }).length, 1);
});

test('filterProfessionals combines filters with AND', () => {
  const resultado = filterProfessionals(PROFESSIONALS, { uf: 'SP', text: 'neuro' });
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].nome, 'Ana Yumi Sato');
});
```

- [ ] **Step 6: Run tests, verify the new ones fail**

```powershell
npm test
```

Expected: the 5 new tests fail with `TypeError: filterProfessionals is not a function`.

- [ ] **Step 7: Add `filterProfessionals` to `core.js`**

Add this function above the `return` statement in `public/js/core.js`:

```js
  function filterProfessionals(lista, filtros) {
    filtros = filtros || {};
    const texto = (filtros.text || '').trim().toLowerCase();
    return lista.filter(function (p) {
      if (filtros.uf && p.uf !== filtros.uf) return false;
      if (filtros.cidade && p.cidade !== filtros.cidade) return false;
      if (filtros.genero && p.genero !== filtros.genero) return false;
      if (!texto) return true;
      const alvo = (p.nome + ' ' + p.especialidade + ' ' + p.cidade + ' ' + p.uf).toLowerCase();
      return alvo.indexOf(texto) !== -1;
    });
  }
```

And add `filterProfessionals: filterProfessionals` to the returned object.

- [ ] **Step 8: Run tests, verify they pass**

```powershell
npm test
```

Expected: all 11 tests pass.

- [ ] **Step 9: Write failing tests for hero frame math and color interpolation**

Add `computeFrameCount, frameIndexForProgress, interpolateColor` to the destructured
`require` at the top of `test/core.test.js`, then append:

```js
test('computeFrameCount samples at ~12fps and caps at 72 frames', () => {
  assert.equal(computeFrameCount(6), 72);
  assert.equal(computeFrameCount(4), 48);
});

test('computeFrameCount never returns less than 1', () => {
  assert.equal(computeFrameCount(0), 1);
});

test('frameIndexForProgress maps scroll progress to a frame index', () => {
  assert.equal(frameIndexForProgress(0, 72), 0);
  assert.equal(frameIndexForProgress(1, 72), 71);
  assert.equal(frameIndexForProgress(0.5, 72), 35);
});

test('interpolateColor blends from ciano to roxo', () => {
  assert.equal(interpolateColor('#6FCBDC', '#7D62AA', 0), 'rgb(111, 203, 220)');
  assert.equal(interpolateColor('#6FCBDC', '#7D62AA', 1), 'rgb(125, 98, 170)');
  assert.equal(interpolateColor('#6FCBDC', '#7D62AA', 0.5), 'rgb(118, 151, 195)');
});
```

- [ ] **Step 10: Run tests, verify the new ones fail**

```powershell
npm test
```

Expected: the 4 new tests fail with `TypeError: computeFrameCount is not a function` (and similarly for the other two).

- [ ] **Step 11: Add the hero/cross-fade math functions to `core.js`**

Add above the `return` statement:

```js
  function computeFrameCount(durationSeconds) {
    const fps = 12;
    const maxFrames = 72;
    return Math.max(1, Math.min(maxFrames, Math.round(durationSeconds * fps)));
  }

  function frameIndexForProgress(progress, totalFrames) {
    const clamped = Math.min(1, Math.max(0, progress));
    return Math.floor(clamped * (totalFrames - 1));
  }

  function hexToRgb(hex) {
    const partes = hex.replace('#', '').match(/.{2}/g);
    return partes.map(function (h) { return parseInt(h, 16); });
  }

  function interpolateColor(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const clamped = Math.min(1, Math.max(0, t));
    const rgb = a.map(function (c, i) { return Math.round(c + (b[i] - c) * clamped); });
    return 'rgb(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ')';
  }
```

And add `computeFrameCount`, `frameIndexForProgress`, `hexToRgb`, `interpolateColor`
to the returned object.

- [ ] **Step 12: Run tests, verify all pass**

```powershell
npm test
```

Expected: all 15 tests pass.

- [ ] **Step 13: Commit**

```powershell
git add public/js/core.js test/core.test.js
git commit -m "Add core.js with directory dataset, filter logic, and hero math (TDD)"
```

---

### Task 3: Hero frame extraction + loading screen wiring

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Add the hidden `<video>` element**

Inside `<div class="hero-sticky">`, before `<canvas id="hero-canvas">`, add:

```html
<video id="hero-video" src="assets/hero-video.mp4" preload="auto" muted playsinline></video>
```

Add to `<style>`:

```css
#hero-video { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
```

- [ ] **Step 2: Write the frame extraction script**

Replace the placeholder `<script>// App logic added in later tasks</script>` at the
end of `<body>` with:

```html
<script>
(function () {
  const heroVideo = document.getElementById('hero-video');
  const heroCanvas = document.getElementById('hero-canvas');
  const ctx = heroCanvas.getContext('2d');
  const loadingEl = document.getElementById('loading');
  const loadingBarFill = document.getElementById('loading-bar-fill');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FRAME_WIDTH = 960;

  const frames = [];

  function setCanvasSize() {
    heroCanvas.width = window.innerWidth;
    heroCanvas.height = window.innerHeight;
  }

  function drawFrame(index) {
    const bitmap = frames[index];
    if (!bitmap) return;
    setCanvasSize();
    const canvasRatio = heroCanvas.width / heroCanvas.height;
    const bitmapRatio = bitmap.width / bitmap.height;
    let drawWidth, drawHeight, dx, dy;
    if (canvasRatio > bitmapRatio) {
      drawWidth = heroCanvas.width;
      drawHeight = drawWidth / bitmapRatio;
      dx = 0;
      dy = (heroCanvas.height - drawHeight) / 2;
    } else {
      drawHeight = heroCanvas.height;
      drawWidth = drawHeight * bitmapRatio;
      dx = (heroCanvas.width - drawWidth) / 2;
      dy = 0;
    }
    ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    ctx.drawImage(bitmap, dx, dy, drawWidth, drawHeight);
  }

  function extractFrame(time, targetWidth) {
    return new Promise(function (resolve) {
      function capture() {
        const scale = targetWidth / heroVideo.videoWidth;
        const w = targetWidth;
        const h = Math.round(heroVideo.videoHeight * scale);
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        off.getContext('2d').drawImage(heroVideo, 0, 0, w, h);
        createImageBitmap(off).then(resolve);
      }
      if (Math.abs(heroVideo.currentTime - time) < 0.01) {
        capture();
        return;
      }
      function onSeeked() {
        heroVideo.removeEventListener('seeked', onSeeked);
        capture();
      }
      heroVideo.addEventListener('seeked', onSeeked);
      heroVideo.currentTime = time;
    });
  }

  async function extractAllFrames() {
    const totalFrames = prefersReducedMotion ? 1 : PUFCore.computeFrameCount(heroVideo.duration);
    for (let i = 0; i < totalFrames; i++) {
      const time = prefersReducedMotion
        ? Math.max(0, heroVideo.duration - 0.05)
        : Math.min(i / 12, heroVideo.duration - 0.01);
      const bitmap = await extractFrame(Math.max(0, time), FRAME_WIDTH);
      frames.push(bitmap);
      loadingBarFill.style.width = Math.round(((i + 1) / totalFrames) * 100) + '%';
    }
    drawFrame(0);
    finishLoading();
    window.PUF_FRAMES = frames;
    window.dispatchEvent(new CustomEvent('puf:frames-ready', { detail: { totalFrames: frames.length } }));
  }

  function finishLoading() {
    loadingEl.style.transition = 'opacity 0.8s ease';
    loadingEl.style.opacity = '0';
    setTimeout(function () { loadingEl.style.display = 'none'; }, 800);
  }

  heroVideo.addEventListener('loadedmetadata', extractAllFrames);

  window.PUF_drawFrame = drawFrame;
})();
</script>
```

- [ ] **Step 3: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000`. Expected:
- Loading bar fills from 0% to 100% (visible progress over a second or two).
- After reaching 100%, the loading screen fades out over 0.8s and disappears.
- The hero canvas shows the first frame of `hero-video.mp4`, scaled to cover the
  viewport (no letterboxing — content is cropped, not squeezed).
- No console errors.

- [ ] **Step 4: Verify reduced-motion path**

In Chrome DevTools: Cmd/Ctrl+Shift+P → "Show Rendering" → set "Emulate CSS media
feature prefers-reduced-motion" to `reduce`. Reload the page. Expected:
- Loading bar jumps to 100% almost immediately (only 1 frame extracted).
- The hero canvas shows the **last** frame of the video (not the first).

Turn the emulation back to "No emulation" afterwards.

- [ ] **Step 5: Commit**

```powershell
git add public/index.html
git commit -m "Add hero frame extraction and loading screen wiring"
```

---

### Task 4: Hero pin/scrub, text overlays, final CTA reveal, scroll progress bar

**Files:**
- Modify: `public/js/core.js`
- Modify: `test/core.test.js`
- Modify: `public/index.html`

- [ ] **Step 1: Fix `.hero-sticky` CSS so GSAP can pin it**

GSAP's ScrollTrigger `pin` option manages fixing the element itself — having
`position: sticky` on the same element fights with it. In `<style>`, change:

```css
.hero-sticky { position: sticky; top: 0; width: 100%; height: 100vh; overflow: hidden; }
```

to:

```css
.hero-sticky { position: relative; width: 100%; height: 100vh; overflow: hidden; }
```

Also add `.hero-final.visible { pointer-events: auto; }` and a `will-change` hint
to the overlays:

```css
.hero-overlay { /* ...existing properties... */ will-change: opacity, transform; }
.hero-final.visible { pointer-events: auto; }
```

(Add `will-change: opacity, transform;` as a new line inside the existing
`.hero-overlay` rule — don't duplicate the rule.)

- [ ] **Step 2: Write failing tests for `overlayOpacity`**

Add `overlayOpacity` to the destructured `require` at the top of
`test/core.test.js`, then append:

```js
test('overlayOpacity is 0 before the start of its range', () => {
  assert.equal(overlayOpacity(0.05, 0.10, 0.32), 0);
});

test('overlayOpacity fades in across the first 15% of the range', () => {
  const fade = (0.32 - 0.10) * 0.15;
  assert.equal(overlayOpacity(0.10, 0.10, 0.32), 0);
  assert.ok(Math.abs(overlayOpacity(0.10 + fade / 2, 0.10, 0.32) - 0.5) < 0.001);
  assert.equal(overlayOpacity(0.10 + fade, 0.10, 0.32), 1);
});

test('overlayOpacity stays at 1 in the middle and fades out to 0 at the end', () => {
  assert.equal(overlayOpacity(0.20, 0.10, 0.32), 1);
  assert.equal(overlayOpacity(0.32, 0.10, 0.32), 0);
});

test('overlayOpacity with hold stays at 1 after fading in, including at progress 1', () => {
  assert.equal(overlayOpacity(0.78, 0.78, 1.0, { hold: true }), 0);
  assert.equal(overlayOpacity(1, 0.78, 1.0, { hold: true }), 1);
});
```

- [ ] **Step 3: Run tests, verify the new ones fail**

```powershell
npm test
```

Expected: the 4 new tests fail with `TypeError: overlayOpacity is not a function`.

- [ ] **Step 4: Add `overlayOpacity` to `core.js`**

Add above the `return` statement:

```js
  function overlayOpacity(progress, start, end, opts) {
    opts = opts || {};
    const fade = typeof opts.fade === 'number' ? opts.fade : (end - start) * 0.15;
    if (progress <= start) return 0;
    if (progress < start + fade) return (progress - start) / fade;
    if (opts.hold) return 1;
    if (progress <= end - fade) return 1;
    if (progress < end) return (end - progress) / fade;
    return 0;
  }
```

And add `overlayOpacity: overlayOpacity` to the returned object.

- [ ] **Step 5: Run tests, verify all pass**

```powershell
npm test
```

Expected: all 19 tests pass.

- [ ] **Step 6: Wire up the hero pin/scrub ScrollTrigger and overlays**

In the inline `<script>` block, after the IIFE that extracts frames (keep that
IIFE intact — it sets `window.PUF_FRAMES`, `window.PUF_drawFrame`, and dispatches
`puf:frames-ready`), add:

```html
<script>
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupHeroScrub() {
    if (prefersReducedMotion) return;

    const totalFrames = window.PUF_FRAMES.length;
    const line1 = document.querySelector('.hero-line1');
    const line2 = document.querySelector('.hero-line2');
    const final = document.querySelector('.hero-final');
    let currentFrame = -1;

    ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom bottom',
      pin: '.hero-sticky',
      scrub: true,
      onUpdate: function (self) {
        const progress = self.progress;

        const frameIndex = PUFCore.frameIndexForProgress(progress, totalFrames);
        if (frameIndex !== currentFrame) {
          currentFrame = frameIndex;
          window.PUF_drawFrame(frameIndex);
        }

        const op1 = PUFCore.overlayOpacity(progress, 0.10, 0.32);
        const op2 = PUFCore.overlayOpacity(progress, 0.38, 0.62);
        const opFinal = PUFCore.overlayOpacity(progress, 0.78, 1.0, { hold: true });

        line1.style.opacity = op1;
        line1.style.transform = 'translateY(' + (20 * (1 - op1)) + 'px)';

        line2.style.opacity = op2;
        line2.style.transform = 'translateY(' + (20 * (1 - op2)) + 'px)';

        final.style.opacity = opFinal;
        final.classList.toggle('visible', opFinal > 0.5);
      }
    });

    window.addEventListener('resize', function () {
      if (currentFrame >= 0) window.PUF_drawFrame(currentFrame);
    });
  }

  function setupScrollProgressBar() {
    const fill = document.getElementById('scroll-progress-fill');
    ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: function (self) {
        fill.style.height = (self.progress * 100) + '%';
      }
    });
  }

  window.addEventListener('puf:frames-ready', setupHeroScrub);
  setupScrollProgressBar();
})();
</script>
```

This is a second `<script>` block placed right after the frame-extraction one
(both run inline, in document order, sharing the global `PUFCore` and `window.PUF_*` values).

- [ ] **Step 7: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000` and scroll slowly through the hero (first 400vh).
Expected:
- The canvas frame updates smoothly as you scroll, tracking scroll position
  (scrolling up plays it backwards).
- Around 10–32% of the hero's scroll range, "Faça uma pausa" fades in (sliding up
  slightly) then fades out.
- Around 38–62%, "Cuide de sua saúde mental" fades in then fades out.
- From ~78% to the end of the hero's scroll range, the final block (paragraph +
  both CTA buttons) fades in and **stays visible** until the pin releases.
- The thin vertical bar on the right edge fills from top to bottom as you scroll
  through the *entire* page (not just the hero).
- Clicking "Quero conversar" / "Sou profissional" smooth-scrolls to the Diretório
  / Cadastro sections (this works already via `href="#diretorio"` /
  `href="#cadastro"` + `scroll-behavior: smooth` from Task 1 — no extra JS needed).
- Resizing the window while scrolled into the hero keeps the current frame
  correctly scaled (no stretching).

- [ ] **Step 8: Commit**

```powershell
git add public/js/core.js test/core.test.js public/index.html
git commit -m "Add hero scroll-driven scrub, text overlays, and scroll progress bar"
```

---

### Task 5: Entry animations for Seções 2 (Alunos) and 3 (Profissionais)

The two-column layouts already exist from Task 1. This task adds the fade + slight
slide-up reveal as each section enters the viewport.

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Add the section-reveal script**

Add a new `<script>` block after the one from Task 4:

```html
<script>
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  ['#alunos', '#profissionais'].forEach(function (sectionId) {
    const section = document.querySelector(sectionId);
    const children = section.querySelectorAll('.section-grid > *');
    gsap.fromTo(children, { opacity: 0, y: 40 }, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      stagger: 0.15,
      scrollTrigger: {
        trigger: section,
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      }
    });
  });
})();
</script>
```

When `prefers-reduced-motion: reduce` is set, this script does nothing — the
elements keep their default (visible, untransformed) state from the base CSS, so
content is fully visible immediately.

- [ ] **Step 2: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000`, scroll down past the hero. Expected:
- As Seção 2 (ciano, "Você não está sozinho") enters the viewport, the text block
  fades in and slides up slightly, followed shortly by the illustration.
- Scrolling back up reverses the animation (fades out as it leaves the viewport).
- Same behavior for Seção 3 ("Faça parte da rede").
- With `prefers-reduced-motion: reduce` emulated in DevTools, both sections are
  fully visible immediately on scroll, with no fade/slide.

- [ ] **Step 3: Commit**

```powershell
git add public/index.html
git commit -m "Add fade/slide-up entry animations for Alunos and Profissionais sections"
```

---

### Task 6: Seção 3 — background color transition + illustration cross-fade

Uses `interpolateColor` from `core.js` (Task 2). The reduced-motion fallback for
this section is implemented later, in Task 10.

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Switch `#profissionais` to `background-color` so JS can override it**

In the Seção 3 markup, change:

```html
<section id="profissionais" class="section" style="background: var(--ciano);">
```

to:

```html
<section id="profissionais" class="section" style="background-color: var(--ciano);">
```

- [ ] **Step 2: Add the color transition + cross-fade script**

Add a new `<script>` block after the Task 5 script:

```html
<script>
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const section = document.getElementById('profissionais');
  const crossFadeTop = section.querySelector('.cross-fade-top');

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: function (self) {
      const t = self.progress;
      section.style.backgroundColor = PUFCore.interpolateColor('#6FCBDC', '#7D62AA', t);
      crossFadeTop.style.opacity = 1 - t;
    }
  });
})();
</script>
```

- [ ] **Step 3: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000`, scroll into Seção 3 ("Faça parte da rede"). Expected:
- As the section scrolls from entering the top of the viewport to leaving it, the
  background smoothly shifts from ciano (`#6FCBDC`) to roxo (`#7D62AA`).
- The illustration on top (`ilustracao-ciano.png`) fades out in sync, revealing
  `ilustracao-roxo.png` underneath — the man's shirt and the speech bubbles change
  color together with the background, with no jump/misalignment.
- Scrolling back up reverses the transition smoothly (it's `scrub: true`, fully
  tied to scroll position).

- [ ] **Step 4: Commit**

```powershell
git add public/index.html
git commit -m "Add background color transition and illustration cross-fade for Profissionais section"
```

---

### Task 7: Decorative rotating blobs layer

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Add a smooth opacity transition to `#blobs`**

In `<style>`, update the `#blobs` rule to include a transition:

```css
#blobs { position: fixed; inset: 0; pointer-events: none; z-index: 1; opacity: 0; transition: opacity 0.6s ease; }
```

- [ ] **Step 2: Add the blobs visibility + rotation + fade-out script**

Add a new `<script>` block after the Task 6 script:

```html
<script>
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const blobsEl = document.getElementById('blobs');

  // Visible from Seção 2 (Alunos) onward, hidden during the hero.
  ScrollTrigger.create({
    trigger: '#alunos',
    start: 'top bottom',
    onEnter: function () { blobsEl.style.opacity = '1'; },
    onLeaveBack: function () { blobsEl.style.opacity = '0'; }
  });

  // Fade out entering Seção 5 (Cadastro), for a clean orange close.
  ScrollTrigger.create({
    trigger: '#cadastro',
    start: 'top center',
    onEnter: function () { blobsEl.style.opacity = '0'; },
    onLeaveBack: function () { blobsEl.style.opacity = '1'; }
  });

  if (prefersReducedMotion) return;

  const blobs = {
    azul: document.querySelector('.blob-azul'),
    laranja: document.querySelector('.blob-laranja'),
    verde: document.querySelector('.blob-verde'),
    roxo: document.querySelector('.blob-roxo')
  };

  ScrollTrigger.create({
    trigger: '#alunos',
    endTrigger: '#cadastro',
    start: 'top bottom',
    end: 'top top',
    scrub: true,
    onUpdate: function (self) {
      const t = self.progress;
      blobs.azul.style.transform = 'rotate(' + (t * 120) + 'deg)';
      blobs.laranja.style.transform = 'rotate(' + (t * -90) + 'deg)';
      blobs.verde.style.transform = 'rotate(' + (t * 200) + 'deg)';
      blobs.roxo.style.transform = 'rotate(' + (t * -150) + 'deg)';
    }
  });
})();
</script>
```

- [ ] **Step 3: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000`. Expected:
- During the hero, no blobs are visible.
- As soon as Seção 2 starts entering the viewport, the 4 corner blobs fade in.
- Scrolling from Seção 2 through Seção 4, each blob rotates continuously, at
  different speeds/directions, tied to scroll position (scrolling up reverses
  rotation).
- As Seção 5 (laranja, Cadastro) enters the viewport, the blobs fade out and stay
  hidden through the footer.
- Scrolling back up from the footer fades the blobs back in, still rotated
  appropriately for that scroll position.
- With `prefers-reduced-motion: reduce` emulated: blobs fade in/out at the same
  points, but never rotate (stay at their initial orientation).

- [ ] **Step 4: Commit**

```powershell
git add public/index.html
git commit -m "Add rotating decorative blobs layer with fade-out before Cadastro"
```

---

### Task 8: Diretório — render professional cards and profile modal

This task renders the full dataset (no filtering yet — that's Task 9) and wires
up the profile modal.

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Add modal accessibility attributes and a little CSS**

In the `#prof-modal` markup, add `role="dialog" aria-modal="true"`:

```html
<div id="prof-modal" class="modal" hidden role="dialog" aria-modal="true">
  <div class="modal-content">
    <button id="modal-fechar" class="modal-fechar" aria-label="Fechar">×</button>
    <div id="modal-body"></div>
  </div>
</div>
```

Add to `<style>`:

```css
#modal-body { display: flex; flex-direction: column; }
#modal-body h3 { margin-bottom: 0.75rem; }
#modal-body p { margin-bottom: 0.5rem; }
#modal-body .btn { margin-top: 1rem; align-self: flex-start; }
```

- [ ] **Step 2: Add the rendering + modal script**

Add a new `<script>` block after the Task 7 script:

```html
<script>
(function () {
  const list = document.getElementById('prof-list');
  const modal = document.getElementById('prof-modal');
  const modalBody = document.getElementById('modal-body');
  const modalFechar = document.getElementById('modal-fechar');

  // Per-color text picks so avatar initials stay readable (roxo/magenta need
  // off-white text; the rest are light enough for preto).
  const AVATAR_TEXT_COLORS = {
    '#F68F51': '#111111',
    '#3FAE49': '#111111',
    '#6FCBDC': '#111111',
    '#EE5081': '#111111',
    '#F7D95D': '#111111',
    '#E6463B': '#111111',
    '#7D62AA': '#F5F5F5',
    '#992372': '#F5F5F5'
  };

  function avatarStyle(index) {
    const bg = PUFCore.pickAvatarColor(index);
    return 'background:' + bg + '; color:' + AVATAR_TEXT_COLORS[bg];
  }

  let lastFocused = null;

  function renderCard(p) {
    const index = PUFCore.PROFESSIONALS.indexOf(p);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'prof-card';
    btn.innerHTML =
      '<span class="prof-avatar" style="' + avatarStyle(index) + '">' + PUFCore.getInitials(p.nome) + '</span>' +
      '<span class="prof-info"><strong>' + p.nome + '</strong>' + p.cidade + ', ' + p.uf + ' · ' + p.genero + '</span>' +
      '<span class="prof-arrow" aria-hidden="true">→</span>';
    btn.addEventListener('click', function () { openModal(p); });
    return btn;
  }

  function render(lista) {
    list.innerHTML = '';
    if (lista.length === 0) {
      const vazio = document.createElement('p');
      vazio.textContent = 'Nenhum profissional encontrado com esses filtros.';
      list.appendChild(vazio);
      return;
    }
    lista.forEach(function (p) { list.appendChild(renderCard(p)); });
  }

  function openModal(p) {
    const index = PUFCore.PROFESSIONALS.indexOf(p);
    lastFocused = document.activeElement;
    modalBody.innerHTML =
      '<span class="prof-avatar" style="' + avatarStyle(index) + '; width:72px; height:72px; font-size:1.5rem; margin-bottom:1rem;">' + PUFCore.getInitials(p.nome) + '</span>' +
      '<h3 id="modal-titulo">' + p.nome + '</h3>' +
      '<p><strong>Registro:</strong> ' + p.registro + '</p>' +
      '<p><strong>Especialidade:</strong> ' + p.especialidade + '</p>' +
      '<p><strong>Cidade:</strong> ' + p.cidade + ', ' + p.uf + '</p>' +
      '<p><strong>Modalidade:</strong> ' + p.modalidade + '</p>' +
      '<p><strong>Telefone:</strong> ' + p.telefone + '</p>' +
      '<p><strong>Email:</strong> ' + p.email + '</p>' +
      '<button type="button" class="btn btn-outline" id="modal-voltar">Voltar</button>';
    modal.setAttribute('aria-labelledby', 'modal-titulo');
    modal.hidden = false;
    modalFechar.focus();
    document.getElementById('modal-voltar').addEventListener('click', closeModal);
  }

  function closeModal() {
    modal.hidden = true;
    if (lastFocused) lastFocused.focus();
  }

  modalFechar.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  render(PUFCore.PROFESSIONALS);

  window.PUF_renderDiretorio = render;
})();
</script>
```

`window.PUF_renderDiretorio` is exposed so Task 9 can re-render the list when
filters change, without duplicating the rendering code.

- [ ] **Step 3: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000`, scroll to "Encontre quem pode te ajudar". Expected:
- The magenta card lists all 10 fictional professionals, each with a colored
  initials avatar, name, "Cidade, UF · Gênero" line, and an arrow.
- Clicking a card opens a centered modal with avatar, name, registro (CRP/CRM),
  especialidade, cidade/UF, modalidade, telefone, email, and a "Voltar" button.
- Clicking "Voltar", the × button, the dark backdrop, or pressing Escape closes
  the modal and returns focus to the card that opened it.

- [ ] **Step 4: Commit**

```powershell
git add public/index.html
git commit -m "Render professional directory cards and profile modal"
```

---

### Task 9: Diretório — search and filter wiring

This task wires up `#busca-input`, the UF grid, the cidade/gênero selects, the
"Filtro" toggle, and "Limpar", re-rendering `#prof-list` via
`window.PUF_renderDiretorio` (added in Task 8) on every change.

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Add the filter-wiring script**

Add a new `<script>` block right after the Task 8 script:

```html
<script>
(function () {
  const buscaInput = document.getElementById('busca-input');
  const filtroToggle = document.getElementById('filtro-toggle');
  const filtroPainel = document.getElementById('filtro-painel');
  const ufGrid = document.getElementById('uf-grid');
  const cidadeSelect = document.getElementById('cidade-select');
  const generoSelect = document.getElementById('genero-select');
  const limparBtn = document.getElementById('limpar-filtros');

  const filtros = { text: '', uf: '', cidade: '', genero: '' };

  PUFCore.UF_LIST.forEach(function (uf) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = uf;
    btn.addEventListener('click', function () {
      const jaAtivo = btn.classList.contains('active');
      const ativoAnterior = ufGrid.querySelector('button.active');
      if (ativoAnterior) ativoAnterior.classList.remove('active');
      filtros.uf = jaAtivo ? '' : uf;
      if (!jaAtivo) btn.classList.add('active');
      filtros.cidade = '';
      atualizarCidades();
      aplicarFiltros();
    });
    ufGrid.appendChild(btn);
  });

  function atualizarCidades() {
    const cidades = PUFCore.getCitiesForState(filtros.uf);
    cidadeSelect.innerHTML = '<option value="">Todas</option>';
    cidades.forEach(function (cidade) {
      const opt = document.createElement('option');
      opt.value = cidade;
      opt.textContent = cidade;
      cidadeSelect.appendChild(opt);
    });
    cidadeSelect.value = filtros.cidade;
  }

  function aplicarFiltros() {
    window.PUF_renderDiretorio(PUFCore.filterProfessionals(PUFCore.PROFESSIONALS, filtros));
  }

  filtroToggle.addEventListener('click', function () {
    filtroPainel.hidden = !filtroPainel.hidden;
  });

  buscaInput.addEventListener('input', function () {
    filtros.text = buscaInput.value;
    aplicarFiltros();
  });

  cidadeSelect.addEventListener('change', function () {
    filtros.cidade = cidadeSelect.value;
    aplicarFiltros();
  });

  generoSelect.addEventListener('change', function () {
    filtros.genero = generoSelect.value;
    aplicarFiltros();
  });

  limparBtn.addEventListener('click', function () {
    filtros.text = '';
    filtros.uf = '';
    filtros.cidade = '';
    filtros.genero = '';
    buscaInput.value = '';
    generoSelect.value = '';
    const ativo = ufGrid.querySelector('button.active');
    if (ativo) ativo.classList.remove('active');
    atualizarCidades();
    aplicarFiltros();
  });

  atualizarCidades();
})();
</script>
```

- [ ] **Step 2: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000`, scroll to the diretório. Expected:
- Clicking "Filtro" shows/hides the filter panel (UF grid, cidade, gênero, Limpar).
- Typing in the search box filters the list live by name, especialidade,
  cidade, or UF (e.g., typing "psiquiatra" leaves only psychiatrists).
- Clicking a UF button highlights it and filters the list to that state;
  clicking it again deselects and shows all states again.
- Selecting a UF repopulates "Cidade" with only that state's cities; changing
  UF resets "Cidade" back to "Todas".
- Selecting a "Gênero" filters accordingly.
- Combining filters (e.g., UF + gênero + search text) narrows results
  correctly, and an empty result set shows "Nenhum profissional encontrado
  com esses filtros."
- "Limpar" resets the search box, UF selection, cidade, and gênero, and shows
  all 10 professionals again.

- [ ] **Step 3: Commit**

```powershell
git add public/index.html
git commit -m "Wire up directory search and filter controls"
```

---

### Task 10: Cadastro form wiring and footer verification

This task populates the "Estado" dropdown in the Cadastro form and wires the
front-end-only simulated submission. The footer markup and styles were already
added in Task 1 — this task verifies them.

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Add the cadastro form script**

Add a new `<script>` block right after the Task 9 script:

```html
<script>
(function () {
  const estadoSelect = document.getElementById('cadastro-estado');
  PUFCore.UF_LIST.forEach(function (uf) {
    const opt = document.createElement('option');
    opt.value = uf;
    opt.textContent = uf;
    estadoSelect.appendChild(opt);
  });

  const form = document.getElementById('cadastro-form');
  const sucesso = document.getElementById('cadastro-sucesso');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.reset();
    form.hidden = true;
    sucesso.hidden = false;
  });
})();
</script>
```

- [ ] **Step 2: Verify in the browser**

```powershell
node server.js
```

Open `http://localhost:3000`, scroll to "Cadastre-se como profissional". Expected:
- The "Estado" dropdown lists all 27 UFs (in addition to "Selecione").
- Filling all required fields and clicking "Enviar cadastro" hides the form
  and shows the black success box: "Cadastro recebido! Em breve nossa equipe
  entra em contato." in yellow.
- Leaving a required field empty and submitting shows the browser's native
  validation message and does not hide the form.
- Scroll to the very bottom: the black footer shows "Pegue um fôlego" in
  orange, "© 2026 Pegue um fôlego" in off-white, and "Em crise? Ligue 188 —
  CVV (24h, gratuito)" in bold yellow.

- [ ] **Step 3: Commit**

```powershell
git add public/index.html
git commit -m "Wire up cadastro form submission and verify footer"
```

---

### Task 11: Comprehensive `prefers-reduced-motion` support

This task closes the two gaps left by earlier tasks:
- Task 4's `setupHeroScrub` returns early under reduced motion, leaving the
  hero pinned at 400vh with all three overlays stuck at `opacity: 0`.
- Task 6 returns early under reduced motion with no fallback for the
  ciano→roxo transition or the illustration cross-fade.

Task 7's blob fade-in/fade-out (not the rotation) already runs unconditionally,
so it needs no changes — only verification.

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Add the reduced-motion hero layout**

Add to the end of `<style>`:

```css
@media (prefers-reduced-motion: reduce) {
  #hero {
    height: auto;
    padding: 4rem 1.5rem;
    display: flex;
    justify-content: center;
  }
  .hero-sticky {
    position: relative;
    height: auto;
    width: 100%;
    max-width: 700px;
    overflow: visible;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2rem;
  }
  #hero-canvas {
    position: relative;
    inset: auto;
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
    border-radius: 16px;
  }
  .hero-overlay {
    position: relative;
    inset: auto;
    opacity: 0;
    transform: translateY(12px);
    pointer-events: auto;
    animation: puf-fade-in 0.8s ease forwards;
  }
  .hero-line1 { animation-delay: 0.1s; }
  .hero-line2 { animation-delay: 0.35s; }
  .hero-final { animation-delay: 0.6s; }

  @keyframes puf-fade-in {
    to { opacity: 1; transform: translateY(0); }
  }
}
```

This turns the hero into a normal stacked block (canvas, then the three text
blocks) that fades in once on load — no pin, no scrub, no scroll-driven
opacity. Because `.hero-overlay` already has `opacity: 0` as its base style
(used by the scrub system), the reduced-motion rule above only needs to add the
`animation` that brings it to `opacity: 1`.

- [ ] **Step 2: Make the canvas size itself from its rendered box**

The hero canvas now renders at different sizes depending on motion preference
(full viewport vs. a `max-width: 700px` box), so `setCanvasSize` must measure
the actual element instead of assuming it fills the viewport.

In the Task 3 frame-extraction script, change:

```js
  function setCanvasSize() {
    heroCanvas.width = window.innerWidth;
    heroCanvas.height = window.innerHeight;
  }
```

to:

```js
  function setCanvasSize() {
    const rect = heroCanvas.getBoundingClientRect();
    heroCanvas.width = rect.width;
    heroCanvas.height = rect.height;
  }
```

Then, in the same script, change:

```js
  heroVideo.addEventListener('loadedmetadata', extractAllFrames);

  window.PUF_drawFrame = drawFrame;
```

to:

```js
  heroVideo.addEventListener('loadedmetadata', extractAllFrames);

  if (prefersReducedMotion) {
    window.addEventListener('resize', function () { drawFrame(0); });
  }

  window.PUF_drawFrame = drawFrame;
```

This keeps the static last-frame image correctly cropped/centered if the
viewport is resized or rotated.

- [ ] **Step 3: Add the Seção 3 reduced-motion fallback**

In the Task 6 script, replace:

```js
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const section = document.getElementById('profissionais');
  const crossFadeTop = section.querySelector('.cross-fade-top');

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: function (self) {
      const t = self.progress;
      section.style.backgroundColor = PUFCore.interpolateColor('#6FCBDC', '#7D62AA', t);
      crossFadeTop.style.opacity = 1 - t;
    }
  });
})();
```

with:

```js
(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('profissionais');
  const crossFadeTop = section.querySelector('.cross-fade-top');

  if (prefersReducedMotion) {
    section.style.transition = 'background-color 0.8s ease';
    crossFadeTop.style.transition = 'opacity 0.8s ease';

    ScrollTrigger.create({
      trigger: section,
      start: 'top 60%',
      onEnter: function () {
        section.style.backgroundColor = '#7D62AA';
        crossFadeTop.style.opacity = '0';
      },
      onLeaveBack: function () {
        section.style.backgroundColor = '#6FCBDC';
        crossFadeTop.style.opacity = '1';
      }
    });
    return;
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: function (self) {
      const t = self.progress;
      section.style.backgroundColor = PUFCore.interpolateColor('#6FCBDC', '#7D62AA', t);
      crossFadeTop.style.opacity = 1 - t;
    }
  });
})();
```

Under reduced motion, instead of a scroll-scrubbed gradient, the background
flips from ciano to roxo (and the illustration swaps) once, with a smooth CSS
transition, when the section reaches 60% of the viewport height — and reverses
the same way when scrolling back up.

- [ ] **Step 4: Verify the full reduced-motion experience**

```powershell
node server.js
```

In Chrome DevTools: Cmd/Ctrl+Shift+P → "Show Rendering" → set "Emulate CSS
media feature prefers-reduced-motion" to `reduce`. Reload `http://localhost:3000`
from the top. Expected:

- **Hero:** no pin, no 400vh scroll track. The hero is a normal-height block
  showing (top to bottom): a static image (the last frame of the video, cover-fit
  into a ~16:9 box), then "Faça uma pausa", then "Cuide de sua saúde mental",
  then the final paragraph with both CTA buttons — all visible and faded in
  shortly after load. Both "Quero conversar" and "Sou profissional" are
  clickable immediately.
- **Seção 2 / Seção 3:** content is visible immediately on scroll (no fade/slide,
  per Task 5's existing reduced-motion behavior).
- **Seção 3 background:** stays ciano until the section is about 60% into the
  viewport, then smoothly fades to roxo over ~0.8s as `ilustracao-ciano.png`
  fades out to reveal `ilustracao-roxo.png`. Scrolling back up reverses it.
- **Blobs:** still fade in entering Seção 2 and fade out entering Seção 5
  (Task 7's existing behavior), but never rotate.
- Resize the browser window (or toggle device toolbar): the static hero image
  stays correctly cropped/centered with no distortion.

Turn the emulation back to "No emulation", reload, and spot-check that the
normal (non-reduced) hero pin/scrub, Seção 3 scrub transition, and blob rotation
from earlier tasks still work.

- [ ] **Step 5: Commit**

```powershell
git add public/index.html
git commit -m "Add full prefers-reduced-motion support for hero and Profissionais section"
```

---

### Task 12: Mobile responsive pass and final polish

The site is accessed primarily via QR code on phones, so this task tightens up
the few spots that don't already adapt at the existing 860px breakpoint:
the loading title, the directory's UF grid and paddings, the profile cards,
the modal, the footer, and the corner blobs. It also fixes a stacking-order
issue with the decorative blobs that the spec calls for (Section 7): they
should sit *above each section's background color but below its content*,
which matters most on the narrower viewports this task targets.

**Files:**
- Modify: `public/index.html`

- [ ] **Step 1: Make the loading title responsive**

In `<style>`, change:

```css
#loading-title { color: var(--laranja); font-size: 48px; text-align: center; }
```

to:

```css
#loading-title { color: var(--laranja); font-size: clamp(1.75rem, 8vw, 3rem); text-align: center; }
```

This prevents "Pegue um fôlego" from overflowing or wrapping awkwardly on
narrow screens.

- [ ] **Step 2: Extend the mobile breakpoint**

In `<style>`, change:

```css
@media (max-width: 860px) {
  .section-grid { grid-template-columns: 1fr; gap: 2rem; }
  .section { padding: 4rem 1.25rem; }
}
```

to:

```css
@media (max-width: 860px) {
  .section-grid { grid-template-columns: 1fr; gap: 2rem; }
  .section { padding: 4rem 1.25rem; }
  .diretorio-card { padding: 1.5rem; }
  #filtro-painel { padding: 1rem; }
  .uf-grid { grid-template-columns: repeat(6, 1fr); }
  .prof-info { min-width: 0; }
  .modal-content { padding: 1.5rem; }
  .footer { justify-content: center; text-align: center; }
  .blob { width: 130px; }
}
```

- `.uf-grid` drops from 9 to 6 columns so the 27 UF buttons stay tappable
  (5 rows of 6, last row of 3) instead of shrinking to ~16px squares.
- `.prof-info { min-width: 0; }` lets the name/cidade/UF text wrap inside the
  flex card instead of forcing the card wider than the screen.
- `.modal-content`, `.diretorio-card`, and `#filtro-painel` get smaller padding
  so more content fits on a ~320–400px-wide screen.
- `.footer` centers its three items instead of spreading them to the edges,
  which looks awkward once they wrap to separate lines.
- `.blob { width: 130px; }` shrinks the corner decorations so they don't
  dominate a small viewport.

- [ ] **Step 3: Fix blob stacking order (above background, below content)**

`#blobs` has `z-index: 1`, but `.section-grid` and the Diretório/Cadastro
content wrappers have no `z-index`, so the blobs currently paint on top of
*everything*, including section text and illustrations — not just the section
background colors as the spec requires (Section 7: "z-index abaixo do conteúdo
das seções e acima do background delas").

In `<style>`, change:

```css
.section-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}
```

to:

```css
.section-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  position: relative;
  z-index: 2;
}
```

Then, in the Diretório markup, change:

```html
<section id="diretorio" class="section" style="background: var(--roxo); display: block;">
  <div style="max-width: 1100px; margin: 0 auto; width: 100%;">
```

to:

```html
<section id="diretorio" class="section" style="background: var(--roxo); display: block;">
  <div style="max-width: 1100px; margin: 0 auto; width: 100%; position: relative; z-index: 2;">
```

And in the Cadastro markup, change:

```html
<section id="cadastro" class="section" style="background: var(--laranja); display: block;">
  <div style="max-width: 640px; margin: 0 auto; width: 100%;">
```

to:

```html
<section id="cadastro" class="section" style="background: var(--laranja); display: block;">
  <div style="max-width: 640px; margin: 0 auto; width: 100%; position: relative; z-index: 2;">
```

Because `.section` itself stays at `position: relative` with no `z-index`
(`auto`), its background color still paints below `#blobs` (`z-index: 1`),
while its content (now `z-index: 2`) paints above the blobs.

- [ ] **Step 4: Verify across phone and tablet widths**

```powershell
node server.js
```

Open `http://localhost:3000` in Chrome, open DevTools, and toggle the device
toolbar (Ctrl+Shift+M). Test at **375px** (phone) and **768px** (tablet) widths,
scrolling through the whole page at each. Expected:

- No horizontal scrollbar appears at any width or scroll position.
- Loading screen: title fits on one or two lines without overflowing, centered.
- Hero: text overlays and both CTA buttons are fully visible and tappable
  (buttons wrap to separate lines if needed).
- Seção 2 / Seção 3: text stacks above the illustration, both fully visible,
  illustration scales to the screen width.
- Diretório: search input and "Filtro" button fit/wrap cleanly; opening the
  filter panel shows the 27 UF buttons in a readable 6-column grid; cidade and
  gênero dropdowns span the full width; profile cards show avatar + name +
  city/UF/gênero without text overflowing the card.
- Tapping a profile card opens the modal, fully readable with comfortable
  padding, closable via the × button.
- Cadastro form fields and the submit button span the full width comfortably.
- Footer items are centered and stack cleanly on narrow screens.
- Corner blobs are visibly smaller and don't obscure section content.
- Scroll through Seções 2–5 at both widths and confirm the blobs never overlap
  or dim the headings, body text, illustrations, or form/card content — they
  should only be visible over each section's background color, at the corners.

- [ ] **Step 5: Commit**

```powershell
git add public/index.html
git commit -m "Tighten mobile layout and fix decorative blob stacking order"
```
