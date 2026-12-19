export class CameraVerifyModule {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.stream = null;
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="card">
        <h3>Verifikasi Kamera Cendekia Haven</h3>
        <p style="font-size: 0.9rem; color: var(--color-text-muted); margin-bottom: 1rem;">
          Gunakan verifikasi kamera lokal untuk mengonfirmasi kehadiran atau misi Haven. Jika izin ditolak, Anda dapat menggunakan mode verifikasi mandiri (manual).
        </p>
        <div id="camera-viewport" style="width:150px; height:150px; background:#111; border-radius:12px; margin: 0 auto 1rem auto; display:flex; align-items:center; justify-content:center; overflow:hidden; border:2px dashed var(--color-border);">
          <span id="camera-placeholder-text" style="font-size:0.8rem; color:#888;">Kamera Nonaktif</span>
          <video id="camera-video" autoplay playsinline style="width:100%; height:100%; object-fit:cover; display:none;"></video>
        </div>
        <div style="display:flex; gap:0.5rem; flex-direction:column;">
          <button id="btn-start-camera" class="btn-wide">Nyalakan Kamera</button>
          <button id="btn-manual-verify" class="btn-wide btn-secondary">Verifikasi Manual (Fallback)</button>
        </div>
        <div id="verify-status" style="margin-top:0.75rem; text-align:center; font-size:0.85rem;"></div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const btnStart = document.getElementById('btn-start-camera');
    const btnManual = document.getElementById('btn-manual-verify');
    const video = document.getElementById('camera-video');
    const placeholder = document.getElementById('camera-placeholder-text');
    const status = document.getElementById('verify-status');

    btnStart.addEventListener('click', async () => {
      try {
        status.textContent = 'Meminta izin kamera...';
        this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        video.srcObject = this.stream;
        video.style.display = 'block';
        placeholder.style.display = 'none';
        status.textContent = 'Kamera aktif - Verifikasi berhasil!';
        status.style.color = '#34d399';
      } catch (err) {
        console.warn('Camera access denied or unavailable', err);
        status.textContent = 'Izin kamera ditolak/tidak tersedia. Silakan gunakan Verifikasi Manual.';
        status.style.color = '#f87171';
      }
    });

    btnManual.addEventListener('click', () => {
      if (this.stream) {
        this.stream.getTracks().forEach(track => track.stop());
        this.stream = null;
      }
      video.style.display = 'none';
      placeholder.style.display = 'block';
      placeholder.textContent = 'Terverifikasi Manual';
      status.textContent = 'Verifikasi manual berhasil disimpan!';
      status.style.color = '#34d399';
    });
  }
}
