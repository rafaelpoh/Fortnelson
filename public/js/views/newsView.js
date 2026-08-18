// Official News Feed View (Battle Royale Season Announcements & Patch Notes)
import { el, clearElement } from "../services/utils.js";
import { fetchNews } from "../services/api.js";

export async function renderNewsView(container) {
  if (!container) return;
  clearElement(container);

  const viewWrapper = el('div', { className: 'page-view' });

  const sectionHeader = el('div', { className: 'section-header' },
    el('h1', { className: 'section-title', textContent: 'Notícias Oficiais do Fortnite' }),
    el('p', { className: 'section-subtitle', textContent: 'Fique por dentro das últimas atualizações da temporada, eventos especiais e notas de patch oficiais.' })
  );

  viewWrapper.appendChild(sectionHeader);

  const loadingIndicator = el('div', { 
    style: { textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' },
    textContent: 'Carregando feed de notícias oficiais...' 
  });
  viewWrapper.appendChild(loadingIndicator);
  container.appendChild(viewWrapper);

  try {
    const newsData = await fetchNews();
    loadingIndicator.remove();

    // Extração resiliente de notícias da API (suporta /v2/news/br e /v2/news)
    const motds = newsData.data?.motds || newsData.data?.br?.motds || newsData.data?.news?.motds || [];

    if (!motds || motds.length === 0) {
      viewWrapper.appendChild(el('div', { 
        style: { textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' },
        textContent: 'Nenhuma notícia encontrada no momento.' 
      }));
      return;
    }

    const grid = el('div', { 
      style: { 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
        gap: '1.75rem' 
      } 
    });

    motds.forEach(item => {
      const title = item.title || item.tabTitle || "Comunicado Oficial";
      const body = item.body || "Confira os detalhes completos no jogo.";
      const imgUrl = item.image || item.tileImage || "https://cdn.fortnite-api.com/news/v2/c8becc5c614cc12118d74d629d467a99a079ef4e.gif";
      const tabTitle = item.tabTitle || "BATTLE ROYALE";

      const banner = el('img', {
        src: imgUrl,
        alt: title,
        style: { width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block' },
        loading: 'lazy',
        onError: (e) => {
          e.target.src = "https://cdn.fortnite-api.com/news/v2/c8becc5c614cc12118d74d629d467a99a079ef4e.gif";
        }
      });

      const badge = el('span', {
        style: {
          display: 'inline-block',
          alignSelf: 'flex-start',
          padding: '0.25rem 0.65rem',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(56, 189, 248, 0.15)',
          color: 'var(--primary-accent)',
          fontSize: '0.75rem',
          fontWeight: '800',
          textTransform: 'uppercase',
          marginBottom: '0.75rem'
        },
        textContent: tabTitle
      });

      const heading = el('h3', {
        style: { 
          fontFamily: 'var(--font-heading)', 
          fontSize: '1.25rem', 
          fontWeight: '800', 
          lineHeight: '1.3',
          marginBottom: '0.6rem',
          color: 'var(--text-main)'
        },
        textContent: title
      });

      const desc = el('p', {
        style: { 
          fontSize: '0.9rem', 
          color: 'var(--text-muted)', 
          lineHeight: '1.6' 
        },
        textContent: body
      });

      const card = el('div', {
        style: {
          background: 'var(--bg-card)',
          backdropFilter: 'var(--backdrop-blur)',
          WebkitBackdropFilter: 'var(--backdrop-blur)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-main)',
          transition: 'var(--transition-smooth)'
        },
        onMouseenter: (e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
        },
        onMouseleave: (e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.borderColor = 'var(--glass-border)';
        }
      },
        banner,
        el('div', { style: { padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: '1' } },
          badge,
          heading,
          desc
        )
      );

      grid.appendChild(card);
    });

    viewWrapper.appendChild(grid);

  } catch (err) {
    loadingIndicator.remove();
    viewWrapper.appendChild(el('div', { 
      className: 'toast error', 
      textContent: `Erro ao carregar notícias: ${err.message}` 
    }));
  }
}
