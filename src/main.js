import { initBrainScene, disposeBrainScene, setSceneOpacity } from './three/brainScene.js';
import { renderNavbar } from './components/navbar.js';
import { renderLanding } from './pages/landing.js';
import { renderAuth } from './pages/auth.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderTestHub } from './pages/testHub.js';
import { renderResults, cleanupResults } from './pages/results.js';
import { api } from './utils/api.js';
import { setLanguage } from './utils/i18n.js';

const navContainer = document.getElementById('navbar-container');
const pageContainer = document.getElementById('page-container');
const canvasContainer = document.getElementById('three-canvas-container');

window.currentUser = null;

// Initialize 3D brain scene
initBrainScene(canvasContainer);

// Route handler
async function handleRoute() {
  const hash = window.location.hash || '#/';
  const parts = hash.slice(2).split('/');
  const page = parts[0] || '';
  const param = parts[1];

  // Cleanup previous page
  cleanupResults();

  // Check auth for protected routes
  const protectedPages = ['dashboard', 'tests', 'results'];
  if (protectedPages.includes(page)) {
    if (!window.currentUser) {
      try {
        const data = await api.getMe();
        window.currentUser = data.user;
        if (data.user.language_preference) {
          setLanguage(data.user.language_preference);
        }
      } catch {
        window.location.hash = '#/auth';
        return;
      }
    }
  }

  // Render navbar
  renderNavbar(navContainer, window.currentUser);

  // Route to page
  switch (page) {
    case '':
      setSceneOpacity('1');
      renderLanding(pageContainer);
      break;
    case 'auth':
      setSceneOpacity('0.4');
      renderAuth(pageContainer);
      break;
    case 'dashboard':
      setSceneOpacity('0.15');
      renderDashboard(pageContainer, window.currentUser);
      break;
    case 'tests':
      setSceneOpacity('0.08');
      renderTestHub(pageContainer);
      break;
    case 'results':
      setSceneOpacity('0.08');
      renderResults(pageContainer, param ? parseInt(param) : null);
      break;
    default:
      setSceneOpacity('1');
      renderLanding(pageContainer);
  }
}

// Listen for route changes
window.addEventListener('hashchange', handleRoute);
window.addEventListener('load', handleRoute);

// Handle auth expiry
window.addEventListener('auth:expired', () => {
  window.currentUser = null;
  window.location.hash = '#/auth';
});
