import { StorageManager } from './storage.js';
import { AdminQuestsModule } from './admin-quests.js';
import { AdminPanelModule } from './admin-panel.js';
import { GameCBTModule } from './game-cbt.js';
import { GameDarmaModule } from './game-darma.js';
import { GameHavenModule } from './game-haven.js';

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const initialMode = urlParams.get('mode') === 'game' ? 'game' : 'admin';

  let currentMode = initialMode;
  let currentAdminView = 'admin-soal';
  let currentGameView = 'game-peta';

  const adminQuestsMod = new AdminQuestsModule('admin-container', updateHeaderMeta);
  const adminPanelMod = new AdminPanelModule('admin-container', updateHeaderMeta);
  const gameCbtMod = new GameCBTModule('game-container', updateHeaderMeta);
  const gameDarmaMod = new GameDarmaModule('game-container', updateHeaderMeta);
  const gameHavenMod = new GameHavenModule('game-container', updateHeaderMeta);

  function updateHeaderMeta() {
    const state = StorageManager.getState();
    const schoolEl = document.getElementById('sideSchool');
    const metaEl = document.getElementById('sideMeta');
    const topScoreEl = document.getElementById('topScore');
    const mobileScoreEl = document.getElementById('mobileScore');
    const topReguEl = document.getElementById('topRegu');

    if (schoolEl) schoolEl.textContent = state.school;
    if (metaEl) metaEl.textContent = `${state.regu} · ${state.score} Poin`;
    if (topScoreEl) topScoreEl.textContent = `${state.score} Poin`;
    if (mobileScoreEl) mobileScoreEl.textContent = `${state.score} Poin`;
    if (topReguEl) topReguEl.textContent = state.regu;
  }

  function setMode(mode) {
    currentMode = mode === 'game' ? 'game' : 'admin';
    closeDrawer();
    renderCurrentView();
    updateNavList();
    updateHeaderMeta();
  }

  function switchView(viewId) {
    if (currentMode === 'admin') {
      currentAdminView = viewId;
    } else {
      currentGameView = viewId;
    }
    closeDrawer();
    renderCurrentView();
    updateNavList();
  }

  function renderCurrentView() {
    const adminContainer = document.getElementById('admin-container');
    const gameContainer = document.getElementById('game-container');

    if (currentMode === 'admin') {
      if (gameContainer) {
        gameContainer.hidden = true;
        gameContainer.innerHTML = '';
      }
      if (adminContainer) {
        adminContainer.hidden = false;
        adminContainer.innerHTML = '';
        if (currentAdminView === 'admin-soal') {
          adminQuestsMod.render();
        } else if (currentAdminView === 'admin-regu') {
          adminPanelMod.renderRegu();
        } else if (currentAdminView === 'admin-backup') {
          adminPanelMod.renderBackup();
        }
      }
    } else {
      if (adminContainer) {
        adminContainer.hidden = true;
        adminContainer.innerHTML = '';
      }
      if (gameContainer) {
        gameContainer.hidden = false;
        gameContainer.innerHTML = '';
        if (currentGameView === 'game-peta') {
          gameCbtMod.render();
        } else if (currentGameView === 'game-darma') {
          gameDarmaMod.render();
        } else if (currentGameView === 'game-haven') {
          gameHavenMod.render();
        }
      }
    }
  }

  function updateNavList() {
    const roleBtns = document.querySelectorAll('.role-btn');
    roleBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === currentMode);
    });

    const navLabel = document.getElementById('navLabel');
    if (navLabel) {
      navLabel.textContent = currentMode === 'admin' ? 'Menu Admin' : 'Menu Game';
    }

    const navList = document.getElementById('navList');
    if (!navList) return;
    navList.innerHTML = '';

    const navItems = currentMode === 'admin' ? [
      { id: 'admin-soal', label: 'Bank Soal & Pos CBT', sub: 'Tambah, ubah, dan hapus soal pilihan ganda beserta bobot poin.' },
      { id: 'admin-regu', label: 'Regu & Nilai', sub: 'Pantau ringkasan capaian, ekspor CSV, dan reset progres.' },
      { id: 'admin-backup', label: 'White-Label & Cadangan', sub: 'Atur identitas sekolah, unduh cadangan, atau impor data.' }
    ] : [
      { id: 'game-peta', label: 'Peta & CBT', sub: 'Pilih avatar Budi atau Siti dan kerjakan misi pos.' },
      { id: 'game-darma', label: 'Sandi Darma', sub: 'Tandai 10 nilai kepramukaan berawalan Sandi.' },
      { id: 'game-haven', label: 'Cendekia Haven', sub: 'Kelola panen/ternak dan verifikasi aktivitas.' }
    ];

    const activeViewId = currentMode === 'admin' ? currentAdminView : currentGameView;
    const activeMeta = navItems.find(i => i.id === activeViewId) || navItems[0];

    const modeBadge = document.getElementById('modeBadge');
    const pageTitle = document.getElementById('pageTitle');
    const pageSub = document.getElementById('pageSub');

    if (modeBadge) modeBadge.textContent = currentMode === 'admin' ? 'MODE ADMIN / GURU' : 'MODE GAME';
    if (pageTitle) pageTitle.textContent = activeMeta.label;
    if (pageSub) pageSub.textContent = activeMeta.sub;

    navItems.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nav-item ${activeViewId === item.id ? 'active' : ''}`;
      btn.textContent = item.label;
      btn.onclick = () => switchView(item.id);
      navList.appendChild(btn);
    });
  }

  function closeDrawer() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('drawerBackdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  }

  // Event Listeners
  document.querySelectorAll('.role-btn').forEach(b => {
    b.onclick = () => setMode(b.dataset.mode);
  });

  const collapseBtn = document.getElementById('collapseBtn');
  if (collapseBtn) {
    collapseBtn.onclick = () => {
      const shell = document.getElementById('shell');
      shell.classList.toggle('collapsed');
      collapseBtn.textContent = shell.classList.contains('collapsed') ? '⟩' : '⟨';
    };
  }

  const openDrawerBtn = document.getElementById('openDrawerBtn');
  if (openDrawerBtn) {
    openDrawerBtn.onclick = () => {
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('drawerBackdrop');
      if (sidebar) sidebar.classList.add('open');
      if (backdrop) backdrop.classList.add('open');
    };
  }

  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  if (closeDrawerBtn) closeDrawerBtn.onclick = closeDrawer;
  if (drawerBackdrop) drawerBackdrop.onclick = closeDrawer;

  window.onswitchmode = (e) => {
    setMode(e.detail);
  };

  // Initial setup
  renderCurrentView();
  updateNavList();
  updateHeaderMeta();

  // Ensure splash screen hides robustly
  const splash = document.getElementById('splash');
  if (splash) {
    splash.classList.add('hide');
    setTimeout(() => {
      splash.style.display = 'none';
    }, 500);
  }
});
