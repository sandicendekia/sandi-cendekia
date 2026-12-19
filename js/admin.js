import { StorageManager } from './storage.js';

export class AdminModule {
  constructor(containerId, onRenderCallback) {
    this.container = document.getElementById(containerId);
    this.onRenderCallback = onRenderCallback;
    this.editingPosId = null;
  }

  render() {
    if (!this.container) return;
    const state = StorageManager.getState();
    const posDone = state.pos.filter((p) => state.donePos[p.id]).length;
    const darmaDone = Object.values(state.doneDarma).filter(Boolean).length;

    this.container.innerHTML = `
      <!-- View 1: Bank Soal & Pos CBT -->
      <section data-admin-view="admin-soal">
        <div class="card">
          <div class="card-head">
            <h2 id="editorHeading" style="margin:0;">Tambah Pos & Soal CBT</h2>
            <button id="cancelEditBtn" type="button" class="btn btn-ghost" hidden>Batal Edit</button>
          </div>
          <div class="grid-auto" style="margin-bottom:12px;">
            <div>
              <label class="field-label" for="qTitle">Judul Pos</label>
              <input id="qTitle" type="text" placeholder="Contoh: Pos 4 — Semaphore" />
            </div>
            <div>
              <label class="field-label" for="qPts">Bobot Poin</label>
              <input id="qPts" type="number" min="5" max="200" value="25" />
            </div>
          </div>
          <div style="margin-bottom:12px;">
            <label class="field-label" for="qText">Pertanyaan CBT</label>
            <textarea id="qText" placeholder="Tulis pertanyaan untuk siswa..."></textarea>
          </div>
          <div class="grid-auto" style="margin-bottom:14px;">
            <div>
              <label class="field-label" for="opt0">Pilihan A</label>
              <input id="opt0" type="text" placeholder="Jawaban A" />
            </div>
            <div>
              <label class="field-label" for="opt1">Pilihan B</label>
              <input id="opt1" type="text" placeholder="Jawaban B" />
            </div>
            <div>
              <label class="field-label" for="opt2">Pilihan C</label>
              <input id="opt2" type="text" placeholder="Jawaban C" />
            </div>
            <div>
              <label class="field-label" for="ansIdx">Kunci Jawaban</label>
              <select id="ansIdx">
                <option value="0">Pilihan A</option>
                <option value="1">Pilihan B</option>
                <option value="2">Pilihan C</option>
              </select>
            </div>
          </div>
          <button id="savePosBtn" type="button" class="btn btn-forest" style="width:100%;">Simpan Soal ke Bank</button>
        </div>

        <div class="card">
          <h2 style="margin:0 0 12px;">Daftar Pos Aktif</h2>
          <div id="adminPosList"></div>
        </div>
      </section>

      <!-- View 2: Regu & Nilai -->
      <section data-admin-view="admin-regu" hidden>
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

      <!-- View 3: White-Label & Cadangan -->
      <section data-admin-view="admin-backup" hidden>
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

    this.renderAdminPosList();
    this.bindEvents();
  }

  switchAdminView(viewId) {
    document.querySelectorAll('[data-admin-view]').forEach(sec => {
      sec.hidden = sec.getAttribute('data-admin-view') !== viewId;
    });
  }

  renderAdminPosList() {
    const state = StorageManager.getState();
    const adminList = document.getElementById("adminPosList");
    if (!adminList) return;

    adminList.innerHTML = "";
    state.pos.forEach((p, idx) => {
      const item = document.createElement("div");
      item.className = "pos-card";
      item.innerHTML = `
        <div style="min-width:0;flex:1;">
          <strong>${p.title}</strong>
          <div class="muted">${p.q} · Kunci: ${p.opts[p.ans]} · +${p.pts} poin</div>
        </div>
      `;
      const actions = document.createElement("div");
      actions.className = "row";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-ghost";
      editBtn.textContent = "Ubah";
      editBtn.onclick = () => this.startEditPos(p);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger";
      delBtn.textContent = "Hapus";
      delBtn.onclick = () => {
        if (state.pos.length <= 1) {
          alert("Minimal harus ada 1 pos aktif.");
          return;
        }
        state.pos.splice(idx, 1);
        delete state.donePos[p.id];
        if (this.editingPosId === p.id) this.resetEditorForm();
        StorageManager.saveState(state);
        this.render();
        if (this.onRenderCallback) this.onRenderCallback();
      };

      actions.append(editBtn, delBtn);
      item.appendChild(actions);
      adminList.appendChild(item);
    });
  }

  startEditPos(pos) {
    this.editingPosId = pos.id;
    document.getElementById("editorHeading").textContent = "Ubah Pos & Soal CBT";
    document.getElementById("savePosBtn").textContent = "Perbarui Soal";
    document.getElementById("cancelEditBtn").hidden = false;
    document.getElementById("qTitle").value = pos.title;
    document.getElementById("qPts").value = String(pos.pts);
    document.getElementById("qText").value = pos.q;
    document.getElementById("opt0").value = pos.opts[0] || "";
    document.getElementById("opt1").value = pos.opts[1] || "";
    document.getElementById("opt2").value = pos.opts[2] || "";
    document.getElementById("ansIdx").value = String(pos.ans);
    document.getElementById("qTitle").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  resetEditorForm() {
    this.editingPosId = null;
    const h = document.getElementById("editorHeading");
    const s = document.getElementById("savePosBtn");
    const c = document.getElementById("cancelEditBtn");
    if (h) h.textContent = "Tambah Pos & Soal CBT";
    if (s) s.textContent = "Simpan Soal ke Bank";
    if (c) c.hidden = true;
    ["qTitle", "qText", "opt0", "opt1", "opt2"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const pts = document.getElementById("qPts");
    if (pts) pts.value = "25";
    const ans = document.getElementById("ansIdx");
    if (ans) ans.value = "0";
  }

  bindEvents() {
    const cancelBtn = document.getElementById("cancelEditBtn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => this.resetEditorForm());
    }

    const savePosBtn = document.getElementById("savePosBtn");
    if (savePosBtn) {
      savePosBtn.addEventListener("click", () => {
        const title = document.getElementById("qTitle").value.trim();
        const q = document.getElementById("qText").value.trim();
        const opts = [0, 1, 2].map((i) => document.getElementById(`opt${i}`).value.trim());
        const pts = Math.max(5, Math.min(200, Number(document.getElementById("qPts").value) || 20));
        const ans = Number(document.getElementById("ansIdx").value);

        if (!title || !q || opts.some((o) => !o)) {
          alert("Lengkapi judul, pertanyaan, dan tiga pilihan jawaban.");
          return;
        }

        const state = StorageManager.getState();
        if (this.editingPosId) {
          state.pos = state.pos.map((p) => (p.id === this.editingPosId ? { ...p, title, q, opts, ans, pts } : p));
          this.resetEditorForm();
          StorageManager.saveState(state);
          this.render();
          alert("Soal CBT diperbarui.");
        } else {
          state.pos.push({ id: `pos-${Date.now()}`, title, q, opts, ans, pts });
          this.resetEditorForm();
          StorageManager.saveState(state);
          this.render();
          alert("Soal CBT ditambahkan.");
        }
        if (this.onRenderCallback) this.onRenderCallback();
      });
    }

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
          this.render();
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

    const saveCfgBtn = document.getElementById("saveCfgBtn");
    if (saveCfgBtn) {
      saveCfgBtn.addEventListener("click", () => {
        const state = StorageManager.getState();
        state.school = document.getElementById("cfgSchool").value.trim() || "Kwartir Mandiri";
        state.regu = document.getElementById("cfgRegu").value.trim() || "Regu Mandiri";
        StorageManager.saveState(state);
        this.render();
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
            this.render();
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
