# Especificações do Projeto & Regras de Desenvolvimento (`spec.md`)

Este documento define as especificações técnicas, padrões de engenharia de software, diretrizes de segurança, performance e estilo de código para o **Fortnite Companion Hub**. Todas as regras são embasadas em literatura técnica consagrada e nas boas práticas nativas do navegador.

---

## 1. Stack Tecnológico & Restrições

- **Linguagem:** JavaScript Vanilla (ES6+ nativo) (*JavaScript: The Good Parts* — Douglas Crockford).
- **Marcação:** HTML5 Semântico (*Designing with Web Standards* — Jeffrey Zeldman).
- **Estilização:** CSS3 Moderno com Flexbox, CSS Grid e Variáveis Nativas (*CSS Refactoring* — Steve Lindstrom).
- **Restrição Absoluta:** É estritamente **PROIBIDO** o uso de frameworks (React, Vue, Angular), bibliotecas de UI/Estilo (Bootstrap, Tailwind, Shadcn) ou jQuery.
- **Gerenciamento de Pacotes:** Sem dependências desnecessárias de runtime; priorização de APIs nativas do navegador (*Web Performance in Action* — Jeremy Wagner).

---

## 2. Estrutura de Diretórios e Arquivos

O projeto segue rigorosamente a estrutura modular padronizada:

```text
/ (root)
├── index.html         # Ponto de entrada HTML5 da aplicação (na pasta public/)
├── spec.md            # Especificações de desenvolvimento e regras de arquitetura (este arquivo)
├── server.js          # Servidor de desenvolvimento local e roteador de APIs
├── /api               # Endpoints serverless (Elementais, Skins, Progresso)
│   ├── elementals.js  # Proxy e catálogo dos 117 Sprites ESD do Fortnite
│   ├── skins.js       # Proxy paginado do catálogo de cosméticos
│   └── progress.js    # Sincronização de progresso
└── /public            # Arquivos estáticos servidos ao cliente
    ├── index.html     # Ponto de entrada HTML5
    ├── /css           # Arquivos de estilização (carregados estritamente nesta ordem)
    │   ├── reset.css  # Limpeza e padronização cross-browser dos estilos padrões
    │   ├── var.css    # EXCLUSIVAMENTE variáveis CSS (:root) - proibido regras de layout/estilo
    │   └── skin.css   # Componentes visuais, layouts, design responsivo e media queries
    └── /js            # Lógica modular da aplicação (ES Modules)
        ├── main.js    # Entry point executável da Single Page Application
        ├── utils.js   # Funções puras, Anti-XSS (el, sanitizeString) e helpers
        ├── router.js  # Roteamento SPA baseado em hash (#/elementais, #/loja, etc.)
        ├── /services  # Comunicação com APIs e persistência (api.js, spriteStorage.js)
        ├── /views     # Componentes visuais isolados (elementalsView, shopView, skinsView, mapView)
        ├── /components# Componentes compartilhados da casca (navbar.js)
        └── /auth      # Controle de sessão e identidade do usuário
```

---

## 3. Padrões de Código & Qualidade (*Clean Code* & *Pragmatic Programming*)

### 3.1. Modularização & Escopo (ES Modules)
- **Princípio da Responsabilidade Única (SRP):** Cada módulo possui uma finalidade bem definida (*Clean Code* — Robert C. Martin).
- Utilização estrita da sintaxe de módulos ES6 (`import` / `export`).
- **Isolamento de Escopo:** O objeto global `window` não deve ser poluído com estados mutáveis da aplicação.

### 3.2. Nomenclatura Intuitiva e Expressiva
- **Variáveis e Propriedades:** `camelCase` expressivo (ex: `userSpriteStatuses`, `masteredSpritesCount`).
- **Funções e Métodos:** Nomes no imperativo descrevendo a ação (ex: `fetchElementals()`, `renderSpriteGrid()`, `cycleSpriteStatus()`).
- **Classes CSS:** `kebab-case` ou padrão BEM simples (ex: `.elemental-card`, `.elemental-sprite`, `.state-mastered`).
- **Constantes Globais/Configurações:** `UPPER_SNAKE_CASE` (ex: `ESD_REGEX`, `BASE_SPRITES_CONFIG`).

### 3.3. Funções Pequenas e Puras
- Priorização de funções puras e determinação de saídas a partir das entradas (*Functional JavaScript* — Michael Fogus).
- Proibição de valores mágicos literais soltos no código.

---

## 4. Segurança Absoluta (Anti-XSS & Zero Trust)

### 4.1. Prevenção Rígida de Cross-Site Scripting (XSS)
- **Métodos Inseguros Proibidos:** É estritamente proibido o uso de `innerHTML`, `outerHTML`, `insertAdjacentHTML` ou `document.write` (*OWASP Web Security Testing Guide*).
- **Manipulação Segura de Texto:** Utilização de `textContent` para nós de texto.
- **Construção Programática de Elementos:** Nós no DOM são gerados via `el(tag, props, ...children)` e `document.createElement()`.

### 4.2. Confiança Zero (*Zero Trust*)
- Validação e sanitização de dados vindos de APIs e formulários antes de qualquer processamento no DOM.

---

## 5. Performance e Otimização do DOM

### 5.1. Caching de Referências ao DOM
- Elementos do DOM são referenciados no início do escopo do componente para evitar consultas repetitivas de `querySelector` dentro de loops (*High Performance JavaScript* — Nicholas C. Zakas).

### 5.2. Delegação de Eventos (*Event Delegation*)
- Listas dinâmicas (ex: grid de elementais e catálogo de skins) utilizam um único event listener no elemento container pai, capturando alvos via `event.target.closest()`.

### 5.3. Performance de Renderização
- Construção de nós dinâmicos em lote utilizando `DocumentFragment` antes da anexação ao DOM principal, minimizando *reflows* e *repaints*.

---

## 6. Módulos Funcionais do Sistema

1. **Coleção de Elementais / Sprites ESD (117 Itens):**
   - Rastreamento dos 117 Sprites do Fortnite através de 25 famílias base e seus 8 acabamentos.
   - Estados: *Desconhecido*, *Encontrado*, *Dominado 👑*.
   - Exibição de silhueta escura quando não dominado e imagem completa colorida iluminada quando dominado.
2. **Loja Diária de Itens:**
   - Consumo em tempo real com contador regressivo até o próximo reset diário (00:00 UTC).
3. **Catálogo de Skins do Fortnite:**
   - Busca em tempo real com debounce e paginação dinâmica.
4. **Mapa Tático de POIs:**
   - Visualização dos pontos de interesse e radar interativo.
