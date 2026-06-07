/**
 * 动态生成塔罗牌 SVG 与 DOM 元素
 */

const CARD_BACK_SVG = `
<svg viewBox="0 0 140 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="backGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1a0a2e"/>
      <stop offset="50%" style="stop-color:#2d1b4e"/>
      <stop offset="100%" style="stop-color:#1a0a2e"/>
    </linearGradient>
    <pattern id="stars" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="1" fill="#c9a227" opacity="0.4"/>
    </pattern>
  </defs>
  <rect width="140" height="220" rx="8" fill="url(#backGrad)" stroke="#c9a227" stroke-width="2"/>
  <rect x="10" y="10" width="120" height="200" rx="4" fill="url(#stars)" opacity="0.5"/>
  <circle cx="70" cy="110" r="30" fill="none" stroke="#c9a227" stroke-width="1.5" opacity="0.6"/>
  <text x="70" y="118" text-anchor="middle" fill="#c9a227" font-size="28" font-family="serif">☽</text>
</svg>`;

export function createCardSVG(card, reversed = false) {
  const color = card.color || '#6B4C9A';
  const symbol = card.symbol || '✦';
  const name = card.name || '';
  const nameEn = card.nameEn || '';
  const isMajor = card.arcana === 'major';

  return `
<svg viewBox="0 0 140 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fg${card.id}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:${color};stop-opacity:0.3"/>
      <stop offset="100%" style="stop-color:${color};stop-opacity:0.8"/>
    </linearGradient>
  </defs>
  <rect width="140" height="220" rx="8" fill="#0f0a1a" stroke="${color}" stroke-width="2"/>
  <rect x="8" y="8" width="124" height="204" rx="4" fill="url(#fg${card.id})" opacity="0.4"/>
  <rect x="15" y="15" width="110" height="150" rx="3" fill="#1a1028" stroke="${color}" stroke-width="1" opacity="0.8"/>
  <text x="70" y="95" text-anchor="middle" fill="${color}" font-size="${isMajor ? 36 : 28}" font-family="serif">${symbol}</text>
  <text x="70" y="185" text-anchor="middle" fill="#e8dcc8" font-size="13" font-family="serif" font-weight="bold">${name}</text>
  <text x="70" y="203" text-anchor="middle" fill="#a09080" font-size="8" font-family="sans-serif">${nameEn}</text>
  ${reversed ? `<text x="70" y="130" text-anchor="middle" fill="#c0392b" font-size="10" font-family="sans-serif" opacity="0.8">逆位</text>` : ''}
</svg>`;
}

export function createCardElement(drawnItem, position, index, { flipped = false, animate = false } = {}) {
  const { card, reversed } = drawnItem;
  const wrapper = document.createElement('div');
  wrapper.className = 'tarot-card-wrapper';
  wrapper.dataset.index = index;
  if (animate) wrapper.classList.add('dealing');

  const label = document.createElement('div');
  label.className = 'card-position-label';
  label.textContent = position?.label || '';

  const flipper = document.createElement('div');
  flipper.className = `tarot-card${flipped ? ' flipped' : ''}${reversed ? ' reversed-display' : ''}`;

  const front = document.createElement('div');
  front.className = 'card-face card-front';
  front.innerHTML = createCardSVG(card, reversed);

  const back = document.createElement('div');
  back.className = 'card-face card-back';
  back.innerHTML = CARD_BACK_SVG;

  flipper.appendChild(front);
  flipper.appendChild(back);
  wrapper.appendChild(label);
  wrapper.appendChild(flipper);

  return wrapper;
}

export function createDeckStack(count = 5) {
  const stack = document.createElement('div');
  stack.className = 'deck-stack';
  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'deck-card';
    card.style.transform = `translateY(${-i * 2}px) rotate(${(i - 2) * 2}deg)`;
    card.innerHTML = CARD_BACK_SVG;
    stack.appendChild(card);
  }
  return stack;
}
