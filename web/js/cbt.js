import { StorageManager } from './storage.js';

const sampleCbtQuestions = [
  {
    id: 1,
    question: "Apa makna utama dari Tri Satya Pramuka yang pertama terkait kewajiban terhadap Tuhan?",
    options: [
      "Menjalankan perintah Tuhan dan menjauhi larangan-Nya serta berbakti kepada orang tua",
      "Hanya beribadah saat ada kegiatan kepramukaan",
      "Menghafalkan kitab suci tanpa mengamalkannya",
      "Menyerahkan diri pada alam semesta"
    ],
    answer: 0
  },
  {
    id: 2,
    question: "Sandi manakah dalam Dasa Darma yang menekankan sikap hemat, cermat, dan bersahaja?",
    options: [
      "Sandi Karya",
      "Sandi Hemat",
      "Sandi Kesatria",
      "Sandi Setia"
    ],
    answer: 1
  }
];

export class CBTModule {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentIndex = 0;
    this.score = 0;
    this.selectedOption = null;
    this.questions = sampleCbtQuestions;
  }

  render() {
    if (!this.container) return;

    if (this.currentIndex >= this.questions.length) {
      this.renderResult();
      return;
    }

    const q = this.questions[this.currentIndex];
    let html = `
      <div class="card">
        <h3>Modul CBT: Kuis Karakter Cendekia (${this.currentIndex + 1}/${this.questions.length})</h3>
        <p style="margin-bottom: 1rem; font-size: 1.05rem;">${q.question}</p>
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
    `;

    q.options.forEach((opt, idx) => {
      html += `
        <button class="btn-wide btn-secondary cbt-option" data-index="${idx}" style="justify-content: flex-start; text-align: left; min-height: 56px;">
          <span style="font-weight: bold; margin-right: 0.75rem;">${String.fromCharCode(65 + idx)}.</span> ${opt}
        </button>
      `;
    });

    html += `
        </div>
        <button id="cbt-submit" class="btn-wide" style="margin-top: 1.5rem;" disabled>Jawab & Lanjut</button>
      </div>
    `;

    this.container.innerHTML = html;
    this.bindEvents();
  }

  bindEvents() {
    const optionBtns = this.container.querySelectorAll('.cbt-option');
    const submitBtn = document.getElementById('cbt-submit');

    optionBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        optionBtns.forEach(b => b.style.borderColor = 'transparent');
        btn.style.borderColor = 'var(--color-accent)';
        this.selectedOption = parseInt(btn.getAttribute('data-index'));
        submitBtn.disabled = false;
      });
    });

    submitBtn.addEventListener('click', () => {
      if (this.selectedOption === null) return;

      const q = this.questions[this.currentIndex];
      if (this.selectedOption === q.answer) {
        this.score += 10;
      }

      this.currentIndex++;
      this.selectedOption = null;
      this.render();

      if (this.currentIndex >= this.questions.length) {
        // Save score
        const state = StorageManager.getState();
        const newScore = state.score + this.score;
        StorageManager.saveState({ score: newScore });
      }
    });
  }

  renderResult() {
    this.container.innerHTML = `
      <div class="card" style="text-align: center; padding: 2rem;">
        <h3>Kuis CBT Selesai!</h3>
        <p style="margin: 1rem 0;">Perolehan Poin Kuis Anda: <strong>${this.score} Poin</strong></p>
        <button id="cbt-restart" class="btn-wide">Ulangi Kuis</button>
      </div>
    `;

    document.getElementById('cbt-restart').addEventListener('click', () => {
      this.currentIndex = 0;
      this.score = 0;
      this.render();
    });
  }
}
