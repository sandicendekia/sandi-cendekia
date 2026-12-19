import { StorageManager } from './storage.js';

export class GameHavenModule {
  constructor(containerId, onRenderCallback) {
    this.containerId = containerId;
    this.onRenderCallback = onRenderCallback;
    this.mediaStream = null;
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    const state = StorageManager.getState();

    container.innerHTML = `
      <section data-game-view="game-haven">
        <div class="card">
          <h2 style="margin:0 0 8px;">Cendekia Haven</h2>
          <p class="muted" id="havenSummary" style="margin:0 0 14px;">
            Panen/Ternak: ${state.harvest} unit · Status verifikasi: ${state.verified ? "Terverifikasi" : "Belum dikonfirmasi"}.
          </p>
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

    this.bindEvents();
  }

  bindEvents() {
    const harvestBtn = document.getElementById("harvestBtn");
    if (harvestBtn) {
      harvestBtn.addEventListener("click", () => {
        const state = StorageManager.getState();
        state.harvest += 1;
        state.score += 5;
        StorageManager.saveState(state);
        this.render();
        if (this.onRenderCallback) this.onRenderCallback();
        alert("Panen/Ternak +1 (+5 poin).");
      });
    }

    const manualVerifyBtn = document.getElementById("manualVerifyBtn");
    if (manualVerifyBtn) {
      manualVerifyBtn.addEventListener("click", () => {
        const state = StorageManager.getState();
        state.verified = true;
        StorageManager.saveState(state);
        this.render();
        if (this.onRenderCallback) this.onRenderCallback();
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
