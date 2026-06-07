import TarotDeck from './deck.js';
import { getSpread, buildInterpretation, buildCardDetail, SPREADS } from './spreads.js';
import ReadingHistory from './history.js';
import { createCardElement, createDeckStack } from './cardRenderer.js';

class TarotApp {
  constructor() {
    this.deck = new TarotDeck();
    this.history = new ReadingHistory();
    this.currentSpread = 'single';
    this.isAnimating = false;
    this.lastReading = null;

    this.els = {
      question: document.getElementById('question'),
      spreadBtns: document.querySelectorAll('[data-spread]'),
      drawBtn: document.getElementById('drawBtn'),
      shuffleBtn: document.getElementById('shuffleBtn'),
      table: document.getElementById('cardTable'),
      deckArea: document.getElementById('deckArea'),
      results: document.getElementById('results'),
      interpretation: document.getElementById('interpretation'),
      cardDetails: document.getElementById('cardDetails'),
      historyPanel: document.getElementById('historyPanel'),
      historyList: document.getElementById('historyList'),
      historyToggle: document.getElementById('historyToggle'),
      clearHistory: document.getElementById('clearHistory'),
      loading: document.getElementById('loading'),
      statusText: document.getElementById('statusText'),
    };

    this.bindEvents();
    this.init();
  }

  async init() {
    try {
      await this.deck.load();
      this.deck.shuffle();
      this.renderDeckStack();
      this.renderHistory();
      this.els.loading.classList.add('hidden');
      this.setStatus('牌库已就绪，请输入问题并选择牌阵开始占卜');
    } catch (err) {
      this.setStatus('加载失败：' + err.message, true);
    }
  }

  bindEvents() {
    this.els.spreadBtns.forEach(btn => {
      btn.addEventListener('click', () => this.selectSpread(btn.dataset.spread));
    });

    this.els.drawBtn.addEventListener('click', () => this.startReading());
    this.els.shuffleBtn.addEventListener('click', () => this.manualShuffle());
    this.els.historyToggle.addEventListener('click', () => this.toggleHistory());
    this.els.clearHistory.addEventListener('click', () => this.clearHistory());
    document.querySelector('.history-backdrop')?.addEventListener('click', () => {
      this.els.historyPanel.classList.remove('open');
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.ctrlKey) this.startReading();
    });
  }

  selectSpread(id) {
    this.currentSpread = id;
    this.els.spreadBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.spread === id);
    });
    const spread = getSpread(id);
    this.setStatus(`已选择「${spread.name}」— ${spread.description}`);
  }

  renderDeckStack() {
    this.els.deckArea.innerHTML = '';
    this.els.deckArea.appendChild(createDeckStack(7));
  }

  setStatus(text, isError = false) {
    this.els.statusText.textContent = text;
    this.els.statusText.classList.toggle('error', isError);
  }

  async manualShuffle() {
    if (this.isAnimating) return;
    this.isAnimating = true;
    this.els.shuffleBtn.disabled = true;

    const stack = this.els.deckArea.querySelector('.deck-stack');
    if (stack) stack.classList.add('shuffling');

    this.setStatus('正在洗牌…');
    await this.delay(1200);

    this.deck.shuffle();
    if (stack) stack.classList.remove('shuffling');

    this.setStatus('洗牌完成，可以开始抽牌');
    this.isAnimating = false;
    this.els.shuffleBtn.disabled = false;
  }

  async startReading() {
    if (this.isAnimating) return;
    this.isAnimating = true;
    this.els.drawBtn.disabled = true;

    const spread = getSpread(this.currentSpread);
    const question = this.els.question.value;
    const count = spread.positions.length;

    this.clearTable();
    this.els.results.classList.add('hidden');
    this.setStatus('洗牌中…');

    const stack = this.els.deckArea.querySelector('.deck-stack');
    if (stack) stack.classList.add('shuffling');
    await this.delay(800);

    this.deck.shuffle();
    if (stack) stack.classList.remove('shuffling');
    await this.delay(400);

    this.setStatus('抽牌中…');
    const drawn = this.deck.draw(count);

    if (drawn.length < count) {
      this.setStatus('牌库不足，请重新洗牌', true);
      this.isAnimating = false;
      this.els.drawBtn.disabled = false;
      return;
    }

    const cardsWithPositions = drawn.map((item, i) => ({
      ...item,
      position: spread.positions[i],
    }));

    await this.animateDeal(cardsWithPositions, spread);
    await this.animateFlip();

    const interpretation = buildInterpretation(question, spread, drawn);
    this.showResults(cardsWithPositions, spread, interpretation, question);

    this.isAnimating = false;
    this.els.drawBtn.disabled = false;
  }

  clearTable() {
    this.els.table.innerHTML = '';
    this.els.table.className = `card-table spread-${this.currentSpread}`;
    this.els.cardDetails.innerHTML = '';
    this.els.interpretation.textContent = '';
  }

  async animateDeal(cardsWithPositions, spread) {
    this.els.table.classList.add('dealing');

    for (let i = 0; i < cardsWithPositions.length; i++) {
      const el = createCardElement(cardsWithPositions[i], spread.positions[i], i, { animate: true });
      el.style.animationDelay = `${i * 0.15}s`;
      this.els.table.appendChild(el);
      await this.delay(200);
    }

    await this.delay(300);
    this.els.table.classList.remove('dealing');
  }

  async animateFlip() {
    const cards = this.els.table.querySelectorAll('.tarot-card');
    for (let i = 0; i < cards.length; i++) {
      await this.delay(250);
      cards[i].classList.add('flipped');
    }
    await this.delay(400);
  }

  showResults(cardsWithPositions, spread, interpretation, question) {
    this.els.interpretation.textContent = interpretation;
    this.els.results.classList.remove('hidden');

    this.els.cardDetails.innerHTML = cardsWithPositions.map(item => {
      const detail = buildCardDetail(item, item.position);
      const kw = detail.keywords.map(k => `<span class="keyword-tag">${k}</span>`).join('');
      return `
        <article class="detail-card">
          <header>
            <h3>${detail.positionLabel} — ${detail.name}</h3>
            <span class="orient-badge ${detail.reversed ? 'reversed' : 'upright'}">${detail.orientation}</span>
          </header>
          <p class="position-focus">${detail.positionFocus}</p>
          <div class="keywords">${kw}</div>
          <p class="meaning-text">${detail.meaning}</p>
        </article>`;
    }).join('');

    const record = this.history.add({
      question,
      spreadId: spread.id,
      spreadName: spread.name,
      cards: cardsWithPositions,
      interpretation,
    });

    this.lastReading = record;
    this.renderHistory();
    this.setStatus(`占卜完成 — ${spread.name}，共 ${cardsWithPositions.length} 张牌`);
  }

  toggleHistory() {
    this.els.historyPanel.classList.toggle('open');
  }

  renderHistory() {
    const records = this.history.getAll();
    if (records.length === 0) {
      this.els.historyList.innerHTML = '<p class="empty-history">暂无历史记录</p>';
      return;
    }

    this.els.historyList.innerHTML = records.map(r => `
      <div class="history-item" data-id="${r.id}">
        <div class="history-header">
          <time>${this.history.formatDate(r.timestamp)}</time>
          <button class="btn-icon delete-btn" data-delete="${r.id}" title="删除">✕</button>
        </div>
        <div class="history-spread">${r.spreadName}</div>
        ${r.question ? `<div class="history-question">"${this.escapeHtml(r.question)}"</div>` : ''}
        <div class="history-cards">${r.cards.map(c =>
          `${c.position ? c.position + '：' : ''}${c.name}${c.reversed ? '（逆）' : ''}`
        ).join(' · ')}</div>
        <button class="btn-text view-btn" data-view="${r.id}">查看详情</button>
      </div>
    `).join('');

    this.els.historyList.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        this.history.remove(btn.dataset.delete);
        this.renderHistory();
      });
    });

    this.els.historyList.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => this.viewHistoryRecord(btn.dataset.view));
    });
  }

  viewHistoryRecord(id) {
    const record = this.history.getById(id);
    if (!record) return;

    this.els.question.value = record.question;
    this.selectSpread(record.spreadId);

    // 先清空牌桌（clearTable 会重置 cardDetails 和 interpretation，必须在填充内容之前调用）
    this.els.table.innerHTML = '';
    this.els.table.className = `card-table spread-${record.spreadId}`;

    // 渲染牌桌卡片
    const spread = getSpread(record.spreadId);
    record.cards.forEach((c, i) => {
      const card = this.deck.getCardById(c.id);
      if (!card) return;
      const el = createCardElement(
        { card, reversed: c.reversed },
        spread.positions[i] ? { label: c.position } : null,
        i,
        { flipped: true }
      );
      this.els.table.appendChild(el);
    });

    // 渲染解读详情
    this.els.cardDetails.innerHTML = record.cards.map(c => {
      const card = this.deck.getCardById(c.id);
      if (!card) return '';
      const orient = c.reversed ? 'reversed' : 'upright';
      const kw = card.keywords[orient].map(k => `<span class="keyword-tag">${k}</span>`).join('');
      return `
        <article class="detail-card">
          <header>
            <h3>${c.position ? c.position + ' — ' : ''}${c.name}</h3>
            <span class="orient-badge ${c.reversed ? 'reversed' : 'upright'}">${c.reversed ? '逆位' : '正位'}</span>
          </header>
          <div class="keywords">${kw}</div>
          <p class="meaning-text">${card.meaning[orient]}</p>
        </article>`;
    }).join('');

    this.els.interpretation.textContent = record.interpretation;
    this.els.results.classList.remove('hidden');

    this.els.historyPanel.classList.remove('open');
    this.setStatus(`已加载历史记录 — ${this.history.formatDate(record.timestamp)}`);
  }

  clearHistory() {
    if (!confirm('确定要清空所有历史记录吗？')) return;
    this.history.clear();
    this.renderHistory();
    this.setStatus('历史记录已清空');
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

document.addEventListener('DOMContentLoaded', () => new TarotApp());
