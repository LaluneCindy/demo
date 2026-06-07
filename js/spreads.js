/**
 * 牌阵定义与解读生成
 */
export const SPREADS = {
  single: {
    id: 'single',
    name: '单张牌',
    description: '随机抽取一张牌，获取当下指引',
    positions: [
      { id: 'center', label: '当下指引', focus: 'general' },
    ],
  },
  three: {
    id: 'three',
    name: '三牌阵',
    description: '过去 · 现在 · 未来',
    positions: [
      { id: 'past', label: '过去', focus: 'past' },
      { id: 'present', label: '现在', focus: 'present' },
      { id: 'future', label: '未来', focus: 'future' },
    ],
  },
  relationship: {
    id: 'relationship',
    name: '关系牌阵',
    description: '探索两人关系的动态',
    positions: [
      { id: 'self', label: '你', focus: 'self' },
      { id: 'other', label: '对方', focus: 'other' },
      { id: 'connection', label: '关系', focus: 'connection' },
      { id: 'challenge', label: '挑战', focus: 'challenge' },
      { id: 'potential', label: '潜力', focus: 'potential' },
    ],
  },
  celtic: {
    id: 'celtic',
    name: '凯尔特十字',
    description: '经典十牌阵，全面解读问题',
    positions: [
      { id: 'present', label: '现状', focus: 'present' },
      { id: 'crossing', label: '挑战', focus: 'challenge' },
      { id: 'foundation', label: '根基', focus: 'past' },
      { id: 'recent', label: '近因', focus: 'recent' },
      { id: 'crown', label: '目标', focus: 'goal' },
      { id: 'near', label: '近期', focus: 'near_future' },
      { id: 'self', label: '自我', focus: 'self' },
      { id: 'environment', label: '环境', focus: 'environment' },
      { id: 'hopes', label: '希望与恐惧', focus: 'hopes' },
      { id: 'outcome', label: '结果', focus: 'outcome' },
    ],
  },
};

const FOCUS_HINTS = {
  general: '此牌代表你当前最需要关注的能量与讯息。',
  past: '此牌揭示影响现状的过往经历与根源。',
  present: '此牌反映你此刻的状态与核心议题。',
  future: '此牌指向可能的发展方向与潜在结果。',
  self: '此牌展现你在此情境中的态度与能量。',
  other: '此牌反映对方的状态与立场。',
  connection: '此牌描述你们之间的互动与联结。',
  challenge: '此牌指出需要面对的障碍或核心挑战。',
  potential: '此牌揭示关系的成长空间与可能性。',
  recent: '此牌代表近期发生、仍在产生影响的事件。',
  goal: '此牌反映你意识层面的目标与最佳结果。',
  near_future: '此牌指向即将到来的变化与趋势。',
  environment: '此牌代表外部环境与他人的影响。',
  hopes: '此牌映照内心的希望、恐惧与期待。',
  outcome: '此牌预示若沿当前路径发展的最终结果。',
};

export function getSpread(spreadId) {
  return SPREADS[spreadId] || SPREADS.single;
}

export function buildInterpretation(question, spread, drawnCards) {
  const lines = [];

  if (question.trim()) {
    lines.push(`【你的问题】${question.trim()}`);
    lines.push('');
  }

  lines.push(`【牌阵】${spread.name} — ${spread.description}`);
  lines.push('');

  drawnCards.forEach((item, i) => {
    const pos = spread.positions[i];
    const { card, reversed, orientation } = item;
    const orientLabel = reversed ? '逆位' : '正位';
    const meaning = card.meaning[orientation];
    const keywords = card.keywords[orientation].join(' · ');
    const focus = FOCUS_HINTS[pos.focus] || FOCUS_HINTS.general;

    lines.push(`▎${pos.label} — ${card.name}（${orientLabel}）`);
    lines.push(`  位置解读：${focus}`);
    lines.push(`  关键词：${keywords}`);
    lines.push(`  ${meaning}`);
    lines.push('');
  });

  return lines.join('\n');
}

export function buildCardDetail(item, position) {
  const { card, reversed, orientation } = item;
  const orientLabel = reversed ? '逆位' : '正位';
  const focus = position ? (FOCUS_HINTS[position.focus] || '') : '';

  return {
    name: card.name,
    nameEn: card.nameEn,
    orientation: orientLabel,
    reversed,
    keywords: card.keywords[orientation],
    meaning: card.meaning[orientation],
    positionLabel: position?.label || '',
    positionFocus: focus,
    color: card.color,
    symbol: card.symbol,
    arcana: card.arcana,
  };
}
