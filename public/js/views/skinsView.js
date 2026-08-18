// Skins Catalog View (Strict 20-items chunking, 300ms debounce search & Category Filter Modal)
import { el, clearElement, debounce, showToast } from "../services/utils.js";
import { fetchSkins } from "../services/api.js";
import { renderPagination } from "../components/pagination.js";

const SKIN_CATEGORIES = [
  { id: 'all', label: 'Todas as Categorias', icon: '✨', countEst: 2945 },
  { id: 'epic', label: 'Épica', icon: '💜', countEst: 1446 },
  { id: 'rare', label: 'Rara', icon: '💙', countEst: 514 },
  { id: 'uncommon', label: 'Incomum', icon: '💚', countEst: 255 },
  { id: 'legendary', label: 'Lendária', icon: '🧡', countEst: 145 },
  { id: 'common', label: 'Comum', icon: '🤍', countEst: 350 },
  { id: 'icon', label: 'Série Ícones', icon: '⚡', countEst: 160 },
  { id: 'marvel', label: 'Série Marvel', icon: '🔴', countEst: 110 },
  { id: 'gaminglegends', label: 'Lendas dos Jogos', icon: '🎮', countEst: 69 },
  { id: 'clube', label: 'Clube Fortnite', icon: '👑', countEst: 67 },
  { id: 'starwars', label: 'Série Star Wars', icon: '⚔️', countEst: 55 },
  { id: 'dc', label: 'Série DC', icon: '🦇', countEst: 41 },
  { id: 'frozen', label: 'Série Congelados', icon: '❄️', countEst: 15 },
  { id: 'lava', label: 'Série Lava / Magma', icon: '🔥', countEst: 11 },
  { id: 'dark', label: 'Série Sombria', icon: '🌑', countEst: 11 },
  { id: 'slurp', label: 'Série Glup', icon: '🧪', countEst: 9 },
  { id: 'shadow', label: 'Série das Sombras', icon: '👤', countEst: 9 }
];

export async function renderSkinsView(container) {
  if (!container) return;
  clearElement(container);

  let currentPage = 1;
  let currentSearch = '';
  let currentRarity = 'all';
  let totalSkinsCount = 2945;

  const viewWrapper = el('div', { className: 'page-view' });

  const sectionHeader = el('div', { className: 'section-header' },
    el('h1', { className: 'section-title', textContent: 'Catálogo Geral de Skins' }),
    el('p', { className: 'section-subtitle', textContent: 'Navegação otimizada em chunks estritos de 20 skins por página com busca inteligente por nome e filtros por categoria.' })
  );

  // Barra de Busca com Debounce (300ms)
  const searchInput = el('input', {
    type: 'text',
    className: 'search-input',
    placeholder: 'Buscar skin pelo nome (ex: Renegada, Midas, Goku, Kratos)...',
    onInput: debounce((e) => {
      currentSearch = e.target.value;
      currentPage = 1;
      loadSkinsData();
    }, 300)
  });

  const searchSpinner = el('span', { className: 'debounce-spinner', textContent: 'Buscando...' });
  const searchWrapper = el('div', { className: 'search-input-wrapper' },
    el('span', { className: 'search-icon', textContent: '🔍' }),
    searchInput,
    searchSpinner
  );

  // Barra de Ações: Pílula Ativa e Botão de Abertura do Modal de Filtros
  const activeFilterInfo = el('div', { className: 'skins-active-filter-badge' });
  const openFilterModalBtn = el('button', {
    type: 'button',
    className: 'skins-filter-modal-btn',
    onClick: () => handleOpenModal()
  },
    el('span', { textContent: '⚡' }),
    el('span', { textContent: 'Filtrar por Categoria / Raridade' }),
    el('span', { style: { fontSize: '0.75rem', opacity: 0.8 }, textContent: '▾' })
  );

  const filterActionsRow = el('div', { className: 'skins-filter-actions-row' },
    activeFilterInfo,
    openFilterModalBtn
  );

  const controlsPanel = el('div', { className: 'skins-controls-panel' },
    searchWrapper,
    filterActionsRow
  );

  const gridContainer = el('div', { className: 'skins-grid' });
  const paginationContainer = el('div', { className: 'pagination-container' });

  viewWrapper.appendChild(sectionHeader);
  viewWrapper.appendChild(controlsPanel);
  viewWrapper.appendChild(gridContainer);
  viewWrapper.appendChild(paginationContainer);

  container.appendChild(viewWrapper);

  /**
   * Atualiza a pílula visual de categoria ativa
   */
  function updateActiveFilterBadge() {
    clearElement(activeFilterInfo);

    const activeCat = SKIN_CATEGORIES.find(c => c.id === currentRarity) || SKIN_CATEGORIES[0];
    
    const iconSpan = el('span', { textContent: activeCat.icon });
    const textSpan = el('span', { textContent: `${activeCat.label} (${totalSkinsCount} skins)` });

    activeFilterInfo.appendChild(iconSpan);
    activeFilterInfo.appendChild(textSpan);

    if (currentRarity !== 'all') {
      const clearBtn = el('button', {
        type: 'button',
        className: 'btn btn-secondary',
        style: { padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: 'var(--radius-full)' },
        textContent: 'Limpar Filtro ✕',
        onClick: () => {
          currentRarity = 'all';
          currentPage = 1;
          updateActiveFilterBadge();
          loadSkinsData();
        }
      });
      activeFilterInfo.appendChild(clearBtn);
    }
  }

  /**
   * Abre o Modal com todas as 17 categorias de skins
   */
  function handleOpenModal() {
    const overlay = el('div', { className: 'skins-modal-overlay' });
    
    const title = el('div', { className: 'skins-modal-title' },
      el('span', { textContent: '⚡ Selecionar Categoria / Raridade' })
    );

    const closeBtn = el('button', {
      type: 'button',
      className: 'skins-modal-close-btn',
      textContent: '✕',
      onClick: () => closeModal()
    });

    const modalHeader = el('div', { className: 'skins-modal-header' }, title, closeBtn);
    const modalBody = el('div', { className: 'skins-modal-body' });

    SKIN_CATEGORIES.forEach(cat => {
      const isAct = currentRarity === cat.id;

      const card = el('div', {
        className: `skins-modal-card ${isAct ? 'active' : ''}`,
        onClick: () => {
          currentRarity = cat.id;
          currentPage = 1;
          updateActiveFilterBadge();
          loadSkinsData();
          closeModal();
        }
      },
        el('div', { className: 'skins-modal-card-icon', textContent: cat.icon }),
        el('div', { className: 'skins-modal-card-label', textContent: cat.label }),
        el('span', { className: 'skins-modal-card-count', textContent: cat.id === 'all' ? '2.945+' : `~${cat.countEst}` })
      );

      modalBody.appendChild(card);
    });

    const dialog = el('div', { className: 'skins-modal-dialog' }, modalHeader, modalBody);
    overlay.appendChild(dialog);

    // Fechar ao clicar fora
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    // Fechar com ESC
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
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
   * Carrega e renderiza os dados da página atual de skins (20 por página)
   */
  async function loadSkinsData() {
    clearElement(gridContainer);
    gridContainer.appendChild(el('div', { 
      style: { gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' },
      textContent: 'Carregando skins...' 
    }));

    try {
      const response = await fetchSkins(currentPage, 20, currentSearch, currentRarity);
      clearElement(gridContainer);

      const items = response.data || [];
      const pagination = response.pagination || { page: 1, totalPages: 1, totalItems: 0 };
      totalSkinsCount = pagination.totalItems || 0;
      updateActiveFilterBadge();

      if (items.length === 0) {
        gridContainer.appendChild(el('div', { 
          style: { gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' },
          textContent: 'Nenhuma skin encontrada para os filtros selecionados.' 
        }));
        renderPagination(paginationContainer, {
          page: 1,
          totalPages: 1,
          totalItems: 0,
          limit: 20,
          onPageChange: () => {}
        });
        return;
      }

      items.forEach(skin => {
        const rawRarity = (skin.rarity || skin.series || 'common').toLowerCase();
        const rarityKey = rawRarity.replace(/[^a-z0-9]/g, '');
        const iconUrl = skin.icon || skin.featuredIcon || "https://fortnite-api.com/images/cosmetics/br/cid_685_athena_commando_m_tundrayellow/icon.png";

        const img = el('img', { 
          className: 'skin-card-img', 
          src: iconUrl, 
          alt: skin.name,
          loading: 'lazy',
          onError: (e) => {
            e.target.src = "https://fortnite-api.com/images/cosmetics/br/cid_685_athena_commando_m_tundrayellow/icon.png";
          }
        });

        const media = el('div', { className: 'skin-card-media' }, img);
        
        const title = el('h3', { className: 'skin-title', textContent: skin.name });
        
        const rarityTag = el('span', { 
          className: `skin-rarity-tag rarity-${rarityKey}`, 
          textContent: skin.seriesDisplay || skin.rarityDisplay || skin.rarity 
        });

        const cardContent = el('div', { className: 'skin-card-content' },
          title,
          rarityTag
        );

        const card = el('div', { className: 'skin-card' },
          media,
          cardContent
        );

        gridContainer.appendChild(card);
      });

      // Renderizar a barra de paginação reativa
      renderPagination(paginationContainer, {
        page: pagination.page,
        totalPages: pagination.totalPages,
        totalItems: pagination.totalItems,
        limit: 20,
        onPageChange: (newPage) => {
          currentPage = newPage;
          loadSkinsData();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });

    } catch (err) {
      clearElement(gridContainer);
      gridContainer.appendChild(el('div', { 
        className: 'toast error', 
        textContent: `Erro ao buscar catálogo de skins: ${err.message}` 
      }));
    }
  }

  // Carga inicial
  updateActiveFilterBadge();
  loadSkinsData();
}
