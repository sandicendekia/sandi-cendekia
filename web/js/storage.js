import questsSeed from '../data/quests-seed.json' with { type: 'json' };

const STORAGE_KEY = 'sandi_cendekia_state_v1';

const defaultState = {
  school: 'Kwartir Mandiri',
  regu: 'Regu Mandiri',
  avatar: 'Budi',
  score: 0,
  harvest: 0,
  verified: false,
  donePos: {},
  doneDarma: {},
  pos: questsSeed,
  lastActive: Date.now()
};

export const StorageManager = {
  getState() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return defaultState;
      const parsed = JSON.parse(data);
      return { ...defaultState, ...parsed };
    } catch (e) {
      console.error('Failed to load state from localStorage', e);
      return defaultState;
    }
  },

  saveState(newState) {
    try {
      const currentState = this.getState();
      const updated = { ...currentState, ...newState, lastActive: Date.now() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
      return null;
    }
  },

  resetState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
      return defaultState;
    } catch (e) {
      console.error('Failed to reset state', e);
      return defaultState;
    }
  }
};
