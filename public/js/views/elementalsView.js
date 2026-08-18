// Elementals Collection View (Dynamic ESD Sprites & Persistent LocalStorage State)
import { el, clearElement, showToast } from "../services/utils.js";
import { fetchElementals, saveUserProgress } from "../services/api.js";
import { 
  syncSpritesWithStorage, 
  cycleSpriteStatus, 
  getStoredSpriteStatuses,
  SPRITE_STATUS 
} from "../services/spriteStorage.js";
import { getCurrentUser } from "../auth/firebase-auth.js";

/**
 * Cria um card Skeleton para o estado de carregamento
 * @returns {HTMLElement}
 */
function createSkeletonCard() {
  return el('div', { className: 'elemental-card elemental-skeleton' },
    el('div', { className: 'skeleton-badge-box skeleton-pulse' }),
    el('div', { className: 'skeleton-sprite-box skeleton-pulse' }),
    el('div', { className: 'skeleton-title-box skeleton-pulse' }),
    el('div', { className: 'skeleton-desc-box skeleton-pulse' }),
    el('div', { className: 'skeleton-btn-box skeleton-pulse' })
  );
}

/**
 * Renderiza o catálogo de Sprites/Elementais
 * @param {HTMLElement} container 
 */
export async function renderElementalsView(container) {
  if (!container) return;
  clearElement(container);

  const viewWrapper = el('div', { className: 'page-view' });

  const sectionHeader = el('div', { className: 'section-header' },
    el('h1', { className: 'section-title', textContent: 'Álbum de Elementais / Sprites' }),
    el('p', { className: 'section-subtitle', textContent: 'Catálogo dinâmico sincronizado via API. Clique nos cards para alternar o status: Desconhecido ➔ Encontrado ➔ Dominado (Coroa).' })
  );

  viewWrapper.appendChild(sectionHeader);

  // 1. ESTADO DE LOADING / SKELETON GRID
  const gridContainer = el('div', { className: 'elementals-grid' });
  for (let i = 0; i < 8; i++) {
    gridContainer.appendChild(createSkeletonCard());
  }
  viewWrapper.appendChild(gridContainer);
  container.appendChild(viewWrapper);

  try {
    // 2. BUSCA DINÂMICA VIA API (Prefixo ESD)
    const response = await fetchElementals();
    const rawSprites = response.data || [];

    // Cruzar dados com os status salvos no localStorage (novos sprites recebem 'desconhecido')
    const syncedSprites = syncSpritesWithStorage(rawSprites);

    clearElement(viewWrapper);
    viewWrapper.appendChild(sectionHeader);

    // 3. FALLBACK DE LISTA VAZIA (Caso nenhum sprite com prefixo ESD seja encontrado)
    if (syncedSprites.length === 0) {
      const emptyState = el('div', { className: 'elementals-empty-state' },
        el('div', { className: 'empty-state-icon', textContent: '🔮' }),
        el('h3', { className: 'empty-state-title', textContent: 'Nenhum Sprite ativo nesta temporada' }),
        el('p', { className: 'empty-state-desc', textContent: 'A Epic Games altera a rotação de Sprites/Elementais a cada temporada de Fortnite. Novos Sprites com prefixo ESD serão exibidos automaticamente assim que forem disponibilizados na API.' })
      );
      viewWrapper.appendChild(emptyState);
      return;
    }

    // 4. ESTATÍSTICAS E BARRA DE PROGRESSO
    const totalCount = syncedSprites.length;

    /**
     * Calcula a contagem atual de itens encontrados e dominados
     */
    function calculateStats() {
      const currentStatuses = getStoredSpriteStatuses();
      let foundCount = 0;
      let masteredCount = 0;

      syncedSprites.forEach(sprite => {
        const st = currentStatuses[sprite.id] || SPRITE_STATUS.UNKNOWN;
        if (st === SPRITE_STATUS.FOUND || st === SPRITE_STATUS.MASTERED) {
          foundCount++;
        }
        if (st === SPRITE_STATUS.MASTERED) {
          masteredCount++;
        }
      });

      return { foundCount, masteredCount };
    }

    const initialStats = calculateStats();

    const foundValSpan = el('span', { className: 'stat-value', textContent: `${initialStats.foundCount} / ${totalCount}` });
    const masteredValSpan = el('span', { className: 'stat-value', textContent: `${initialStats.masteredCount} / ${totalCount}` });

    const progressBarFill = el('div', { 
      className: 'progress-bar-fill',
      style: { width: `${totalCount > 0 ? (initialStats.foundCount / totalCount) * 100 : 0}%` } 
    });

    const statsOverview = el('div', { className: 'elementals-stats' },
      el('div', { className: 'stat-item' },
        el('div', { className: 'stat-icon', textContent: '💧' }),
        el('div', { className: 'stat-info' },
          foundValSpan,
          el('span', { className: 'stat-label', textContent: 'Sprites Encontrados' })
        )
      ),
      el('div', { className: 'stat-item' },
        el('div', { className: 'stat-icon', textContent: '👑' }),
        el('div', { className: 'stat-info' },
          masteredValSpan,
          el('span', { className: 'stat-label', textContent: 'Sprites Dominados' })
        )
      )
    );

    const statsContainer = el('div', { className: 'elementals-overview' },
      statsOverview,
      el('div', { className: 'progress-bar-container' }, progressBarFill)
    );

    viewWrapper.appendChild(statsContainer);

    // 5. GRID DE CARDS DO CATÁLOGO
    const grid = el('div', { className: 'elementals-grid' });

    /**
     * Renderiza o card individual de um Sprite
     * @param {Object} item 
     * @returns {HTMLElement}
     */
    function createSpriteCard(item) {
      const currentStatuses = getStoredSpriteStatuses();
      const status = currentStatuses[item.id] || SPRITE_STATUS.UNKNOWN;

      let stateClassName = 'state-unknown';
      let stateButtonText = 'Marcar como Encontrado';

      if (status === SPRITE_STATUS.FOUND) {
        stateClassName = 'state-obtained';
        stateButtonText = 'Encontrado (Clique para Dominar)';
      } else if (status === SPRITE_STATUS.MASTERED) {
        stateClassName = 'state-mastered';
        stateButtonText = '👑 Dominado (Clique para Resetar)';
      }

      const crown = el('div', { className: 'crown-indicator', textContent: '👑' });
      const badge = el('div', { className: 'elemental-badge', textContent: item.type || item.rarity || 'Item' });
      const img = el('img', { 
        className: 'elemental-sprite', 
        src: item.icon || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%2338bdf8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"/></svg>', 
        alt: item.name,
        onError: (e) => {
          e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%2338bdf8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"/></svg>';
        }
      });
      const spriteContainer = el('div', { className: 'elemental-sprite-container' }, img);
      
      const title = el('h3', { className: 'elemental-name', textContent: item.name || item.id });
      const desc = el('p', { className: 'elemental-desc', textContent: item.description || 'Sem descrição fornecida pela API.' });
      const actionBtn = el('button', { className: 'elemental-state-btn', textContent: stateButtonText });

      return el('div', {
        className: `elemental-card ${stateClassName}`,
        dataset: { id: item.id }
      },
        crown,
        badge,
        spriteContainer,
        title,
        desc,
        actionBtn
      );
    }

    syncedSprites.forEach(item => {
      grid.appendChild(createSpriteCard(item));
    });

    // 6. EVENT DELEGATION: Alternar estados reativamente com persistência
    grid.addEventListener('click', async (event) => {
      const card = event.target.closest('.elemental-card');
      if (!card) return;

      const spriteId = card.dataset.id;
      if (!spriteId) return;

      const newStatus = cycleSpriteStatus(spriteId);

      // Notificação Visual Toast
      if (newStatus === SPRITE_STATUS.FOUND) {
        showToast("Sprite marcado como Encontrado! 💧", "info");
      } else if (newStatus === SPRITE_STATUS.MASTERED) {
        showToast("Sprite DOMINADO com Coroa! 👑", "success");
      } else {
        showToast("Sprite resetado para Desconhecido.", "info");
      }

      // Atualizar o card no DOM
      let stateClassName = 'state-unknown';
      let stateButtonText = 'Marcar como Encontrado';

      if (newStatus === SPRITE_STATUS.FOUND) {
        stateClassName = 'state-obtained';
        stateButtonText = 'Encontrado (Clique para Dominar)';
      } else if (newStatus === SPRITE_STATUS.MASTERED) {
        stateClassName = 'state-mastered';
        stateButtonText = '👑 Dominado (Clique para Resetar)';
      }

      card.className = `elemental-card ${stateClassName}`;
      const btn = card.querySelector('.elemental-state-btn');
      if (btn) btn.textContent = stateButtonText;

      // Atualizar contadores do topo
      const updatedStats = calculateStats();
      foundValSpan.textContent = `${updatedStats.foundCount} / ${totalCount}`;
      masteredValSpan.textContent = `${updatedStats.masteredCount} / ${totalCount}`;
      progressBarFill.style.width = `${totalCount > 0 ? (updatedStats.foundCount / totalCount) * 100 : 0}%`;

      // Sincronização secundária em nuvem caso o usuário esteja autenticado
      try {
        const user = getCurrentUser();
        if (user && user.uid) {
          const currentStatuses = getStoredSpriteStatuses();
          const foundArray = Object.keys(currentStatuses).filter(k => currentStatuses[k] === SPRITE_STATUS.FOUND || currentStatuses[k] === SPRITE_STATUS.MASTERED);
          const masteredArray = Object.keys(currentStatuses).filter(k => currentStatuses[k] === SPRITE_STATUS.MASTERED);
          await saveUserProgress(user.uid, foundArray, masteredArray);
        }
      } catch (err) {
        console.warn("[Cloud Sync Warning] Falha na sincronização secundária:", err.message);
      }
    });

    viewWrapper.appendChild(grid);

  } catch (error) {
    clearElement(viewWrapper);
    viewWrapper.appendChild(sectionHeader);
    viewWrapper.appendChild(el('div', { 
      className: 'toast error', 
      textContent: `Não foi possível carregar os Sprites: ${error.message}` 
    }));
  }
}
