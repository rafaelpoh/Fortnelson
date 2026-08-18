// Firebase Auth SDK v10 ESM Module Wrapper
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { showToast } from "../services/utils.js";

// Configuração Padrão do Firebase (substituível via variáveis de ambiente)
const firebaseConfig = {
  apiKey: "AIzaSyD-PlaceholderKeyForFortniteCompanionHub",
  authDomain: "fortnite-companion-hub.firebaseapp.com",
  projectId: "fortnite-companion-hub",
  storageBucket: "fortnite-companion-hub.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef1234567890"
};

let app = null;
let auth = null;

// Estado local da sessão
let currentUser = null;
const authListeners = new Set();
let isDemoMode = false;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);

  onAuthStateChanged(auth, (user) => {
    if (user) {
      currentUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email.split('@')[0],
        isGuest: false
      };
    } else if (!currentUser || !currentUser.isGuest) {
      currentUser = null;
    }
    notifyListeners();
  });
} catch (err) {
  console.warn("Firebase Auth em modo de demonstração local/guest:", err.message);
  isDemoMode = true;
}

function notifyListeners() {
  authListeners.forEach(listener => {
    try {
      listener(currentUser);
    } catch (e) {
      console.error("Erro no listener de autenticação:", e);
    }
  });
}

/**
 * Registra um callback para mudanças de estado na autenticação
 * @param {Function} callback 
 */
export function subscribeAuthState(callback) {
  authListeners.add(callback);
  callback(currentUser);
  return () => authListeners.delete(callback);
}

export function getCurrentUser() {
  if (!currentUser) {
    // Retorna usuário convidado por padrão para garantir navegação fluida
    return {
      uid: "guest_player_fn",
      email: "convidado@fortnitehub.com",
      displayName: "Jogador Convidado",
      isGuest: true
    };
  }
  return currentUser;
}

/**
 * Cadastro por E-mail e Senha
 * @param {string} email 
 * @param {string} password 
 */
export async function registerUser(email, password) {
  if (isDemoMode || !auth) {
    currentUser = {
      uid: "guest_" + Date.now(),
      email,
      displayName: email.split('@')[0],
      isGuest: false
    };
    notifyListeners();
    showToast("Conta criada com sucesso! (Modo Local)", "success");
    return currentUser;
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    showToast("Conta criada e autenticada com sucesso!", "success");
    return userCredential.user;
  } catch (error) {
    showToast(`Erro no cadastro: ${error.message}`, "error");
    throw error;
  }
}

/**
 * Login por E-mail e Senha
 * @param {string} email 
 * @param {string} password 
 */
export async function loginUser(email, password) {
  if (isDemoMode || !auth) {
    currentUser = {
      uid: "user_" + Date.now(),
      email,
      displayName: email.split('@')[0],
      isGuest: false
    };
    notifyListeners();
    showToast("Login realizado com sucesso! (Modo Local)", "success");
    return currentUser;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    showToast("Login efetuado com sucesso!", "success");
    return userCredential.user;
  } catch (error) {
    showToast(`Erro no login: ${error.message}`, "error");
    throw error;
  }
}

/**
 * Encerra a sessão atual
 */
export async function logoutUser() {
  if (auth && !currentUser?.isGuest) {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Erro ao deslogar do Firebase:", e);
    }
  }
  currentUser = null;
  notifyListeners();
  showToast("Sessão encerrada.", "info");
}
