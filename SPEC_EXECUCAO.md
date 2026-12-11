# 📋 SPEC DE EXECUÇÃO — IKIGAI COMPANY V9.0 (HERO WEBGL ACTIVE THEORY + FIX DE NAVEGAÇÃO)

> [!IMPORTANT]
> **INSTRUÇÃO AO MODELO EXECUTOR (GEMINI FLASH / MODELO RÁPIDO):**
> Execute esta especificação usando `/superpowers` passo a passo, **SEM OMITIR CÓDIGO**, **SEM PLACEHOLDERS (`// resto do código`)** e **SEM INVENTAR DADOS COMERCIAIS (`Zero Invenção`)**.
>
> **ESCOPO ESTRITO:** Edite/crie arquivos **SOMENTE** dentro de `clients/ikigai-company/`. **NÃO altere** os cards, textos e preços do catálogo (`brand.json`), a seção `Projetos`, `demos/esfera-3d.html`, `demos/tunel-3d.html`, `mini-site.html`, `vercel.json`, nem outros clientes (`clients/murano-vidracaria/`, etc.).
>
> **CHECKPOINT ANTI-LIMITE DIÁRIO:** Ao concluir cada etapa (1 a 4), atualize imediatamente `clients/ikigai-company/STATE.md` (sempre `< 40` linhas).

---

## 0. Protocolo, Skills & Fatos Oficiais Imutáveis

### 0.1 Skills Obrigatórias (Ler antes de codar)
1. `c:\Users\kauez\Projetos-IA\_AI-AGENCY\.agents\skills\superpowers\SKILL.md`
2. `c:\Users\kauez\Projetos-IA\_AI-AGENCY\.agents\skills\design-taste-frontend\SKILL.md`
3. `c:\Users\kauez\Projetos-IA\_AI-AGENCY\.agents\skills\creative-lp\SKILL.md`
4. `c:\Users\kauez\Projetos-IA\_AI-AGENCY\.agents\skills\frontend-design\SKILL.md`
5. `c:\Users\kauez\Projetos-IA\_AI-AGENCY\.agents\skills\agent-browser\SKILL.md`
6. `c:\Users\kauez\Projetos-IA\_AI-AGENCY\.agents\MEMORY_DIRETOR.md`
7. Pesquisar `modern-web-guidance`:
   - `npx.cmd -y modern-web-guidance@latest search "smooth scroll sticky anchor"`
   - `npx.cmd -y modern-web-guidance@latest search "webgl canvas performance"`

### 0.2 Dados Oficiais & Restrição de CSP
- **Empresa:** `IKIGAI COMPANY` · `INTELLIGENCE • PURPOSE • FUTURE`
- **WhatsApp Oficial:** `+55 11 94375-8597` (`https://wa.me/5511943758597`)
- **Paleta:** `#0A0B0E` / `#0D0E11` (Obsidian), `#13151A` (Carbon), `#2563EB` (Cobalt), `#3B82F6` / `#60A5FA` (Cobalt Bright), `#F2F4F8` / `#EAECEF` (Platinum), `#10B981` (Live dot)
- **Fontes:** `Montserrat`, `Plus Jakarta Sans`, `JetBrains Mono`
- **CSP (`vercel.json`):** NÃO alterar `vercel.json`. O `script-src` permite apenas `'self'`, Tailwind, GSAP (`cdnjs.cloudflare.com`) e Lenis (`unpkg.com`). Portanto, o motor WebGL será **WebGL1 nativo puro zero-dependência** em `clients/ikigai-company/js/ikigai-hero-webgl.js` (zero Three.js externo!).

---

## Etapa 1 — Motor WebGL Nativo de Partículas Vivas (`clients/ikigai-company/js/ikigai-hero-webgl.js`)

Crie o arquivo modular `clients/ikigai-company/js/ikigai-hero-webgl.js` (exportando `window.initIkigaiHeroParticles(options)`), inspirado diretamente em estúdios Awwwards como **Active Theory**:

### 1.1 Contagem Adaptativa & Contexto WebGL
- **Partículas:** `9000` no Desktop (`window.innerWidth >= 1024`) / `3800` no Mobile (`< 1024`).
- **DPR:** limitar `dpr = Math.min(window.devicePixelRatio || 1, 2)` ao redimensionar `canvas.width` / `canvas.height` via `ResizeObserver`.
- **Blending:** `gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);` (brilho aditivo luminoso sobre obsidiana `#0A0B0E`, sem `depthTest`).
- **Fallback Gracioso:** se `canvas.getContext('webgl') || canvas.getContext('experimental-webgl')` falhar, renderizar fallback elegante em Canvas 2D desenhando pontos suaves platina + cobalto formando o símbolo da Ikigai.

### 1.2 Shaders GLSL (Pontos + Filamentos de Energia)
1. **Programa 1 — Partículas (`gl.POINTS`):**
   - **Atributos por partícula (`Float32Array`):** `aPosA (vec3)`, `aPosB (vec3)`, `aSeed (vec3)` (x: fase aleatória, y: raio/escala, z: jitter orbital), `aColorMix (float)` (`0.0` platina `#F2F4F8` a `1.0` cobalto `#2563EB`/`#60A5FA`).
   - **Uniforms:** `uTime`, `uMorph (0..1)` (interpolação `easeInOutCubic` entre `aPosA` e `aPosB` com leve turbilhão em `sin(uMorph * PI)`), `uRotX`, `uRotY`, `uMouse3D (vec3)` + `uMouseActive`, `uShockOrigin (vec3)` + `uShockProgress (0..1)` (onda de choque esférica cobalto que empurra e ilumina partículas na crista da onda), `uScrollExplode (0..1)` (explosão/mergulho radial em direção à câmera Z+ ao rolar a página), `uPixelRatio`.
   - **Vertex Shader:** calcula posição morfada + respiração orgânica (`sin`/`cos` com `aSeed`) + repulsão magnética radial perto de `uMouse3D` + onda de choque esférica de `uShockOrigin` + explosão radial por `uScrollExplode`; aplica rotação 3D (`uRotX`, `uRotY`) e projeção em perspectiva; calcula `gl_PointSize` por profundidade (`Z`) com limite seguro para mobile e varia `vBoost` na crista da onda de choque e perto do cursor.
   - **Fragment Shader:** calcula distância circular suave via `float dist = length(gl_PointCoord - vec2(0.5));` (com `discard` se `dist > 0.5`), núcleo platina quente + halo cobalto elétrico (`#2563EB` / `#60A5FA`), respeitando alpha multiplicado por `(1.0 - uScrollExplode * 0.88)`.
2. **Programa 2 — Filamentos Sutis (`gl.LINES`):**
   - ~`140` conexões (`280` vértices) ligando nós estruturais da escultura ativa (`opacity: 0.16`, `AdditiveBlending`), fazendo fade suave (`sin` / `1.0 - abs(uMorph - 0.5)*2.0` ou fade durante troca) para manter a estética refinada *Active Theory*.

### 1.3 As 4 Esculturas 3D (Morphing Vivo + Troca Manual)
Pré-computar os 4 arrays de coordenadas `Float32Array(COUNT * 3)` para:
1. **`01 // IKIGAI` (Símbolo Oficial IKIGAI em 3D):**
   - Para não começar com tela vazia antes de a imagem decodificar, gere no frame 0 uma silhueta geométrica 4-lobos imediata e, em paralelo, carregue `assets/images/ikigai-simbolo-transparente.png` com `Image()`.
   - Desenhe o PNG num `<canvas>` offscreen (`200×200`), leia `getImageData()`, colete pixels com `alpha > 110` e preencha o buffer da forma `01` amostrando aleatoriamente esses pixels (mapeados em X/Y, extrudando espessura em `Z` proporcional à luminância + ~15% das partículas formando um anel orbital cobalto sutil ao redor do emblema). Atualize o VBO imediatamente quando carregar!
2. **`02 // NFC` (Totem/Cartão chanfrado + Ondas de Sinal NFC):**
   - 55% das partículas formam uma placa/totem chanfrado 3D inclinado em perspectiva ao centro (com chip central brilhante em platina), e 45% formam 4 arcos/ondas concêntricas em Cobalto `#60A5FA` irradiando em Z para fora.
3. **`03 // SITES 3D` (Portal & Esfera Fibonacci Dupla):**
   - 70% em esfera Fibonacci interna em cobalto/platina (`goldenAngle = PI * (3 - sqrt(5))`) e 30% em dois anéis giroscópicos cruzados em órbita.
4. **`04 // AUTOMAÇÃO` (Rede de Fluxo & Nós):**
   - 6 núcleos concentrados dispostos em anel 3D assimétrico ligados por feixes/fluxos densos de partículas viajando ao longo das curvas entre os nós.

### 1.4 Ciclo Automático, Toque sem Travar Scroll & Scroll Explode
- **Auto-morph:** a cada `4800ms`, inicia transição suave (`duration: 1350ms`, `easeInOutCubic`) de `idx` para `(idx + 1) % 4` disparando callback `onShapeChange(newIdx, shapeMeta)` para atualizar o HUD do Hero.
- **Troca manual (`window.ikigaiHeroAPI.setShape(idx)`):** ao clicar em um dos 4 seletores do Hero, salta imediatamente para `idx` (morph `950ms`), dispara uma onda de choque cobalto no centro (`uShockProgress: 0 -> 1`) e aplica cooldown de `9000ms` antes de retomar o auto-morph.
- **Desktop:** `pointermove` projeta `(mx, my)` para `uMouse3D` (repulsão + brilho local) e inclina levemente a câmera (`±0.28 rad` Y, `±0.16 rad` X). Clique no canvas dispara onda de choque na posição clicada.
- **Mobile (`touch-action: pan-y` obrigatório no `<canvas>`!):**
  - Nunca chamar `e.preventDefault()` no `touchstart`/`touchmove`/`pointermove` — rolar a página verticalmente deve fluir 100% livre.
  - Toque curto (`pointerdown` → `pointerup` com deslocamento `< 10px`) dispara onda de choque cobalto no ponto tocado!
  - `pointermove` com `pointerType === 'touch'` aplica apenas perturbação leve sem prender o dedo.
- **Explosão no Scroll:** escuta scroll (`window.scrollY` / Lenis) mapeando `0 .. heroEl.offsetHeight * 0.85` → `uScrollExplode` (`0..1`).
- **Economia de GPU & Reduced Motion:** `IntersectionObserver` pausa o `requestAnimationFrame` quando `#hero` sai da tela; se `(prefers-reduced-motion: reduce)`, desenha 1 quadro estático nítido do símbolo `01 // IKIGAI` e não inicia o loop contínuo.

> **Checkpoint Etapa 1:** Atualizar `STATE.md` marcando Etapa 1 concluída.

---

## Etapa 2 — Novo Hero 90% Visual (`100svh`) + Faixa de Apresentação Abaixo (`clients/ikigai-company/index.html`)

### 2.1 Remover Vídeo do Hero
- Remova `.ik-hero-bg-motion` e o `<video id="ik-hero-reel">` de dentro da Seção 01 (mantenha o vídeo normalmente na seção `Vídeos Comerciais` onde já está).

### 2.2 Nova Seção 01 — Hero Visual Fullscreen (`#hero`)
- Substitua a `<section>` atual da Seção 01 por uma seção fullscreen **`height: 100svh; min-height: 600px;`** visível integralmente tanto no **Mobile (`375px`)** quanto no **Desktop (`1440px`)**:
  - Background `#0A0B0E` com radial gradient cobalto sutil (`rgba(37,99,235,0.14)`).
  - `<canvas id="ik-hero-canvas" class="absolute inset-0 w-full h-full block" style="touch-action: pan-y;" aria-label="Escultura 3D interativa de partículas IKIGAI COMPANY"></canvas>`
  - `<h1>` semântico limpo acessível (ex.: `<span class="sr-only">IKIGAI COMPANY — Tecnologia física e digital para marcas de alto padrão</span>` OU título monumental ultracurto integrado se apropriado, garantindo que haja **apenas um `<h1>`** na página!). *(Se o `<h1>` ficar na Faixa Editorial 01B abaixo, não coloque `<h1>` no Hero — use `<span>`/`<div>` no HUD do Hero e deixe o `<h1>` principal na Faixa 01B).*
  - **HUD Minimalista na base do Hero** (`relative z-10 mt-auto pb-6 sm:pb-10 pointer-events-none`):
    - Nome dinâmico da escultura ativa em 1 linha (`id="ik-hero-shape-title"`, ex.: `IKIGAI COMPANY` → `CONEXÃO NFC` → `EXPERIÊNCIAS 3D` → `AUTOMAÇÃO & VÍDEO`) + micro-legenda de 3–5 palavras (`id="ik-hero-shape-sub"`).
    - **4 botões seletores (`pointer-events: auto`, `min-height: 40px`):**
      - `01 // IKIGAI` · `02 // NFC` · `03 // SITES 3D` · `04 // AUTOMAÇÃO` (no mobile `375px`, labels compactas `01 IKIGAI`, `02 NFC`, `03 3D`, `04 AUTO` ou grid flexível sem overflow horizontal!)
      - Borda especular `1px`, fundo escuro translúcido, linha inferior cobalto de `1px` indicando o item ativo.
    - **CTA único à direita/base (`pointer-events: auto`):** `<a href="#catalogo-top" class="ik-btn-cobalt js-nav-catalogo">Explorar Catálogo ↓</a>` (`min-height: 44px`).

### 2.3 Nova Seção 01B — Faixa Editorial de Apresentação (Logo Abaixo do Hero)
Logo abaixo do `</section>` do Hero (e imediatamente **antes** do `#catalogo-top`), mova o bloco de apresentação que antes poluía o mobile hero:
- Tag `IKIGAI COMPANY · CATÁLOGO` com `.ik-live-dot`
- `<h1>` (`font-display font-extrabold text-[clamp(1.75rem,3.6vw,2.9rem)]`): `"Tecnologia física e digital para marcas de alto padrão."`
- Parágrafo descritivo: `"NFC personalizado, Mini Sites, Landing Pages 3D, Automação de Instagram e Vídeos Comerciais."`
- Botões originais mantidos lado a lado: `<a href="#catalogo-top" class="ik-btn-cobalt">Ver Catálogo ↓</a>` e `<a href="demos/esfera-3d.html" class="ik-btn-outline">Testar Demos 3D ↗</a>`.

Incluir `<script src="js/ikigai-hero-webgl.js" defer></script>` antes do `<script>` principal (ou inicializar dentro de `DOMContentLoaded`).

> **Checkpoint Etapa 2:** Atualizar `STATE.md` marcando Etapa 2 concluída.

---

## Etapa 3 — Correção Cirúrgica de TODOS os Botões de Navegação & Filtro (Zero Tela Descendo)

**Causa raiz diagnosticada no código atual:**
1. `#catalogo` está no próprio elemento `position: sticky; top: 80px` (`.ik-tabs-bar`). Quando o usuário já rolou para baixo, `catalogAnchor.getBoundingClientRect().top` retorna `80` (ou valor grudado no topo) em vez da posição real do início dos cards!
2. `applyFilter` chamava `window.scrollTo` brigando com o loop do `Lenis`, enquanto `g.hidden = !match` encolhia a página acima do scroll atual — fazendo a página despencar!

### Correções Obrigatórias no HTML/CSS/JS de `clients/ikigai-company/index.html`
1. **Âncora NÃO-Sticky real acima da barra de abas:**
   ```html
   <div id="catalogo-top" class="block h-0" aria-hidden="true"></div>
   <div id="catalogo" class="ik-tabs-bar">
   ```
2. **Desativar CSS `scroll-behavior: smooth` quando `Lenis` estiver ativo:** garantir `html { scroll-behavior: auto; }` para não haver briga dupla com `Lenis`.
3. **Instância `lenis` acessível + Helper único `scrollToExact(targetEl, extraOffset = 80, instant = false)`:**
   ```javascript
   function scrollToExact(targetEl, extraOffset, instant) {
     if (!targetEl) return;
     const targetY = Math.max(0, Math.round(targetEl.getBoundingClientRect().top + window.scrollY - extraOffset));
     if (lenisInstance) {
       lenisInstance.stop();
       lenisInstance.start();
       lenisInstance.scrollTo(targetY, {
         immediate: Boolean(instant),
         duration: instant ? 0 : 0.6,
         force: true
       });
     } else {
       window.scrollTo({ top: targetY, behavior: instant ? 'auto' : 'smooth' });
     }
   }
   ```
4. **Reescrever `applyFilter(filter, shouldScroll)`:**
   - Atualiza `aria-selected` nos `.ik-tab-btn`.
   - Centraliza suavemente o botão ativo dentro da barra horizontal (`.ik-tabs-scroll`) via `activeBtn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })`.
   - Mostra apenas os `.js-cat-group` compatíveis (`g.hidden = !match`).
   - **Garante visibilidade imediata dos elementos revelados por GSAP:** para cada grupo visível, rodar `if (window.gsap) gsap.set(g.querySelectorAll('.gsap-reveal'), { opacity: 1, y: 0, clearProps: 'transform' });`.
   - Atualiza alturas do `Lenis` e `ScrollTrigger`: `if (lenisInstance) lenisInstance.resize(); if (window.ScrollTrigger) ScrollTrigger.refresh();`.
   - **Quando `shouldScroll === true`:** chamar `scrollToExact(catalogTopEl, 80, true)` (`immediate: true`, instantâneo e **exato no topo de `#catalogo-top`**, logo abaixo do header de `80px`!). Assim a página **NUNCA** fica descendo ao filtrar `NFC`, `Mini Site`, `Sites & 3D`, `Automação`, `Vídeos` ou `Tudo`!
5. **Padronizar TODOS os links de navegação (Desktop Header, Menu Mobile, Hero, Faixa Editorial, Barra Mobile):**
   - Logo `<a href="#hero">` → `e.preventDefault(); scrollToExact(document.getElementById('hero'), 0, false);`
   - Header `Catálogo` / Hero `Explorar Catálogo ↓` / Faixa `Ver Catálogo ↓` / Drawer `<a href="#catalogo">` → `e.preventDefault(); scrollToExact(catalogTopEl, 80, false);`
   - Header `Demos 3D` (`href="#vitrine-3d"`) → `e.preventDefault(); applyFilter('sites-3d', false); const tabsH = document.getElementById('catalogo').offsetHeight || 70; scrollToExact(document.getElementById('vitrine-3d'), 80 + tabsH + 16, false);` (nunca deixa o sticky tampar o título!).
   - Header & Menu Mobile `Projetos` (`href="#portfolio"`) → `e.preventDefault(); toggleNav(false); scrollToExact(document.getElementById('portfolio'), 80, false);`
   - Menu Mobile `.js-nav-item[data-jump-cat]` (`Catálogo Completo`, `NFC`, `Mini Site`, `Sites & 3D`, `Automação`, `Vídeos`) → `e.preventDefault(); toggleNav(false); applyFilter(cat, true);` (garantindo que `document.body.style.overflow = ''` aconteça ANTES de `scrollToExact`).
6. **Espelho `lp/index.html`:** verifique se `clients/ikigai-company/lp/index.html` existe com `Test-Path`. Se existir, espelhe a atualização mantendo caminhos relativos intactos (`<base href="../">`).

> **Checkpoint Etapa 3:** Atualizar `STATE.md` marcando Etapa 3 concluída.

---

## Etapa 4 — Auditoria Chrome Headless (`1440×900` e `375×812`) + Deploy Vercel

1. Inicie um servidor HTTP local na pasta `clients/ikigai-company/`.
2. Execute script Node via Chrome DevTools Protocol (CDP) em **`1440×900` (Desktop)** e **`375×812` (Mobile)** validando:
   - **`0` erros de console**, **`0` requisições HTTP `>= 400`**, **`0` imagens quebradas**, **`0px` de overflow horizontal** em ambos os viewports.
   - **Hero WebGL (Desktop e Mobile `375×812`):**
     - `<canvas id="ik-hero-canvas">` visível na 1ª dobra (`width >= 375`, `height >= 500`), WebGL ativo (ou fallback desenhando pixels), e nenhum textão ocupando a primeira tela no celular.
     - Clicar nos 4 seletores `01` → `02` → `03` → `04` atualiza o título dinâmico da escultura sem erros.
     - Confirmar `getComputedStyle(canvas).touchAction === 'pan-y'` no Mobile.
   - **Teste Implacável de TODOS os Botões de Navegação e Filtro (Desktop e Mobile):**
     - Role primeiro para `y = 2200` (ou até `#portfolio`), e então clique sucessivamente em **`NFC`**, **`Mini Site`**, **`Sites & 3D`**, **`Automação`**, **`Vídeos`** e **`Tudo`**.
     - Após **CADA** clique, confirmar via `evalJS` após `250ms` e após `700ms`:
       - Grupo selecionado está visível (`hidden === false`) e os outros (exceto em `Tudo`) ocultos;
       - `Math.abs(catalogoTop.getBoundingClientRect().top - 80) <= 12` (**parou no topo EXATO do catálogo, zero corrida/descida de tela!**);
       - Todos os `.gsap-reveal` do grupo visível estão com `opacity >= 0.95`.
     - Testar também o Menu Mobile (`NFC`, `Mini Site`, `Vídeos`, `Projetos`) e `Demos 3D` no Header Desktop.
   - **Inspeção visual obrigatória com `read_file`:**
     - `hero-desktop-01.png` (escultura Ikigai) e `hero-desktop-02.png` (escultura NFC)
     - `hero-mobile-375.png` (primeira dobra 375×812)
     - `catalogo-mobile-nfc.png` e `catalogo-desktop-minisite.png` (após filtrar e travar no topo exato).
3. Atualize `clients/ikigai-company/STATE.md` (< 40 linhas) marcando `V9.0 Concluída e Publicada`.
4. Dentro de `clients/ikigai-company/`, confira `git status --short` garantindo que **nenhum** outro cliente foi modificado, faça commit e `git push origin HEAD` para `KThomio/ikigai-company`.
5. Verifique `https://ikigai-company.vercel.app/` retornando `HTTP 200` e contendo `ikigai-hero-webgl.js` e `catalogo-top`.

---

## ⚠️ Critérios de Devolução (`Re-plan if`)
Interrompa e devolva para decisão do Diretor (via `enter_plan_mode`) se ocorrer qualquer um dos sinais abaixo:
- WebGL falhar no headless Chrome E o fallback Canvas 2D não desenhar a silhueta reconhecível do símbolo oficial IKIGAI;
- Qualquer botão de filtro (`NFC`, `Mini Site`, `Sites & 3D`, `Automação`, `Vídeos`, `Tudo`) ou item do menu mobile continuar desalinhando (`> 16px` de distância de `top = 80`) após a sincronização com `Lenis`;
- O frame rate cair abaixo de 30fps no emulador mobile com `3800` partículas (ajustar para `2400` antes de devolver se necessário).
