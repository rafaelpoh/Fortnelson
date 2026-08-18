export const FORTNITE_API_IO_BASE_URL = "https://fortniteapi.io";

const cacheMap = new Map();
const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos de cache padrão



// Fallback Data para Loja Diária
const FALLBACK_SHOP_ENTRIES = [
  {
    devName: "Traje Kratos",
    finalPrice: 1500,
    rarity: { value: "gaming-legends" },
    items: [{
      name: "Kratos",
      type: { displayValue: "Traje" },
      rarity: { value: "legendary" },
      images: { icon: "https://fortnite-api.com/images/cosmetics/br/cid_a_001_athenacommando_m_kratos/icon.png" }
    }]
  },
  {
    devName: "Traje Goku",
    finalPrice: 2000,
    rarity: { value: "icon" },
    items: [{
      name: "Son Goku",
      type: { displayValue: "Traje" },
      rarity: { value: "icon" },
      images: { icon: "https://fortnite-api.com/images/cosmetics/br/cid_a_459_athenacommando_m_stamina/icon.png" }
    }]
  },
  {
    devName: "Traje Midas",
    finalPrice: 1500,
    rarity: { value: "legendary" },
    items: [{
      name: "Midas Sombra",
      type: { displayValue: "Traje" },
      rarity: { value: "legendary" },
      images: { icon: "https://fortnite-api.com/images/cosmetics/br/cid_723_athenacommando_m_catfish/icon.png" }
    }]
  },
  {
    devName: "Picareta Leviatã",
    finalPrice: 1000,
    rarity: { value: "epic" },
    items: [{
      name: "Machado Leviatã",
      type: { displayValue: "Ferramenta de Coleta" },
      rarity: { value: "epic" },
      images: { icon: "https://fortnite-api.com/images/cosmetics/br/pickaxe_id_508_kratos1hand/icon.png" }
    }]
  },
  {
    devName: "Asa-delta Dragão de Shenlong",
    finalPrice: 1200,
    rarity: { value: "epic" },
    items: [{
      name: "Shenlong",
      type: { displayValue: "Asa-delta" },
      rarity: { value: "epic" },
      images: { icon: "https://fortnite-api.com/images/cosmetics/br/glider_id_383_stamina/icon.png" }
    }]
  },
  {
    devName: "Gesto Kamehameha",
    finalPrice: 500,
    rarity: { value: "rare" },
    items: [{
      name: "Kamehameha",
      type: { displayValue: "Gesto" },
      rarity: { value: "rare" },
      images: { icon: "https://fortnite-api.com/images/cosmetics/br/eid_stamina/icon.png" }
    }]
  }
];

let cachedSkinsClient = null;

/**
 * Fetch seguro com cache transparente e interceptador de erros
 */
export async function apiFetch(url, options = {}, cacheTtlMs = DEFAULT_CACHE_TTL_MS) {
  const method = (options.method || 'GET').toUpperCase();
  const cacheKey = `${method}:${url}`;
  const now = Date.now();

  if (method === 'GET' && cacheTtlMs > 0 && cacheMap.has(cacheKey)) {
    const cached = cacheMap.get(cacheKey);
    if (now - cached.timestamp < cacheTtlMs) {
      return cached.data;
    }
  }

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    if (!response.ok) {
      throw new Error(`Erro na requisição API (${response.status}): ${response.statusText}`);
    }

    const data = await response.json();

    if (method === 'GET' && cacheTtlMs > 0) {
      cacheMap.set(cacheKey, { timestamp: now, data });
    }

    return data;
  } catch (error) {
    console.warn(`[API Info] ${url}: ${error.message}`);
    throw error;
  }
}

const ESD_REGEX = /^ESD/i;

// 25 Famílias Base de Sprites/Elementais (ESD) com Ícones Reais da CDN e Efeitos Canônicos in-game
const BASE_SPRITES_CONFIG = [
  // Raros (5 Famílias)
  {
    id: 'water',
    code: 'ESD_Water',
    name: 'ESD - Sprite de Água',
    element: 'Água',
    rarity: 'Rare',
    desc: 'Cura passiva contínua de Vida e restauração de Escudos ao estar na água ou usar consumíveis.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/umbrella_bubblepuff/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil', 'Gem', 'Quack']
  },
  {
    id: 'earth',
    code: 'ESD_Earth',
    name: 'ESD - Sprite de Terra',
    element: 'Terra',
    rarity: 'Rare',
    desc: 'Transmuta itens e materiais arremessados no chão em espólios e armas de raridade superior.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_coconutshell/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Gem', 'Quack', 'Cube']
  },
  {
    id: 'fire',
    code: 'ESD_Fire',
    name: 'ESD - Sprite de Fogo',
    element: 'Fogo',
    rarity: 'Rare',
    desc: 'Acelera a recarga de armas de fogo e incendeia estruturas e oponentes atingidos por disparos.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/umbrella_blazepuff/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil', 'Quack', 'Cube']
  },
  {
    id: 'fishy',
    code: 'ESD_Fishy',
    name: 'ESD - Sprite Peixoto',
    element: 'Água',
    rarity: 'Rare',
    desc: 'Concede natação ultrarrápida, pescaria instantânea e fôlego infinito durante o mergulho.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_dangerindex/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Cube']
  },
  {
    id: 'air',
    code: 'ESD_Air',
    name: 'ESD - Sprite de Ar',
    element: 'Ar',
    rarity: 'Rare',
    desc: 'Concede salto duplo impulsionado, imunidade a dano de queda e correntes de ar ascendentes.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/umbrella_cloudpuff/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil']
  },

  // Épicos (5 Famílias)
  {
    id: 'duck',
    code: 'ESD_Duck',
    name: 'ESD - Sprite Pato',
    element: 'Água',
    rarity: 'Epic',
    desc: 'Gera pulos elásticos com quique em superfícies sólidas e flutuação rápida instantânea na água.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_brawngraze/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Gem']
  },
  {
    id: 'ghost',
    code: 'ESD_Ghost',
    name: 'ESD - Sprite Fantasma',
    element: 'Místico',
    rarity: 'Epic',
    desc: 'Concede passos 100% silenciosos e breve intangibilidade translúcida ao agachar em combate.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_purecereal/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil']
  },
  {
    id: 'king',
    code: 'ESD_King',
    name: 'ESD - Sprite Rei',
    element: 'Poder',
    rarity: 'Epic',
    desc: 'Multiplica o ouro obtido em baús e cofres, concedendo descontos especiais em bancos de melhoria.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_bytegear/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil']
  },
  {
    id: 'striker',
    code: 'ESD_Striker',
    name: 'ESD - Sprite Atacante',
    element: 'Energia',
    rarity: 'Epic',
    desc: 'Aumenta significativamente o dano de tiros na cabeça (headshots) e acelera a velocidade de mira.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_muertos_guitar/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil']
  },
  {
    id: 'aura',
    code: 'ESD_Aura',
    name: 'ESD - Sprite Aura',
    element: 'Luz',
    rarity: 'Epic',
    desc: 'Emana pulso radiante periódico que revela baús, caixas de munição e inimigos através de paredes.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_auracop/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Gem']
  },

  // Lendários (6 Famílias)
  {
    id: 'dream',
    code: 'ESD_Dream',
    name: 'ESD - Sprite Sonho',
    element: 'Místico',
    rarity: 'Legendary',
    desc: 'Ativa automaticamente um escudo protetor estelar ao sofrer o primeiro disparo de uma emboscada.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_dryerasecod/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Cube']
  },
  {
    id: 'punk',
    code: 'ESD_Punk',
    name: 'ESD - Sprite Punk',
    element: 'Caos',
    rarity: 'Legendary',
    desc: 'Provoca uma explosão de choque repulsivo que desestabiliza oponentes ao quebrar seus escudos.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_huskinglee_drum/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Cube']
  },
  {
    id: 'boss',
    code: 'ESD_Boss',
    name: 'ESD - Sprite Chefe',
    element: 'Poder',
    rarity: 'Legendary',
    desc: 'Reduz o recuo de todas as armas automáticas e pesadas, concedendo armadura extra contra explosivos.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_uskthump/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Cube']
  },
  {
    id: 'seven',
    code: 'ESD_Seven',
    name: 'ESD - Sprite Os Sete',
    element: 'Tecnologia',
    rarity: 'Legendary',
    desc: 'Acelera a ativação de fendas dimensionais e revela antecipadamente o próximo círculo da tempestade.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_chromesiren_guitar/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil']
  },
  {
    id: 'llama',
    code: 'ESD_Llama',
    name: 'ESD - Sprite Lhama',
    element: 'Fortuna',
    rarity: 'Legendary',
    desc: 'Gera pacotes contínuos de munição, poções de cura e materiais de construção no inventário.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_jollytroll/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Gem']
  },
  {
    id: 'peely',
    code: 'ESD_Peely',
    name: 'ESD - Sprite Bananinha',
    element: 'Natureza',
    rarity: 'Legendary',
    desc: 'Converte consumíveis comuns em bananas especiais que restauram vida e escudo instantaneamente.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_lilsplit/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil']
  },

  // Míticos (9 Famílias)
  {
    id: 'zeropoint',
    code: 'ESD_ZeroPoint',
    name: 'ESD - Sprite Ponto Zero',
    element: 'Ponto Zero',
    rarity: 'Mythic',
    desc: 'Concede teletransporte curto instantâneo (Zero Dash) com restauração completa da estamina.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_coldtrophy/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil', 'Gem', 'Quack', 'Cube']
  },
  {
    id: 'grim',
    code: 'ESD_Grim',
    name: 'ESD - Sprite Ceifador',
    element: 'Sombra',
    rarity: 'Mythic',
    desc: 'Concede efeito Sifão imediato, restaurando 50 de vida/escudo a cada oponente eliminado.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_casinoreaper/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil', 'Gem', 'Cube']
  },
  {
    id: 'batman',
    code: 'ESD_Batman',
    name: 'ESD - Sprite Batman',
    element: 'Tático',
    rarity: 'Mythic',
    desc: 'Equipa lançador de gancho tático para reposicionamento ágil e visão de rastreamento noturno.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_driftfable/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Holofoil', 'Cube']
  },
  {
    id: 'demon',
    code: 'ESD_Demon',
    name: 'ESD - Sprite Demônio',
    element: 'Caos',
    rarity: 'Mythic',
    desc: 'Entra em estado de fúria ao sofrer dano, elevando a velocidade de ataque e dano contínuo.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/character_pixieparts_lava/icon.png',
    variants: ['Base', 'Gold', 'Gummy', 'Galaxy', 'Gem']
  },
  {
    id: 'johnwick',
    code: 'ESD_JohnWick',
    name: 'ESD - Sprite John Wick',
    element: 'Combate',
    rarity: 'Mythic',
    desc: 'Garante saque e troca rápida de armas, recarga acelerada e precisão cirúrgica no primeiro disparo.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_alpacalean_bass/icon.png',
    variants: ['Base']
  },
  {
    id: 'vinijr',
    code: 'ESD_ViniJr',
    name: 'ESD - Sprite Vini Jr.',
    element: 'Agilidade',
    rarity: 'Mythic',
    desc: 'Concede esquiva rápida lateral em alta velocidade e impulso prolongado de corrida.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/character_stuffrasp/icon.png',
    variants: ['Base']
  },
  {
    id: 'burntpeanut',
    code: 'ESD_BurntPeanut',
    name: 'ESD - Sprite Amendoim Tostado',
    element: 'Místico',
    rarity: 'Mythic',
    desc: 'Concede imunidade completa a chamas, poças de fogo, lava e danos de explosão térmica.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_quietpeanuts/icon.png',
    variants: ['Base']
  },
  {
    id: 'ironmouse',
    code: 'ESD_Ironmouse',
    name: 'ESD - Sprite Ironmouse',
    element: 'Cosmic',
    rarity: 'Mythic',
    desc: 'Emite pulso cósmico ressonante que desorienta adversários e concede velocidade ao esquadrão.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_gatemouse/icon.png',
    variants: ['Base']
  },
  {
    id: 'pollo',
    code: 'ESD_Pollo',
    name: 'ESD - Sprite Pollo',
    element: 'Natureza',
    rarity: 'Mythic',
    desc: 'Permite planar longas distâncias pelo mapa com sustentação aérea ao pular de qualquer altura.',
    icon: 'https://fortnite-api.com/images/cosmetics/br/backpack_purecereal/icon.png',
    variants: ['Base']
  }
];

// Gerar a coleção exata dos 117 Sprites com prefixo ESD em ID e Nome
const ALL_117_SPRITES = [];
BASE_SPRITES_CONFIG.forEach(base => {
  base.variants.forEach(v => {
    const isBase = v === 'Base';
    const variantSuffix = isBase ? '' : ` (${v})`;
    const id = `${base.code}_${v.toUpperCase()}`;
    const name = `${base.name}${variantSuffix}`;
    const rarity = v === 'Gold' || v === 'Galaxy' || v === 'Gem' || v === 'Cube' ? 'Legendary' : (v === 'Holofoil' || v === 'Quack' ? 'Epic' : base.rarity);
    const desc = `${base.desc} [Acabamento: ${v}]`;

    ALL_117_SPRITES.push({
      id,
      name,
      baseName: base.name,
      variant: v,
      element: base.element,
      rarity,
      description: desc,
      icon: base.icon,
      type: `Sprite ${base.element}`
    });
  });
});

export async function fetchElementals() {
  // 1. Tentar endpoint do servidor local / Vercel API
  try {
    const res = await apiFetch('/api/elementals', {}, 0);
    if (res && Array.isArray(res.data) && res.data.length > 0) {
      return res;
    }
  } catch (err) {
    console.warn('[API Info] Servidor local /api/elementals indisponível, consultando coleção completa.');
  }

  // 2. Consulta direta à API pública do Fortnite
  try {
    const rawRes = await fetch('https://fortnite-api.com/v2/cosmetics/br?language=pt-BR');
    if (rawRes.ok) {
      const rawJson = await rawRes.json();
      const list = rawJson.data || [];
      const dynamicEsd = list
        .filter(item => item && item.id && ESD_REGEX.test(item.id))
        .map(item => ({
          id: item.id,
          name: item.name && ESD_REGEX.test(item.name) ? item.name : `ESD - ${item.name || item.id}`,
          description: item.description || "Sprite Elemental da temporada de Fortnite.",
          icon: item.images?.icon || item.images?.featured || item.images?.smallIcon || item.icon || ALL_117_SPRITES[0].icon,
          rarity: item.rarity?.value || item.rarity?.name || item.rarity || "Epic",
          type: item.type?.displayValue || item.type?.name || item.type || "Sprite"
        }));

      if (dynamicEsd.length > 0) {
        const combined = [...dynamicEsd];
        ALL_117_SPRITES.forEach(sprite => {
          if (!combined.some(c => c.id === sprite.id)) {
            combined.push(sprite);
          }
        });

        return {
          status: "success",
          source: "https://fortnite-api.com",
          data: combined
        };
      }
    }
  } catch (e) {
    console.error('[API Error] Falha ao carregar itens da API pública:', e);
  }

  return {
    status: "success",
    source: "fortnite-sprites-dex",
    data: ALL_117_SPRITES
  };
}

export async function fetchSkins(page = 1, limit = 20, search = '', rarity = '') {
  try {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      search,
      rarity
    });
    return await apiFetch(`/api/skins?${query.toString()}`, {}, 0);
  } catch (err) {
    // Fallback gracioso client-side para modo servidor estático (npx serve public)
    if (!cachedSkinsClient) {
      try {
        const rawRes = await fetch("https://fortnite-api.com/v2/cosmetics/br?language=pt-BR");
        const rawJson = await rawRes.json();
        if (rawJson && rawJson.data) {
          cachedSkinsClient = rawJson.data.filter(item => {
            const typeId = item.type?.value?.toLowerCase() || "";
            return typeId === "outfit" || typeId === "traje";
          });
        }
      } catch (e) {
        cachedSkinsClient = [];
      }
    }

    let filtered = cachedSkinsClient || [];

    // Filtro de Busca estritamente por Nome da Skin (parcial ou completo)
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(skin => {
        const name = (skin.name || "").toLowerCase();
        return name.includes(q);
      });
    }

    // Filtro por Raridade / Série Abrangente (17 categorias)
    if (rarity.trim() && rarity.toLowerCase() !== "all") {
      const rTarget = rarity.trim().toLowerCase();
      filtered = filtered.filter(skin => {
        const skinRarity = (skin.rarity?.value || "").toLowerCase();
        const skinSeries = (skin.series?.value || "").toLowerCase();
        const skinSeriesName = (skin.series?.name || "").toLowerCase();

        if (rTarget === 'clube' || rTarget === 'crew') {
          return skinSeries.includes('clube') || skinSeries.includes('crew') || skinSeriesName.includes('clube');
        }
        if (rTarget === 'gaminglegends' || rTarget === 'lendasdosjogos') {
          return skinSeries.includes('lendas') || skinSeries.includes('gaming') || skinRarity.includes('gaming');
        }
        if (rTarget === 'shadow' || rTarget === 'sombras') {
          return skinSeries.includes('sombra') || skinSeries.includes('shadow') || skinRarity.includes('shadow');
        }
        if (rTarget === 'dark' || rTarget === 'sombria' || rTarget === 'escurido') {
          return skinSeries.includes('sombria') || skinSeries.includes('dark') || skinRarity.includes('dark');
        }
        if (rTarget === 'frozen' || rTarget === 'congelados' || rTarget === 'gelado') {
          return skinSeries.includes('congelado') || skinSeries.includes('frozen') || skinRarity.includes('frozen');
        }
        if (rTarget === 'lava' || rTarget === 'magma') {
          return skinSeries.includes('lava') || skinSeries.includes('magma') || skinRarity.includes('lava');
        }
        if (rTarget === 'slurp' || rTarget === 'glup') {
          return skinSeries.includes('glup') || skinSeries.includes('slurp') || skinRarity.includes('slurp');
        }

        return skinRarity === rTarget || 
               skinSeries === rTarget || 
               skinSeriesName.includes(rTarget) || 
               skinRarity.includes(rTarget) ||
               skinSeries.includes(rTarget);
      });
    }

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / limit) || 1;
    const safePage = Math.min(Math.max(1, page), totalPages);

    const startIndex = (safePage - 1) * limit;
    const pageItems = filtered.slice(startIndex, startIndex + limit);

    const formattedItems = pageItems.map(item => ({
      id: item.id,
      name: item.name || "Skin Sem Nome",
      description: item.description || "Sem descrição disponível.",
      rarity: item.rarity?.value || "Common",
      rarityDisplay: item.rarity?.displayValue || "Comum",
      series: item.series?.value || null,
      seriesDisplay: item.series?.displayValue || null,
      icon: item.images?.icon || item.images?.smallIcon || item.images?.featured,
      featuredIcon: item.images?.featured || item.images?.icon,
      set: item.set?.text || null
    }));

    return {
      status: "success",
      data: formattedItems,
      pagination: {
        page: safePage,
        limit,
        totalItems,
        totalPages,
        hasNextPage: safePage < totalPages,
        hasPrevPage: safePage > 1
      }
    };
  }
}

export async function fetchShop() {
  // Nota: O endpoint oficial v2/shop sem /br é a URL válida mais recente da fortnite-api.com
  const primaryUrl = 'https://fortnite-api.com/v2/shop?language=pt-BR';
  try {
    return await apiFetch(primaryUrl, {}, DEFAULT_CACHE_TTL_MS);
  } catch (err) {
    try {
      // Tentativa secundária
      return await apiFetch('https://fortnite-api.com/v2/shop/br?language=pt-BR', {}, DEFAULT_CACHE_TTL_MS);
    } catch (e2) {
      // Fallback gracioso com dados de rotação da loja
      return {
        status: 200,
        data: {
          entries: FALLBACK_SHOP_ENTRIES
        }
      };
    }
  }
}

export async function fetchNews() {
  try {
    return await apiFetch('https://fortnite-api.com/v2/news/br?language=pt-BR', {}, DEFAULT_CACHE_TTL_MS);
  } catch (err) {
    try {
      return await apiFetch('https://fortnite-api.com/v2/news?language=pt-BR', {}, DEFAULT_CACHE_TTL_MS);
    } catch (e2) {
      return {
        status: 200,
        data: {
          motds: [
            {
              id: "news_season",
              title: "Fortnite: Nova Temporada Chegou!",
              tabTitle: "BATTLE ROYALE",
              body: "Colete Elementais pelo mapa, resgate novos poderes e conquiste a Vitória Royale.",
              image: "https://cdn.fortnite-api.com/news/v2/c8becc5c614cc12118d74d629d467a99a079ef4e.gif"
            }
          ]
        }
      };
    }
  }
}

export async function fetchMap() {
  return apiFetch('https://fortnite-api.com/v1/map?language=pt-BR', {}, DEFAULT_CACHE_TTL_MS);
}

export async function fetchUserProgress(uid) {
  try {
    return await apiFetch(`/api/progress?uid=${encodeURIComponent(uid)}`, {}, 0);
  } catch (err) {
    // Fallback seguro em localStorage no modo estático
    const localData = localStorage.getItem(`fortnite_hub_progress_${uid}`);
    const parsed = localData ? JSON.parse(localData) : { uid, obtained: [], mastered: [] };
    return { status: "success", data: parsed };
  }
}

export async function saveUserProgress(uid, obtainedArray, masteredArray) {
  try {
    return await apiFetch('/api/progress', {
      method: 'POST',
      body: JSON.stringify({
        uid,
        obtained: obtainedArray,
        mastered: masteredArray
      })
    }, 0);
  } catch (err) {
    // Fallback seguro em localStorage no modo estático
    const payload = { uid, obtained: obtainedArray, mastered: masteredArray, updatedAt: new Date().toISOString() };
    localStorage.setItem(`fortnite_hub_progress_${uid}`, JSON.stringify(payload));
    return { status: "success", message: "Progresso salvo localmente!", data: payload };
  }
}
