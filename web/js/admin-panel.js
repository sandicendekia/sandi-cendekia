import { StorageManager } from './storage.js';

export class AdminPanelModule {
  constructor(containerId, onRenderCallback) {
    this.containerId = containerId;
    this.onRenderCallback = onRenderCallback;
  }

  renderRegu() {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    const state = StorageManager.getState();
    const posDone = state.pos.filter((p) => state.donePos[p.id]).length;
    const darmaDone = Object.values(state.doneDarma).filter(Boolean).length;

    container.innerHTML = `
      <section data-admin-view="admin-regu">
        <div class="card">
          <h2 style="margin:0 0 12px;">Ringkasan Regu & Capaian</h2>
          <div class="grid-auto" style="margin-bottom:16px;">
            <div class="stat-box">
              <div class="muted">Skor Regu</div>
              <div class="stat-val" id="statScore">${state.score}</div>
            </div>
            <div class="stat-box">
              <div class="muted">Pos CBT Tuntas</div>
              <div class="stat-val" id="statPos">${posDone}/${state.pos.length}</div>
            </div>
            <div class="stat-box">
              <div class="muted">Sandi Darma</div>
              <div class="stat-val" id="statDarma">${darmaDone}/10</div>
            </div>
            <div class="stat-box">
              <div class="muted">Panen & Verifikasi</div>
              <div class="stat-val" id="statHaven">${state.harvest} · ${state.verified ? "OK" : "Belum"}</div>
            </div>
          </div>
          <div class="row">
            <button id="exportCsvBtn" type="button" class="btn btn-gold">Ekspor Nilai (CSV)</button>
            <button id="resetProgressBtn" type="button" class="btn btn-danger">Reset Progres Siswa</button>
            <button id="previewGameBtn" type="button" class="btn btn-forest">Buka Mode Game</button>
          </div>
        </div>
      </section>
    `;
    this.bindReguEvents();
  }

  renderBackup() {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    const state = StorageManager.getState();

    container.innerHTML = `
      <section data-admin-view="admin-backup">
        <div class="card">
          <h2 style="margin:0 0 12px;">Identitas White-Label</h2>
          <div class="grid-auto" style="margin-bottom:12px;">
            <div>
              <label class="field-label" for="cfgSchool">Nama Sekolah / Kwartir</label>
              <input id="cfgSchool" type="text" value="${state.school}" placeholder="Contoh: SDN 1 Cendekia" />
            </div>
            <div>
              <label class="field-label" for="cfgRegu">Nama Regu Default</label>
              <input id="cfgRegu" type="text" value="${state.regu}" placeholder="Contoh: Regu Harimau" />
            </div>
          </div>
          <p class="muted" style="margin:0 0 14px;">
            Branding &amp; Splash: aset visual mengikuti tema <strong>Sandi Cendekia</strong>. Untuk pembungkusan APK Android, arahkan start URL ke <code>?mode=game</code>.
          </p>
          <button id="saveCfgBtn" type="button" class="btn btn-forest">Simpan Identitas</button>
        </div>

        <div class="card">
          <h2 style="margin:0 0 8px;">Cadangan &amp; Pemulihan Data</h2>
          <p class="muted" style="margin:0 0 14px;">
            Unduh berkas cadangan atau pulihkan bank soal dan progres dari berkas yang sudah disimpan.
          </p>
          <div class="row">
            <button id="downloadJsonBtn" type="button" class="btn btn-gold">Unduh Cadangan (.json)</button>
            <label class="btn btn-ghost" for="importFileInput" style="cursor:pointer;">Pilih Berkas Impor</label>
            <input id="importFileInput" type="file" accept=".json,application/json" hidden />
            <button id="openImportModalBtn" type="button" class="btn btn-ghost">Tempel Teks Cadangan</button>
          </div>
        </div>
      </section>
    `;
    this.bindBackupEvents();
  }

  bindReguEvents() {
    const exportCsvBtn = document.getElementById("exportCsvBtn");
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener("click", () => {
        const state = StorageManager.getState();
        const posDone = state.pos.filter((p) => state.donePos[p.id]).length;
        const darmaDone = Object.values(state.doneDarma).filter(Boolean).length;
        const rows = [
          ["Sekolah", "Regu", "Avatar", "Skor", "Pos Tuntas", "Total Pos", "Sandi Darma", "Panen", "Terverifikasi"],
          [state.school, state.regu, state.avatar, state.score, posDone, state.pos.length, `${darmaDone}/10`, state.harvest, state.verified ? "Ya" : "Tidak"]
        ];
        const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "sandi-cendekia-rekap.csv";
        a.click();
        URL.revokeObjectURL(url);
        alert("Rekap CSV diunduh.");
      });
    }

    const resetProgressBtn = document.getElementById("resetProgressBtn");
    if (resetProgressBtn) {
      resetProgressBtn.addEventListener("click", () => {
        if (confirm("Yakin ingin mereset seluruh progres siswa?")) {
          const state = StorageManager.getState();
          state.score = 0;
          state.harvest = 0;
          state.verified = false;
          state.donePos = {};
          state.doneDarma = {};
          StorageManager.saveState(state);
          this.renderRegu();
          alert("Progres siswa direset.");
          if (this.onRenderCallback) this.onRenderCallback();
        }
      });
    }

    const previewGameBtn = document.getElementById("previewGameBtn");
    if (previewGameBtn) {
      previewGameBtn.addEventListener("click", () => {
        window.dispatchEvent(new CustomEvent('switch-mode', { detail: 'game' }));
      });
    }
  }

  bindBackupEvents() {
    const saveCfgBtn = document.getElementById("saveCfgBtn");
    if (saveCfgBtn) {
      saveCfgBtn.addEventListener("click", () => {
        const schoolInput = document.getElementById("cfgSchool");
        const reguInput = document.getElementById("cfgRegu");
        const state = StorageManager.getState();
        state.school = schoolInput ? schoolInput.value.trim() || "Kwartir Mandiri" : "Kwartir Mandiri";
        state.regu = reguInput ? reguInput.value.trim() || "Regu Mandiri" : "Regu Mandiri";
        StorageManager.saveState(state);
        this.renderBackup();
        alert("Identitas white-label disimpan.");
        if (this.onRenderCallback) this.onRenderCallback();
      });
    }

    const downloadJsonBtn = document.getElementById("downloadJsonBtn");
    if (downloadJsonBtn) {
      downloadJsonBtn.addEventListener("click", () => {
        const state = StorageManager.getState();
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "sandi-cendekia-backup.json";
        a.click();
        URL.revokeObjectURL(url);
        alert("Cadangan JSON diunduh.");
      });
    }

    const importFileInput = document.getElementById("importFileInput");
    if (importFileInput) {
      importFileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ""));
            StorageManager.saveState(parsed);
            this.renderBackup();
            alert("Cadangan berhasil dipulihkan.");
            if (this.onRenderCallback) this.onRenderCallback();
          } catch {
            alert("Gagal membaca JSON.");
          }
        };
        reader.readAsText(file);
        e.target.value = "";
      });
    }

    const openModalBtn = document.getElementById("openImportModalBtn");
    if (openModalBtn) {
      openModalBtn.addEventListener("click", () => {
        const modal = document.getElementById("importModal");
        if (modal) modal.classList.add("open");
      });
    }
  }
}
