// Daily Shop View with Category Filter Modal & Live Countdown Timer
import { el, clearElement, getShopResetCountdown, showToast } from "../services/utils.js";
import { fetchShop } from "../services/api.js";

let countdownInterval = null;

const SHOP_CATEGORIES = [
  { id: 'todos', label: 'Todos os Itens', icon: '✨', desc: 'Exibir todos os cosméticos da rotação' },
  { id: 'pacotao', label: 'Pacotão', icon: '🎁', desc: 'Bundles com múltiplos cosméticos' },
  { id: 'trajes', label: 'Trajes', icon: '👕', desc: 'Skins e roupas de personagens' },
  { id: 'picaretas', label: 'Picaretas', icon: '⛏️', desc: 'Ferramentas de coleta de recursos' },
  { id: 'costas', label: 'Acessório para as Costas', icon: '🎒', desc: 'Mochilas e capas dorsais' },
  { id: 'mascotes', label: 'Mascotes', icon: '🐾', desc: 'Companheiros e sidekicks' },
  { id: 'sapatos', label: 'Sapatos', icon: '👟', desc: 'Calçados cosméticos e tênis' },
  { id: 'gestos', label: 'Gestos', icon: '💃', desc: 'Danças e emotes interativos' },
  { id: 'envelopamentos', label: 'Envelopamentos', icon: '🎨', desc: 'Camuflagens para armas e veículos' },
  { id: 'musicas', label: 'Músicas', icon: '🎵', desc: 'Faixas Jam Tracks para o festival' }
];

/**
 * Classifica a entrada da loja na categoria correspondente
 * @param {Object} entry 
 * @returns {string}
 */
function getItemCategory(entry) {
  if (entry.bundle) return 'pacotao';
  if (entry.tracks && entry.tracks.length > 0) return 'musicas';

  const brItem = entry.brItems && entry.brItems[0];
  if (!brItem) {
    if (entry.instruments) return 'musicas';
    if (entry.cars) return 'pacotao';
    return 'trajes';
  }

  const typeVal = (brItem.type?.value || '').toLowerCase();
  const typeDisp = (brItem.type?.displayValue || '').toLowerCase();

  if (typeVal === 'outfit' || typeDisp.includes('traje')) return 'trajes';
  if (typeVal === 'pickaxe' || typeDisp.includes('picareta') || typeDisp.includes('coleta')) return 'picaretas';
  if (typeVal === 'backpack' || typeDisp.includes('costas') || typeDisp.includes('mochila')) return 'costas';
  if (typeVal === 'sidekick' || typeVal === 'pet' || typeDisp.includes('mascote') || typeDisp.includes('bicho')) return 'mascotes';
  if (typeVal === 'shoe' || typeVal === 'shoes' || typeDisp.includes('sapato') || typeDisp.includes('calçado')) return 'sapatos';
  if (typeVal === 'emote' || typeVal === 'dance' || typeDisp.includes('gesto') || typeDisp.includes('dança')) return 'gestos';
  if (typeVal === 'wrap' || typeDisp.includes('envelopamento')) return 'envelopamentos';
  if (typeVal === 'music' || typeDisp.includes('música') || typeDisp.includes('som')) return 'musicas';

  return 'trajes';
}

export async function renderShopView(container) {
  if (!container) return;
  
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  clearElement(container);

  let currentCategory = 'todos';
  let shopEntries = [];
  let categoryCounts = { todos: 0 };

  const viewWrapper = el('div', { className: 'page-view' });

  const sectionHeader = el('div', { className: 'section-header' },
    el('h1', { className: 'section-title', textContent: 'Loja Diária de Cosméticos' }),
    el('p', { className: 'section-subtitle', textContent: 'Confira os itens em rotação oficial com filtragem por categorias.' })
  );

  const timerTextSpan = el('span', { className: 'timer-text', textContent: getShopResetCountdown() });
  
  const shopBanner = el('div', { className: 'shop-header-banner' },
    el('div', {},
      el('h2', { style: { fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: '800' }, textContent: 'Próxima Atualização' }),
      el('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)' }, textContent: 'A loja reseta automaticamente às 00:00 UTC' })
    ),
    el('div', { className: 'shop-timer-badge' },
      el('span', { className: 'timer-icon', textContent: '⏳' }),
      timerTextSpan
    )
  );

  // Barra de Controle do Filtro por Modal
  const activeCategoryInfo = el('div', { className: 'shop-active-filter-info' });
  const openFilterModalBtn = el('button', {
    type: 'button',
    className: 'shop-filter-open-btn',
    onClick: () => handleOpenModal()
  },
    el('span', { textContent: '⚡' }),
    el('span', { textContent: 'Filtrar por Categoria' }),
    el('span', { style: { fontSize: '0.75rem', opacity: 0.8 }, textContent: '▾' })
  );

  const filterBar = el('div', { className: 'shop-filter-bar' },
    activeCategoryInfo,
    openFilterModalBtn
  );

  const gridContainer = el('div', { className: 'shop-grid' });

  viewWrapper.appendChild(sectionHeader);
  viewWrapper.appendChild(shopBanner);
  viewWrapper.appendChild(filterBar);
  viewWrapper.appendChild(gridContainer);

  // Loading Indicator
  const loadingIndicator = el('div', { 
    style: { textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' },
    textContent: 'Consultando rotação da Loja do Fortnite...' 
  });
  gridContainer.appendChild(loadingIndicator);
  container.appendChild(viewWrapper);

  // Iniciar Cronômetro Regressivo a cada 1 segundo
  countdownInterval = setInterval(() => {
    timerTextSpan.textContent = getShopResetCountdown();
  }, 1000);

  /**
   * Atualiza a pílula de categoria ativa na barra superior
   */
  function updateActiveFilterBar() {
    clearElement(activeCategoryInfo);

    const activeCatObj = SHOP_CATEGORIES.find(c => c.id === currentCategory) || SHOP_CATEGORIES[0];
    const count = categoryCounts[currentCategory] || 0;

    const iconSpan = el('span', { textContent: activeCatObj.icon });
    const labelSpan = el('span', { textContent: `${activeCatObj.label} (${count})` });
    const pill = el('div', { className: 'shop-active-pill' }, iconSpan, labelSpan);

    activeCategoryInfo.appendChild(pill);

    if (currentCategory !== 'todos') {
      const clearBtn = el('button', {
        type: 'button',
        className: 'btn btn-secondary',
        style: { padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: 'var(--radius-full)' },
        textContent: 'Limpar Filtro ✕',
        onClick: () => {
          currentCategory = 'todos';
          updateActiveFilterBar();
          renderGrid();
        }
      });
      activeCategoryInfo.appendChild(clearBtn);
    }
  }

  /**
   * Abre o Modal de Seleção de Categorias
   */
  function handleOpenModal() {
    if (shopEntries.length === 0) {
      showToast("Aguarde o carregamento da loja...", "info");
      return;
    }

    // Criação programática do Modal Glassmorphism (Zero innerHTML)
    const overlay = el('div', { className: 'shop-modal-overlay' });
    
    const titleSpan = el('span', { textContent: '⚡ Selecionar Categoria da Loja' });
    const closeBtn = el('button', {
      type: 'button',
      className: 'shop-modal-close-btn',
      textContent: '✕',
      onClick: () => closeModal()
    });

    const modalHeader = el('div', { className: 'shop-modal-header' },
      el('div', { className: 'shop-modal-title' }, titleSpan),
      closeBtn
    );

    const modalBody = el('div', { className: 'shop-modal-body' });

    SHOP_CATEGORIES.forEach(cat => {
      const count = categoryCounts[cat.id] || 0;
      const isAct = currentCategory === cat.id;

      const card = el('div', {
        className: `shop-modal-card ${isAct ? 'active' : ''}`,
        onClick: () => {
          currentCategory = cat.id;
          updateActiveFilterBar();
          renderGrid();
          closeModal();
        }
      },
        el('div', { className: 'shop-modal-card-icon', textContent: cat.icon }),
        el('div', { className: 'shop-modal-card-label', textContent: cat.label }),
        el('span', { className: 'shop-modal-card-count', textContent: `${count} itens` })
      );

      modalBody.appendChild(card);
    });

    const dialog = el('div', { className: 'shop-modal-dialog' }, modalHeader, modalBody);
    overlay.appendChild(dialog);

    // Fechar modal ao clicar fora
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    // Fechar ao pressionar tecla ESC
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    function closeModal() {
      window.removeEventListener('keydown', handleKeyDown);
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.2s ease';
      setTimeout(() => overlay.remove(), 200);
    }

    document.body.appendChild(overlay);
  }

  /**
   * Renderiza os cards da categoria selecionada
   */
  function renderGrid() {
    clearElement(gridContainer);

    const filtered = currentCategory === 'todos' 
      ? shopEntries 
      : shopEntries.filter(e => getItemCategory(e) === currentCategory);

    if (filtered.length === 0) {
      gridContainer.appendChild(el('div', { 
        style: { gridColumn: '1 / -1', textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' },
        textContent: 'Nenhum item disponível nesta categoria na rotação atual.' 
      }));
      return;
    }

    filtered.forEach(entry => {
      const brItem = entry.brItems && entry.brItems[0];
      const track = entry.tracks && entry.tracks[0];
      const instrument = entry.instruments && entry.instruments[0];
      const car = entry.cars && entry.cars[0];

      // Resolução do Nome
      const name = entry.bundle?.name || 
                   brItem?.name || 
                   (track ? `${track.title} - ${track.artist}` : '') ||
                   instrument?.name || 
                   car?.name || 
                   entry.devName?.replace(/^\[VIRTUAL\]\d+\s*x\s*/, '').split(',')[0]?.trim() || 
                   "Cosmético Fortnite";

      // Resolução do Tipo
      const typeName = entry.bundle ? "Pacotão" :
                       brItem?.type?.displayValue ||
                       (track ? "Música (Jam Track)" : "") ||
                       instrument?.type?.displayValue ||
                       (car ? "Veículo" : "Cosmético");

      // Resolução da Raridade
      const rawRarity = brItem?.series?.value || brItem?.rarity?.value || entry.rarity?.value || 'rare';
      const rarityVal = rawRarity.toLowerCase().replace(/[^a-z0-9]/g, '');

      // Preço em V-Bucks
      const price = entry.finalPrice || entry.regularPrice || 800;

      // Resolução da Imagem Oficial
      const iconUrl = entry.bundle?.image ||
                      entry.newDisplayAsset?.renderImages?.[0]?.image ||
                      brItem?.images?.featured ||
                      brItem?.images?.icon ||
                      brItem?.images?.smallIcon ||
                      track?.albumArt ||
                      instrument?.images?.large ||
                      instrument?.images?.small ||
                      car?.images?.large ||
                      car?.images?.small ||
                      "https://fortnite-api.com/images/cosmetics/br/cid_685_athena_commando_m_tundrayellow/icon.png";

      const rarityBar = el('div', { className: `shop-card-rarity-bar rarity-${rarityVal}` });
      
      const img = el('img', { 
        className: 'shop-card-img', 
        src: iconUrl, 
        alt: name, 
        loading: 'lazy',
        onError: (e) => {
          e.target.src = "https://fortnite-api.com/images/cosmetics/br/cid_685_athena_commando_m_tundrayellow/icon.png";
        }
      });
      
      const mediaContainer = el('div', { className: 'shop-card-media' }, img);

      const title = el('h3', { className: 'shop-item-name', textContent: name });
      const typeSpan = el('span', { className: 'shop-item-type', textContent: typeName });

      const vbucksIcon = el('span', { className: 'vbucks-icon', textContent: 'V' });
      const priceSpan = el('span', { textContent: `${price}` });
      const vbucksBadge = el('div', { className: 'vbucks-badge' }, vbucksIcon, priceSpan);

      const footer = el('div', { className: 'shop-card-footer' },
        el('span', { style: { fontSize: '0.75rem', color: 'var(--text-dim)' }, textContent: 'Valor' }),
        vbucksBadge
      );

      const cardBody = el('div', { className: 'shop-card-body' },
        el('div', {}, title, typeSpan),
        footer
      );

      const card = el('div', { className: 'shop-card' },
        mediaContainer,
        rarityBar,
        cardBody
      );

      gridContainer.appendChild(card);
    });
  }

  // Inicializar a barra de filtro
  updateActiveFilterBar();

  try {
    const shopData = await fetchShop();
    clearElement(gridContainer);

    shopEntries = shopData.data?.entries || shopData.data?.daily?.entries || shopData.data?.featured?.entries || [];

    if (!shopEntries || shopEntries.length === 0) {
      gridContainer.appendChild(el('div', { 
        style: { gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' },
        textContent: 'Nenhum item encontrado na rotação atual.' 
      }));
      return;
    }

    // Contagem de itens por categoria
    categoryCounts = { todos: shopEntries.length };
    shopEntries.forEach(e => {
      const cat = getItemCategory(e);
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    updateActiveFilterBar();
    renderGrid();

  } catch (err) {
    clearElement(gridContainer);
    gridContainer.appendChild(el('div', { 
      className: 'toast error', 
      textContent: `Erro ao carregar a loja diária: ${err.message}` 
    }));
  }
}
