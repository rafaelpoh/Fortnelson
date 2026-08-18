// Tactical Map POI Filter Chips Component
import { el, clearElement } from "../services/utils.js";

/**
 * Renderiza os chips de filtro de POI do Mapa Tático
 * @param {HTMLElement} container 
 * @param {Set<string>} activeCategories 
 * @param {Function} onToggleCategory 
 */
export function renderPoiFilter(container, activeCategories, onToggleCategory) {
  if (!container) return;
  clearElement(container);

  const categories = [
    { id: 'extraction', label: 'Extração', icon: '🚀' },
    { id: 'key_vault', label: 'Cofres de Chave', icon: '🔑' },
    { id: 'card_vault', label: 'Cofres de Cartão', icon: '💳' },
    { id: 'campfire', label: 'Fogueiras', icon: '🔥' },
    { id: 'npc', label: 'NPCs & Mercadores', icon: '👥' },
    { id: 'poi', label: 'Cidades & Marcos', icon: '🏙️' }
  ];

  categories.forEach(cat => {
    const isActive = activeCategories.has(cat.id);
    const chip = el('button', {
      type: 'button',
      className: `poi-filter-chip ${isActive ? 'active' : ''}`,
      onClick: () => onToggleCategory(cat.id)
    },
      el('span', { textContent: cat.icon }),
      el('span', { textContent: cat.label })
    );

    container.appendChild(chip);
  });
}
