// Reactive Pagination Controls Component (Strict 20-items chunking)
import { el, clearElement } from "../services/utils.js";

/**
 * Renderiza os controles de paginação
 * @param {HTMLElement} container 
 * @param {Object} config - { page, totalPages, totalItems, limit: 20, onPageChange }
 */
export function renderPagination(container, { page = 1, totalPages = 1, totalItems = 0, limit = 20, onPageChange }) {
  if (!container) return;
  clearElement(container);

  if (totalPages <= 1 && totalItems === 0) return;

  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  const infoText = el('div', { className: 'pagination-info' }, 
    `Exibindo `,
    el('strong', { textContent: `${startItem}-${endItem}` }),
    ` de `,
    el('strong', { textContent: `${totalItems}` }),
    ` skins`
  );

  const controls = el('div', { className: 'pagination-controls' });

  // Botão Primeira Página (<<)
  const firstBtn = el('button', {
    className: 'page-btn',
    disabled: page <= 1,
    textContent: '«',
    onClick: () => onPageChange(1)
  });

  // Botão Anterior (<)
  const prevBtn = el('button', {
    className: 'page-btn',
    disabled: page <= 1,
    textContent: '‹',
    onClick: () => onPageChange(page - 1)
  });

  controls.appendChild(firstBtn);
  controls.appendChild(prevBtn);

  // Páginas Numéricas Dinâmicas
  const maxButtons = 5;
  let startPage = Math.max(1, page - Math.floor(maxButtons / 2));
  let endPage = Math.min(totalPages, startPage + maxButtons - 1);

  if (endPage - startPage + 1 < maxButtons) {
    startPage = Math.max(1, endPage - maxButtons + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    const isCurrent = i === page;
    const pageNumBtn = el('button', {
      className: `page-btn ${isCurrent ? 'active' : ''}`,
      textContent: String(i),
      onClick: () => {
        if (!isCurrent) onPageChange(i);
      }
    });
    controls.appendChild(pageNumBtn);
  }

  // Botão Próximo (>)
  const nextBtn = el('button', {
    className: 'page-btn',
    disabled: page >= totalPages,
    textContent: '›',
    onClick: () => onPageChange(page + 1)
  });

  // Botão Última Página (>>)
  const lastBtn = el('button', {
    className: 'page-btn',
    disabled: page >= totalPages,
    textContent: '»',
    onClick: () => onPageChange(totalPages)
  });

  controls.appendChild(nextBtn);
  controls.appendChild(lastBtn);

  container.appendChild(infoText);
  container.appendChild(controls);
}
