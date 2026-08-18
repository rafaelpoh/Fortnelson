/**
 * @fileoverview Funções Puras e Utilitários Reutilizáveis (webspecs / Check-Mate v2.0)
 * Embasado em: Functional JavaScript (Michael Fogus) e OWASP Security Guidelines.
 */

/**
 * Sanitiza strings prevenindo inserção de tags HTML maliciosas (Anti-XSS)
 * @param {string} rawString 
 * @returns {string}
 */
export function sanitizeString(rawString) {
  if (typeof rawString !== 'string') return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    "/": '&#x2F;',
  };
  return rawString.replace(/[&<>"'/]/ig, (match) => map[match]);
}

/**
 * Construtor programático seguro de nós no DOM (Zero XSS / Zero innerHTML)
 * @param {string} tag - Tag HTML (ex: 'div', 'button', 'span')
 * @param {Object} props - Propriedades, atributos, dataset ou event listeners
 * @param {...(Node|string|number|Array)} children - Filhos anexados ao nó
 * @returns {HTMLElement}
 */
export function el(tag, props = {}, ...children) {
  const element = document.createElement(tag);

  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined) continue;

      if (key === 'className' || key === 'class') {
        element.className = String(value);
      } else if (key === 'textContent' || key === 'text') {
        element.textContent = String(value);
      } else if (key.startsWith('on') && typeof value === 'function') {
        const eventName = key.substring(2).toLowerCase();
        element.addEventListener(eventName, value);
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dKey, dVal] of Object.entries(value)) {
          element.dataset[dKey] = String(dVal);
        }
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(element.style, value);
      } else if (key === 'src' || key === 'href' || key === 'id' || key === 'type' || key === 'value' || key === 'placeholder') {
        element[key] = value;
      } else {
        element.setAttribute(key, String(value));
      }
    }
  }

  const flatChildren = children.flat(Infinity);
  for (const child of flatChildren) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      element.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      element.appendChild(child);
    }
  }

  return element;
}

/**
 * Esvazia com segurança um container no DOM
 * @param {HTMLElement} container 
 */
export function clearElement(container) {
  if (!container) return;
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
}

/**
 * Função de Debounce para limitação de chamadas em inputs de busca
 * @param {Function} func 
 * @param {number} delay 
 * @returns {Function}
 */
export function debounce(func, delay = 300) {
  let timeoutId = null;
  return function (...args) {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

/**
 * Formata o tempo restante em relação ao próximo reset da loja (00:00 UTC)
 * @returns {string} HH:MM:SS
 */
export function getShopResetCountdown() {
  const now = new Date();
  const nextReset = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + (now.getUTCHours() >= 0 ? 1 : 0),
    0, 0, 0
  ));

  const diffMs = nextReset.getTime() - now.getTime();
  if (diffMs <= 0) return "00:00:00";

  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return `${hours}:${minutes}:${seconds}`;
}

/**
 * Exibe notificação flutuante de toast na interface
 * @param {string} message 
 * @param {'info'|'success'|'error'} type 
 */
export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = el('div', { id: 'toast-container', className: 'toast-container' });
    document.body.appendChild(container);
  }

  const toast = el('div', { className: `toast ${type}`, textContent: message });
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3500);
}
