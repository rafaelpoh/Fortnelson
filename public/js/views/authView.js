// Auth View (Login / Register Form)
import { el, clearElement, showToast } from "../services/utils.js";
import { loginUser, registerUser, getCurrentUser } from "../auth/firebase-auth.js";

export function renderAuthView(container) {
  if (!container) return;
  clearElement(container);

  const currentUser = getCurrentUser();

  const sectionHeader = el('div', { className: 'section-header' },
    el('h1', { className: 'section-title', textContent: 'Autenticação de Jogador' }),
    el('p', { className: 'section-subtitle', textContent: 'Acesse sua conta para sincronizar o progresso da Coleção de Elementais.' })
  );

  let isRegisterMode = false;

  const titleHeading = el('h2', { 
    style: { fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: '800', marginBottom: '1rem' },
    textContent: 'Entrar na Conta' 
  });

  const emailInput = el('input', {
    type: 'email',
    placeholder: 'seu.email@exemplo.com',
    className: 'search-input',
    required: true
  });

  const passwordInput = el('input', {
    type: 'password',
    placeholder: '••••••••',
    className: 'search-input',
    required: true
  });

  const submitBtn = el('button', {
    type: 'submit',
    className: 'btn btn-primary',
    style: { width: '100%', padding: '0.85rem' },
    textContent: 'Entrar'
  });

  const toggleLink = el('button', {
    type: 'button',
    className: 'btn btn-secondary',
    style: { width: '100%', marginTop: '0.75rem' },
    textContent: 'Não tem conta? Cadastre-se'
  });

  toggleLink.addEventListener('click', () => {
    isRegisterMode = !isRegisterMode;
    titleHeading.textContent = isRegisterMode ? 'Criar Nova Conta' : 'Entrar na Conta';
    submitBtn.textContent = isRegisterMode ? 'Cadastrar' : 'Entrar';
    toggleLink.textContent = isRegisterMode ? 'Já possui conta? Faça Login' : 'Não tem conta? Cadastre-se';
  });

  const form = el('form', {
    style: {
      maxWidth: '420px',
      margin: '0 auto',
      background: 'var(--bg-card)',
      padding: '2rem',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--glass-border)',
      boxShadow: 'var(--shadow-main)',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem'
    },
    onSubmit: async (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const pass = passwordInput.value.trim();

      if (!email || !pass) {
        showToast("Preencha todos os campos do formulário.", "error");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Processando...';

      try {
        if (isRegisterMode) {
          await registerUser(email, pass);
        } else {
          await loginUser(email, pass);
        }
        window.location.hash = '#/elementais';
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = isRegisterMode ? 'Cadastrar' : 'Entrar';
      }
    }
  },
    titleHeading,
    el('div', { style: { display: 'flex', flexDirection: 'column', gap: '0.4rem' } },
      el('label', { style: { fontSize: '0.85rem', color: 'var(--text-muted)' }, textContent: 'E-mail' }),
      emailInput
    ),
    el('div', { style: { display: 'flex', flexDirection: 'column', gap: '0.4rem' } },
      el('label', { style: { fontSize: '0.85rem', color: 'var(--text-muted)' }, textContent: 'Senha' }),
      passwordInput
    ),
    submitBtn,
    toggleLink
  );

  const viewWrapper = el('div', { className: 'page-view' },
    sectionHeader,
    form
  );

  container.appendChild(viewWrapper);
}
