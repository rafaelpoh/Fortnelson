// Tactical Map View (Clean Official Island Map with Zoom and Pan/Drag Navigation)
import { el, clearElement } from "../services/utils.js";
import { fetchMap } from "../services/api.js";

export async function renderMapView(container) {
  if (!container) return;
  clearElement(container);

  let currentZoom = 1;
  let translateX = 0;
  let translateY = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let initialTranslateX = 0;
  let initialTranslateY = 0;

  let mapImageUrl = 'https://fortnite-api.com/images/map_pt-BR.png';

  const viewWrapper = el('div', { className: 'page-view' });

  const sectionHeader = el('div', { className: 'section-header' },
    el('h1', { className: 'section-title', textContent: 'Mapa da Ilha do Fortnite' }),
    el('p', { className: 'section-subtitle', textContent: 'Explore a ilha oficial em alta definição. Use os botões de zoom ou a roda do mouse e arraste para explorar todas as regiões.' })
  );

  const mapImage = el('img', { 
    className: 'map-image', 
    src: mapImageUrl, 
    alt: 'Mapa da Ilha do Fortnite Battle Royale com Nomes dos Lugares',
    loading: 'lazy',
    onError: (e) => {
      e.target.src = 'https://fortnite-api.com/images/map.png';
    }
  });

  const mapContentLayer = el('div', { className: 'map-content-layer' },
    mapImage
  );

  // Floating Zoom Controls
  const zoomInBtn = el('button', {
    type: 'button',
    className: 'map-zoom-btn',
    title: 'Aproximar (+)',
    textContent: '+',
    onClick: (e) => {
      e.stopPropagation();
      updateZoom(currentZoom + 0.35);
    }
  });

  const zoomOutBtn = el('button', {
    type: 'button',
    className: 'map-zoom-btn',
    title: 'Afastar (−)',
    textContent: '−',
    onClick: (e) => {
      e.stopPropagation();
      updateZoom(currentZoom - 0.35);
    }
  });

  const zoomResetBtn = el('button', {
    type: 'button',
    className: 'map-zoom-btn',
    title: 'Resetar Posição e Zoom (↺)',
    textContent: '↺',
    onClick: (e) => {
      e.stopPropagation();
      translateX = 0;
      translateY = 0;
      updateZoom(1);
    }
  });

  const floatingControls = el('div', { className: 'map-floating-controls' },
    zoomInBtn,
    zoomOutBtn,
    zoomResetBtn
  );

  const mapViewport = el('div', { className: 'map-viewport' },
    mapContentLayer,
    floatingControls
  );

  const mapContainerWrapper = el('div', { className: 'map-container-wrapper' },
    mapViewport
  );

  viewWrapper.appendChild(sectionHeader);
  viewWrapper.appendChild(mapContainerWrapper);

  container.appendChild(viewWrapper);

  /**
   * Aplica a matriz de transformação com limites suaves de arrasto
   */
  function applyTransform() {
    const rect = mapViewport.getBoundingClientRect();
    const maxPanX = Math.max(0, ((currentZoom - 1) * rect.width) / 2);
    const maxPanY = Math.max(0, ((currentZoom - 1) * rect.height) / 2);

    if (currentZoom <= 1) {
      translateX = 0;
      translateY = 0;
    } else {
      translateX = Math.max(-maxPanX, Math.min(maxPanX, translateX));
      translateY = Math.max(-maxPanY, Math.min(maxPanY, translateY));
    }

    mapContentLayer.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${currentZoom})`;
  }

  function updateZoom(newZoom) {
    currentZoom = Math.min(3.0, Math.max(1, Math.round(newZoom * 10) / 10));
    applyTransform();
  }

  // --- Suporte a Pan / Arrastar com Mouse ---
  mapViewport.addEventListener('mousedown', (e) => {
    if (e.target.closest('.map-floating-controls')) return;
    
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    initialTranslateX = translateX;
    initialTranslateY = translateY;
    mapViewport.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    translateX = initialTranslateX + dx;
    translateY = initialTranslateY + dy;
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      mapViewport.classList.remove('is-dragging');
    }
  });

  // --- Suporte a Pan / Arrastar com Touch (Mobile / Tablet) ---
  mapViewport.addEventListener('touchstart', (e) => {
    if (e.target.closest('.map-floating-controls')) return;
    if (e.touches.length === 1) {
      isDragging = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      initialTranslateX = translateX;
      initialTranslateY = translateY;
      mapViewport.classList.add('is-dragging');
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;

    translateX = initialTranslateX + dx;
    translateY = initialTranslateY + dy;
    applyTransform();
  }, { passive: true });

  window.addEventListener('touchend', () => {
    if (isDragging) {
      isDragging = false;
      mapViewport.classList.remove('is-dragging');
    }
  });

  // --- Zoom com a Roda do Mouse (Wheel) ---
  mapViewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    updateZoom(currentZoom + delta);
  }, { passive: false });

  // Buscar mapa oficial atualizado da API
  try {
    const apiMap = await fetchMap();
    if (apiMap.data?.images?.pois) {
      mapImageUrl = apiMap.data.images.pois;
      mapImage.src = mapImageUrl;
    }
  } catch (e) {
    console.log("Usando imagem padrão do mapa oficial.");
  }
}
