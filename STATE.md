# STATE — IKIGAI COMPANY

- **Fase:** V8.0 concluída — Visual "Site Caro" Azul Cobalto (`#2563EB`), Hero/Textos enxutos, Mini Site alinhado e Demos 3D Esfera + Túnel Z.
- **Home & Catálogo (`index.html` + `lp/index.html`):**
  - Hero compacto com aura azul cobalto (`Tecnologia física e digital para marcas de alto padrão.`).
  - Barra de abas limpa (`Tudo`, `NFC`, `Mini Site`, `Sites & 3D`, `Automação`, `Vídeos`), sem preço dentro da aba `Mini Site`.
  - Preço do Mini Site (`R$ 69,90 / mês`) em linha dedicada `whitespace-nowrap` sem quebra de linha; seção `Como Funciona` removida; `Projetos Entregues` em fundo escuro coeso.
- **Demos 3D (`demos/esfera-3d.html` + `demos/tunel-3d.html`):**
  - Travamento total no mobile (`touch-action: none`, `overscroll-behavior: none`, `100dvh`) e `user-select: none` + `draggable="false"` no PC (zero seleção azul).
  - Nova Demo 02: Túnel Cinematográfico 3D no eixo Z com luz azul cobalto e navegação com 1 mão (`← Voltar` / `Avançar →`).
- **QA:** Aprovado no Chrome Headless (`1440×900` e `375×812`) com `0` erros e `0` overflow.
