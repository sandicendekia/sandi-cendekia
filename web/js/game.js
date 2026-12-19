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

export class GameModule {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.activeCbtPos = null;
    this.selectedOpt = null;
    this.mediaStream = null;
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <!-- Game 1: Peta & CBT -->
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
          <div class="muted" id="gameProfileInfo"></div>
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

      <!-- Game 2: Sandi Darma -->
      <section data-game-view="game-darma" hidden>
        <div class="card">
          <div class="card-head">
            <h2 style="margin:0;">Sandi Darma (10 Nilai)</h2>
            <span class="pill pill-forest" id="darmaPill">0 / 10 Tuntas</span>
          </div>
          <p class="muted" style="margin:0 0 14px;">Ketuk kartu untuk menandai capaian nilai (+10 poin) atau membatalkannya.</p>
          <div id="darmaGrid" class="darma-grid"></div>
        </div>
      </section>

      <!-- Game 3: Cendekia Haven -->
      <section data-game-view="game-haven" hidden>
        <div class="card">
          <h2 style="margin:0 0 8px;">Cendekia Haven</h2>
          <p class="muted" id="havenSummary" style="margin:0 0 14px;"></p>
          <div class="row" style="margin-bottom:14px;">
            <button id="harvestBtn" type="button" class="btn btn-gold">+ Panen / Ternak (+5 Poin)</button>
            <button id="manualVerifyBtn" type="button" class="btn btn-forest">Konfirmasi Manual</button>
          </div>
          <div class="row" style="margin-bottom:12px;">
            <button id="camStartBtn" type="button" class="btn btn-ghost">Buka Kamera</button>
            <button id="camStopBtn" type="button" class="btn btn-ghost">Tutup Kamera</button>
          </div>
          <video id="camVideo" playsinline muted hidden></video>
          <div id="camStatus" class="muted" style="margin-top:10px;">Kamera siap atau gunakan konfirmasi manual jika izin ditolak.</div>
        </div>
      </section>
    `;

    this.renderGameContent();
    this.bindEvents();
  }

  switchGameView(viewId) {
    document.querySelectorAll('[data-game-view]').forEach(sec => {
      sec.hidden = sec.getAttribute('data-game-view') !== viewId;
    });
  }

  renderGameContent() {
    const state = StorageManager.getState();
    const posDone = state.pos.filter((p) => state.donePos[p.id]).length;
    const darmaDone = Object.values(state.doneDarma).filter(Boolean).length;

    // Avatar
    document.querySelectorAll(".avatar-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.av === state.avatar);
    });
    const info = document.getElementById("gameProfileInfo");
    if (info) {
      info.textContent = `Avatar aktif: ${state.avatar} · Regu: ${state.regu} · Pos tuntas: ${posDone}/${state.pos.length}.`;
    }

    // Pos List
    const gameList = document.getElementById("gamePosList");
    if (gameList) {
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

    // Sandi Darma
    const darmaGrid = document.getElementById("darmaGrid");
    if (darmaGrid) {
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
          this.renderGameContent();
          window.dispatchEvent(new CustomEvent('state-updated'));
        };
        darmaGrid.appendChild(tile);
      });
      const pill = document.getElementById("darmaPill");
      if (pill) pill.textContent = `${darmaDone} / 10 Tuntas`;
    }

    // Haven
    const havenSummary = document.getElementById("havenSummary");
    if (havenSummary) {
      havenSummary.textContent = `Panen/Ternak: ${state.harvest} unit · Status verifikasi: ${state.verified ? "Terverifikasi" : "Belum dikonfirmasi"}.`;
    }
  }

  openCbt(pos) {
    this.activeCbtPos = pos;
    this.selectedOpt = null;
    const card = document.getElementById("cbtCard");
    if (!card) return;
    card.hidden = false;
    document.getElementById("cbtTitle").textContent = pos.title;
    const body = document.getElementById("cbtBody");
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
          this.renderGameContent();
          window.dispatchEvent(new CustomEvent('state-updated'));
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
        this.renderGameContent();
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

    const harvestBtn = document.getElementById("harvestBtn");
    if (harvestBtn) {
      harvestBtn.addEventListener("click", () => {
        const state = StorageManager.getState();
        state.harvest += 1;
        state.score += 5;
        StorageManager.saveState(state);
        this.renderGameContent();
        window.dispatchEvent(new CustomEvent('state-updated'));
        alert("Panen/Ternak +1 (+5 poin).");
      });
    }

    const manualVerifyBtn = document.getElementById("manualVerifyBtn");
    if (manualVerifyBtn) {
      manualVerifyBtn.addEventListener("click", () => {
        const state = StorageManager.getState();
        state.verified = true;
        StorageManager.saveState(state);
        this.renderGameContent();
        alert("Aktivitas dikonfirmasi manual.");
      });
    }

    const camStartBtn = document.getElementById("camStartBtn");
    if (camStartBtn) {
      camStartBtn.addEventListener("click", async () => {
        const video = document.getElementById("camVideo");
        const status = document.getElementById("camStatus");
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          if (status) status.textContent = "Kamera tidak didukung di browser ini. Gunakan Konfirmasi Manual.";
          return;
        }
        try {
          this.mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
          video.srcObject = this.mediaStream;
          video.hidden = false;
          await video.play();
          if (status) status.textContent = "Kamera aktif untuk verifikasi lapangan.";
        } catch {
          if (status) status.textContent = "Izin kamera ditolak atau tidak tersedia. Gunakan Konfirmasi Manual.";
        }
      });
    }

    const camStopBtn = document.getElementById("camStopBtn");
    if (camStopBtn) {
      camStopBtn.addEventListener("click", () => {
        if (this.mediaStream) {
          this.mediaStream.getTracks().forEach((t) => t.stop());
          this.mediaStream = null;
        }
        const video = document.getElementById("camVideo");
        if (video) video.hidden = true;
        const status = document.getElementById("camStatus");
        if (status) status.textContent = "Kamera ditutup.";
      });
    }
  }
}
