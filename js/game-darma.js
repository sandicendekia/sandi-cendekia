import { StorageManager } from './storage.js';

const SANDI_DARMA = [
  ["Sandi Iman", "Takwa kepada Tuhan Yang Maha Esa"],
  ["Sandi Alam", "Cinta alam dan kasih sayang sesama manusia"],
  ["Sandi Kesatria", "Patriot yang sopan dan kesatria"],
  ["Sandi Musyawarah", "Patuh dan suka bermusyawarah"],
  ["Sandi Tolong", "Rela menolong dan tabah"],
  ["Sandi Karya", "Rajin, terampil, dan gembira"],
  ["Sandi Hemat", "Hemat, cermat, dan bersahaja"],
  ["Sandi Setia", "Disiplin, berani, dan setia"],
  ["Sandi Amanah", "Bertanggung jawab dan dapat dipercaya"],
  ["Sandi Hening", "Suci dalam pikiran, perkataan, dan perbuatan"]
];

export class GameDarmaModule {
  constructor(containerId, onRenderCallback) {
    this.containerId = containerId;
    this.onRenderCallback = onRenderCallback;
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    const state = StorageManager.getState();
    const darmaDone = Object.values(state.doneDarma).filter(Boolean).length;

    container.innerHTML = `
      <section data-game-view="game-darma">
        <div class="card">
          <div class="card-head">
            <h2 style="margin:0;">Sandi Darma (10 Nilai)</h2>
            <span class="pill pill-forest" id="darmaPill">${darmaDone} / 10 Tuntas</span>
          </div>
          <p class="muted" style="margin:0 0 14px;">Ketuk kartu untuk menandai capaian nilai (+10 poin) atau membatalkannya.</p>
          <div id="darmaGrid" class="darma-grid"></div>
        </div>
      </section>
    `;

    this.renderGrid();
  }

  renderGrid() {
    const state = StorageManager.getState();
    const darmaGrid = document.getElementById("darmaGrid");
    if (!darmaGrid) return;

    darmaGrid.innerHTML = "";
    SANDI_DARMA.forEach(([name, desc], idx) => {
      const done = Boolean(state.doneDarma[idx]);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `darma-tile ${done ? "done" : ""}`;
      tile.innerHTML = `
        <span class="darma-num">#${idx + 1} · ${done ? "TUNTAS" : "BELUM"}</span>
        <span class="darma-name">${name}</span>
        <span class="darma-desc">${desc}</span>
      `;
      tile.onclick = () => {
        state.doneDarma[idx] = !done;
        state.score = Math.max(0, state.score + (!done ? 10 : -10));
        StorageManager.saveState(state);
        this.render();
        if (this.onRenderCallback) this.onRenderCallback();
      };
      darmaGrid.appendChild(tile);
    });

    const darmaDone = Object.values(state.doneDarma).filter(Boolean).length;
    const pill = document.getElementById("darmaPill");
    if (pill) pill.textContent = `${darmaDone} / 10 Tuntas`;
  }
}
