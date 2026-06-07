/**
 * 塔罗牌库管理：加载、洗牌、抽牌
 */
class TarotDeck {
  constructor() {
    this.allCards = [];
    this.shuffled = [];
    this.drawnIds = new Set();
  }

  async load(url = 'data/tarot.json') {
    const res = await fetch(url);
    if (!res.ok) throw new Error('无法加载牌库数据');
    const data = await res.json();
    this.allCards = data.cards;
    return this.allCards;
  }

  /** Fisher-Yates 洗牌，确保每次顺序不同 */
  shuffle() {
    this.shuffled = [...this.allCards];
    for (let i = this.shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.shuffled[i], this.shuffled[j]] = [this.shuffled[j], this.shuffled[i]];
    }
    this.drawnIds.clear();
    return this.shuffled;
  }

  resetDrawn() {
    this.drawnIds.clear();
  }

  /** 抽一张牌，自动决定正逆位，不重复 */
  drawOne() {
    const available = this.shuffled.filter(c => !this.drawnIds.has(c.id));
    if (available.length === 0) return null;

    const card = available[Math.floor(Math.random() * available.length)];
    this.drawnIds.add(card.id);
    const reversed = Math.random() < 0.5;

    return {
      card,
      reversed,
      orientation: reversed ? 'reversed' : 'upright',
    };
  }

  /** 抽多张牌，保证不重复 */
  draw(count) {
    const results = [];
    for (let i = 0; i < count; i++) {
      const drawn = this.drawOne();
      if (!drawn) break;
      results.push(drawn);
    }
    return results;
  }

  getCardById(id) {
    return this.allCards.find(c => c.id === id);
  }
}

export default TarotDeck;
