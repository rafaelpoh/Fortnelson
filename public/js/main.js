/**
 * @fileoverview Ponto de Entrada Principal da Aplicação (Entry Point - webspecs)
 * Embasado em: Clean Code (Robert C. Martin) e High Performance JavaScript (Nicholas Zakas).
 */

import { initRouter } from "./router.js";

/**
 * Inicialização controlada da Single Page Application
 */
function initApp() {
  console.info("⚡ [Fortnite Companion Hub] Inicializado conforme webspecs (ES Modules / Anti-XSS).");
  initRouter();
}

// Inicialização segura quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
