import { StorageManager } from './storage.js';

export class AdminQuestsModule {
  constructor(containerId, onRenderCallback) {
    this.containerId = containerId;
    this.onRenderCallback = onRenderCallback;
    this.editingPosId = null;
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;
    const state = StorageManager.getState();

    container.innerHTML = `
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
    `;

    this.renderAdminPosList();
    this.bindEvents();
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
    const heading = document.getElementById("editorHeading");
    const saveBtn = document.getElementById("savePosBtn");
    const cancelBtn = document.getElementById("cancelEditBtn");
    if (heading) heading.textContent = "Ubah Pos & Soal CBT";
    if (saveBtn) saveBtn.textContent = "Perbarui Soal";
    if (cancelBtn) cancelBtn.hidden = false;

    const qTitle = document.getElementById("qTitle");
    const qPts = document.getElementById("qPts");
    const qText = document.getElementById("qText");
    const opt0 = document.getElementById("opt0");
    const opt1 = document.getElementById("opt1");
    const opt2 = document.getElementById("opt2");
    const ansIdx = document.getElementById("ansIdx");

    if (qTitle) qTitle.value = pos.title;
    if (qPts) qPts.value = String(pos.pts);
    if (qText) qText.value = pos.q;
    if (opt0) opt0.value = pos.opts[0] || "";
    if (opt1) opt1.value = pos.opts[1] || "";
    if (opt2) opt2.value = pos.opts[2] || "";
    if (ansIdx) ansIdx.value = String(pos.ans);
    if (qTitle) qTitle.scrollIntoView({ behavior: "smooth", block: "center" });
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
        const titleEl = document.getElementById("qTitle");
        const qEl = document.getElementById("qText");
        const opt0El = document.getElementById("opt0");
        const opt1El = document.getElementById("opt1");
        const opt2El = document.getElementById("opt2");
        const ptsEl = document.getElementById("qPts");
        const ansEl = document.getElementById("ansIdx");

        const title = titleEl ? titleEl.value.trim() : "";
        const q = qEl ? qEl.value.trim() : "";
        const opts = [opt0El, opt1El, opt2El].map((el) => el ? el.value.trim() : "");
        const pts = Math.max(5, Math.min(200, Number(ptsEl ? ptsEl.value : 20) || 20));
        const ans = Number(ansEl ? ansEl.value : 0);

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
  }
}
