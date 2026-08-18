// Vercel Serverless Function: Proxy de Skins (Paginação Estrita 20/página)
// Endpoint: GET /api/skins?page=1&limit=20&search=...&rarity=...

let cachedCosmetics = null;
let cacheTime = 0;
const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutos de cache em memória

async function getCosmeticsData() {
  const now = Date.now();
  if (cachedCosmetics && (now - cacheTime < CACHE_DURATION_MS)) {
    return cachedCosmetics;
  }

  try {
    const res = await fetch("https://fortnite-api.com/v2/cosmetics/br?language=pt-BR");
    if (!res.ok) {
      throw new Error(`Erro na API Fortnite-API: ${res.status}`);
    }
    const json = await res.json();
    if (json && json.data) {
      // Filtrar apenas roupas/outfits/skins
      const skinsOnly = json.data.filter(item => {
        const typeId = item.type?.value?.toLowerCase() || "";
        return typeId === "outfit" || typeId === "traje";
      });
      cachedCosmetics = skinsOnly;
      cacheTime = now;
      return skinsOnly;
    }
  } catch (err) {
    console.error("Falha ao buscar skins da fortnite-api.com:", err.message);
  }

  return cachedCosmetics || [];
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { page = "1", limit = "20", search = "", rarity = "" } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const allSkins = await getCosmeticsData();

  let filtered = allSkins;

  // Filtro de Busca exclusivamente por Nome da Skin (parcial ou completo)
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
  const totalPages = Math.ceil(totalItems / limitNum) || 1;
  const safePage = Math.min(pageNum, totalPages);

  const startIndex = (safePage - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const pageItems = filtered.slice(startIndex, endIndex);

  // Formatar retorno leve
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
    set: item.set?.text || null,
    added: item.added || null
  }));

  return res.status(200).json({
    status: "success",
    data: formattedItems,
    pagination: {
      page: safePage,
      limit: limitNum,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1
    }
  });
}
