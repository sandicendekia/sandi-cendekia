import { StorageManager } from './storage.js';

export class GameCBTModule {
  constructor(containerId, onRenderCallback) {
    this.containerId = containerId;
    this.onRenderCallback = onRenderCallback;
    this.activeCbtPos = null;
    this.selectedOpt = null;
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    const state = StorageManager.getState();
    const posDone = state.pos.filter((p) => state.donePos[p.id]).length;

    container.innerHTML = `
      <section data-game-view="game-peta">
        <div class="card">
          <h2 style="margin:0 0 12px;">Pilih Avatar Penjelajah</h2>
          <div class="grid-auto" style="margin-bottom:12px;">
            <button type="button" class="avatar-btn" data-av="Budi">
              <span class="avatar-circle">
                <img src="assets/avatars/budi.png" alt="Budi" />
              </span>
              <span>Budi</span>
            </button>
            <button type="button" class="avatar-btn" data-av="Siti">
              <span class="avatar-circle">
                <img src="assets/avatars/siti.png" alt="Siti" />
              </span>
              <span>Siti</span>
            </button>
          </div>
          <div class="muted" id="gameProfileInfo">Avatar aktif: ${state.avatar} · Regu: ${state.regu} · Pos tuntas: ${posDone}/${state.pos.length}.</div>
        </div>

        <div class="card">
          <h2 style="margin:0 0 12px;">Peta Pos Kelana Cita</h2>
          <div id="gamePosList"></div>
        </div>

        <div id="cbtCard" class="card" hidden>
          <div class="card-head">
            <h2 id="cbtTitle" style="margin:0;">CBT Pos</h2>
            <button id="closeCbtBtn" type="button" class="btn btn-ghost">Tutup</button>
          </div>
          <div id="cbtBody"></div>
        </div>
      </section>
    `;

    this.renderPosList();
    this.bindEvents();
  }

  renderPosList() {
    const state = StorageManager.getState();
    const gameList = document.getElementById("gamePosList");
    if (!gameList) return;

    gameList.innerHTML = "";
    state.pos.forEach((p) => {
      const done = Boolean(state.donePos[p.id]);
      const item = document.createElement("div");
      item.className = "pos-card";
      item.innerHTML = `
        <div>
          <strong>${p.title}</strong>
          <div class="muted">${done ? "Tuntas" : "Belum dikerjakan"} · +${p.pts} poin</div>
        </div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn ${done ? "btn-ghost" : "btn-gold"}`;
      btn.textContent = done ? "Ulang CBT" : "Mulai CBT";
      btn.onclick = () => this.openCbt(p);
      item.appendChild(btn);
      gameList.appendChild(item);
    });
  }

  openCbt(pos) {
    this.activeCbtPos = pos;
    this.selectedOpt = null;
    const card = document.getElementById("cbtCard");
    if (!card) return;
    card.hidden = false;
    const titleEl = document.getElementById("cbtTitle");
    if (titleEl) titleEl.textContent = pos.title;
    const body = document.getElementById("cbtBody");
    if (!body) return;

    body.innerHTML = `<p style="font-size:1.05rem;font-weight:800;margin-top:0;">${pos.q}</p>`;

    pos.opts.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cbt-opt";
      btn.textContent = `${String.fromCharCode(65 + i)}. ${opt}`;
      btn.onclick = () => {
        this.selectedOpt = i;
        body.querySelectorAll(".cbt-opt").forEach((el, idx) => el.classList.toggle("selected", idx === i));
      };
      body.appendChild(btn);
    });

    const submit = document.createElement("button");
    submit.type = "button";
    submit.className = "btn btn-forest";
    submit.style.width = "100%";
    submit.textContent = "Kirim Jawaban";
    submit.onclick = () => {
      if (this.selectedOpt === null) {
        alert("Pilih salah satu jawaban terlebih dahulu.");
        return;
      }
      const state = StorageManager.getState();
      if (this.selectedOpt === this.activeCbtPos.ans) {
        if (!state.donePos[this.activeCbtPos.id]) {
          state.donePos[this.activeCbtPos.id] = true;
          state.score += this.activeCbtPos.pts;
          StorageManager.saveState(state);
          this.renderPosList();
          if (this.onRenderCallback) this.onRenderCallback();
        }
        alert(`Benar! +${this.activeCbtPos.pts} poin.`);
      } else {
        alert("Belum tepat, coba periksa kembali.");
      }
    };
    body.appendChild(submit);
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  bindEvents() {
    document.querySelectorAll(".avatar-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const state = StorageManager.getState();
        state.avatar = b.dataset.av;
        StorageManager.saveState(state);
        this.render();
        alert(`Avatar ${state.avatar} dipilih.`);
      });
    });

    const closeCbtBtn = document.getElementById("closeCbtBtn");
    if (closeCbtBtn) {
      closeCbtBtn.addEventListener("click", () => {
        const card = document.getElementById("cbtCard");
        if (card) card.hidden = true;
      });
    }
  }
}
