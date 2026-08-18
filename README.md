# Fortnite Companion Hub ⚡

> Single Page Application (SPA) modular, responsiva e de alta performance para jogadores de Fortnite. Centraliza estatísticas, rastreamento de colecionáveis da temporada, loja diária em tempo real e visualização interativa do mapa tático.

---

## 🚀 Pilares do Produto & Funcionalidades

1. **⚡ Álbum de Elementais (Coleção de 3 Estados):**
   - **Mecânica Cíclica dos 3 Estados Visuais:**
     - **Estado 1 (Desconhecido):** Silhueta escura (`brightness(0) opacity(0.35)`), nome oculto (`???`).
     - **Estado 2 (Obtido):** Sprite colorido liberado com transição de opacidade e nome revelado.
     - **Estado 3 (Dominado):** Borda dourada brilhante (`box-shadow: 0 0 10px #facc15`), brilho reluzente e badge de coroa no topo direito.
   - **Sincronização em Nuvem:** Persistência dos estados obtidos/dominados atrelados ao `uid` do usuário via Vercel Serverless BFF + Firestore.
   - **Estatísticas e Barra de Progresso:** Atualização em tempo real das porcentagens de conclusão.

2. **🛒 Loja Diária de Cosméticos:**
   - Vitrine atualizada em tempo real via API do Fortnite.
   - **Cronômetro Regressivo Vivo:** Atualização segundo a segundo para o reset automático da loja às 00:00 UTC.
   - Detalhamento de raridades e valores em V-Bucks.

3. **📰 Notícias Oficiais do Battle Royale:**
   - Feed responsivo em grade com anúncios da temporada, eventos e notas de patch.

4. **👕 Catálogo Geral de Skins:**
   - **Paginação Estrita de 20 por 20 itens:** Garantia de altíssima performance no navegador sem estouro de memória.
   - **Busca Textual com Debounce (300ms):** Evita requisições excessivas enquanto o usuário digita.
   - **Filtros por Raridade e Série:** Suporte para filtros de raridade (Lendária, Épica, Rara, Incomum, Marvel, DC, Star Wars, Série Ícones).

5. **🗺️ Visualizador do Mapa Tático:**
   - Renderização da ilha em alta definição.
   - **Camada de POIs Interativa:** Marcadores vetorizados plotados via coordenadas percentuais responsivas.
   - **Painel Seletor de Categorias (Chips):** Oculta ou exibe Cidades Principais, Marcos Secundários e Chefes de Ilha.

6. **🔐 Autenticação Firebase (ESM SDK v10):**
   - Login e Cadastro seguro por E-mail e Senha.
   - Suporte a modo Convidado (Guest) gracioso.

---

## 🛠️ Stack Tecnológica & Infraestrutura

- **Frontend:** Vanilla JavaScript (ES6 Modules), HTML5 semântico, CSS3 (Glassmorphism Dark Mode com Google Fonts Outfit & Inter).
- **Backend / BFF:** Vercel Serverless Functions (Node.js Edge APIs em `/api`).
- **Autenticação & Persistência:** Firebase Auth SDK v10 (ESM) + Firestore via Vercel BFF (`/api/progress`).
- **Segurança (CHECK-MATE v2.0):** 100% livre de `innerHTML` com dados dinâmicos. Manipulação segura via `document.createElement()` e construtor programático `el()`.

---

## 📁 Estrutura de Diretórios

```
Fortnelson/
├── api/
│   ├── elementals.js       # BFF Vercel - Proxy de elementais com fallback
│   ├── skins.js            # BFF Vercel - Paginação estrita 20/pág e busca
│   └── progress.js         # BFF Vercel - Sync de progresso por UID
├── public/
│   ├── index.html          # Shell HTML5 SPA
│   ├── css/
│   │   ├── main.css        # Variables, resets, layout SPA, Glassmorphism
│   │   ├── elementals.css  # Estilos dos 3 estados visuais (Silhueta/Sprite/Coroa)
│   │   ├── shop.css        # Vitrine da loja e timer regressivo
│   │   ├── skins.css       # Grid de skins e controles de paginação
│   │   └── map.css         # Mapa tático e marcadores de POI
│   └── js/
│       ├── auth/
│       │   └── firebase-auth.js  # Firebase Auth SDK v10 ESM
│       ├── services/
│       │   ├── api.js            # Fetch wrapper com cache e tratamento de erros
│       │   └── utils.js          # Debounce, construtor seguro el(), formatadores
│       ├── components/
│       │   ├── navbar.js         # Menu de navegação SPA e avatar do usuário
│       │   ├── pagination.js     # Paginação reativa
│       │   └── poi-filter.js     # Seletor de camadas do mapa
│       ├── views/
│       │   ├── authView.js       # Formulário de login/cadastro
│       │   ├── elementalsView.js # Coleção dos 3 estados dos elementais
│       │   ├── shopView.js       # Loja diária com countdown
│       │   ├── newsView.js       # Feed de notícias da temporada
│       │   ├── skinsView.js      # Catálogo paginado com busca
│       │   └── mapView.js        # Mapa tático e marcadores
│       ├── router.js             # Roteador SPA Hash-based (#/elementais, etc.)
│       └── app.js                # Bootstrap da aplicação
├── package.json
└── vercel.json
```

---

## ⚡ Como Executar Localmente

### Pré-requisitos
- Node.js (v18+)

### Passos
1. Clone o repositório ou acesse a pasta do projeto:
   ```bash
   cd Fortnelson
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Inicie o servidor local:
   ```bash
   npm start
   ```
   Acesse a aplicação no navegador em `http://localhost:3000`.

---

## 📄 Licença

Este projeto é disponibilizado sob a licença MIT.
