/**
 * 抽牌历史记录 — localStorage
 */
const STORAGE_KEY = 'tarot_reading_history';
const MAX_RECORDS = 100;

class ReadingHistory {
  constructor() {
    this.records = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records));
  }

  add(record) {
    const entry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      question: record.question || '',
      spreadId: record.spreadId,
      spreadName: record.spreadName,
      cards: record.cards.map(c => ({
        id: c.card.id,
        name: c.card.name,
        reversed: c.reversed,
        position: c.position?.label || '',
      })),
      interpretation: record.interpretation,
    };

    this.records.unshift(entry);
    if (this.records.length > MAX_RECORDS) {
      this.records = this.records.slice(0, MAX_RECORDS);
    }
    this._save();
    return entry;
  }

  getAll() {
    return [...this.records];
  }

  getById(id) {
    return this.records.find(r => r.id === id);
  }

  remove(id) {
    this.records = this.records.filter(r => r.id !== id);
    this._save();
  }

  clear() {
    this.records = [];
    this._save();
  }

  formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

export default ReadingHistory;
