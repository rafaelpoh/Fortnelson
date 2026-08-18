// SPA Navbar Component
import { el, clearElement } from "../services/utils.js";
import { getCurrentUser, logoutUser, subscribeAuthState } from "../auth/firebase-auth.js";

export function renderNavbar(container, currentHash = '#/elementais') {
  if (!container) return;

  clearElement(container);

  const navLinks = [
    { hash: '#/elementais', label: 'Coleção Elementais', icon: '⚡' },
    { hash: '#/loja', label: 'Loja Diária', icon: '🛒' },
    { hash: '#/noticias', label: 'Notícias', icon: '📰' },
    { hash: '#/skins', label: 'Skins (20/pág)', icon: '👕' },
    { hash: '#/mapa', label: 'Mapa Tático', icon: '🗺️' }
  ];

  const brandLogo = el('div', { className: 'nav-brand-logo', textContent: '⚡' });
  const brandText = el('span', { textContent: 'Fortnite Hub' });
  const brand = el('a', { href: '#/elementais', className: 'nav-brand' }, brandLogo, brandText);

  const navList = el('ul', { className: 'nav-links' });

  navLinks.forEach(link => {
    const isAct = currentHash === link.hash || (currentHash === '' && link.hash === '#/elementais');
    const iconSpan = el('span', { textContent: link.icon });
    const textSpan = el('span', { textContent: link.label });
    const a = el('a', { 
      href: link.hash, 
      className: `nav-item-link ${isAct ? 'active' : ''}` 
    }, iconSpan, textSpan);
    
    navList.appendChild(el('li', {}, a));
  });

  // Painel do Usuário / Autenticação
  const userPanel = el('div', { className: 'nav-user-panel' });
  
  const user = getCurrentUser();

  if (user && !user.isGuest) {
    const avatar = el('div', { 
      className: 'user-avatar', 
      textContent: (user.displayName || user.email || 'U').substring(0, 1).toUpperCase() 
    });
    const userName = el('span', { textContent: user.displayName || user.email.split('@')[0] });
    const badge = el('div', { className: 'user-badge' }, avatar, userName);

    const logoutBtn = el('button', { 
      className: 'btn btn-secondary', 
      textContent: 'Sair',
      onClick: () => logoutUser() 
    });

    userPanel.appendChild(badge);
    userPanel.appendChild(logoutBtn);
  } else {
    const loginBtn = el('a', { 
      href: '#/auth', 
      className: 'btn btn-primary', 
      textContent: 'Entrar / Cadastrar' 
    });
    userPanel.appendChild(loginBtn);
  }

  container.appendChild(brand);
  container.appendChild(navList);
  container.appendChild(userPanel);
}

// Inscrição para atualizar a Navbar automaticamente se o estado de Auth mudar
subscribeAuthState(() => {
  const navContainer = document.querySelector('.navbar');
  if (navContainer) {
    renderNavbar(navContainer, window.location.hash || '#/elementais');
  }
});
