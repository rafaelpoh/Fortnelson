// SPA Hash-Based Router
import { renderNavbar } from "./components/navbar.js";
import { renderElementalsView } from "./views/elementalsView.js";
import { renderShopView } from "./views/shopView.js";
import { renderNewsView } from "./views/newsView.js";
import { renderSkinsView } from "./views/skinsView.js";
import { renderMapView } from "./views/mapView.js";
import { renderAuthView } from "./views/authView.js";

const routes = {
  '#/elementais': renderElementalsView,
  '#/loja': renderShopView,
  '#/noticias': renderNewsView,
  '#/skins': renderSkinsView,
  '#/mapa': renderMapView,
  '#/auth': renderAuthView
};

export function handleRoute() {
  const hash = window.location.hash || '#/elementais';
  const appContainer = document.getElementById('view-container');
  const navContainer = document.getElementById('navbar-container');

  if (navContainer) {
    renderNavbar(navContainer, hash);
  }

  const renderViewFn = routes[hash] || renderElementalsView;

  if (appContainer) {
    renderViewFn(appContainer);
  }
}

export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}
