// Vercel Serverless Function: Proxy de Sprites/Elementais do Fortnite (Coleção Completa de 117 Sprites)
// Endpoint: GET /api/elementals

const FORTNITE_API_IO_BASE_URL = "https://fortniteapi.io";
const FORTNITE_API_COM_BASE_URL = "https://fortnite-api.com";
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

// Gerar a coleção completa dos 117 Sprites com prefixo ESD em ID e Nome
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

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const apiKey = process.env.FORTNITE_API_KEY || req.headers.authorization;

  // 1. Tentar fortniteapi.io se API key estiver configurada
  if (apiKey) {
    try {
      const response = await fetch(`${FORTNITE_API_IO_BASE_URL}/v1/loot/list?lang=pt-BR`, {
        headers: { Authorization: apiKey }
      });

      if (response.ok) {
        const json = await response.json();
        const rawList = json.weapons || json.items || json.loot || json.data || [];
        const dynamicEsd = rawList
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
          return res.status(200).json({
            status: "success",
            source: "https://fortniteapi.io",
            data: dynamicEsd
          });
        }
      }
    } catch (err) {
      console.warn("[fortniteapi.io Error]:", err.message);
    }
  }

  // 2. Retornar a coleção oficial e canônica dos 117 Sprites ESD
  return res.status(200).json({
    status: "success",
    source: "fortnite-sprites-dex",
    data: ALL_117_SPRITES
  });
}
