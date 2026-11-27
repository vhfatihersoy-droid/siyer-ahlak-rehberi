export const readingPlans = [
  { id: 'kindness', title: ['İyilikle başla', 'Begin with kindness'], description: ['Gündelik hayata dokunan yedi küçük adım.', 'Seven small steps for everyday life.'], variant: 'life', readings: ['gun-01', 'gun-02', 'gun-03', 'gun-04', 'gun-05', 'gun-06', 'gun-07'] },
  { id: 'life', title: ['Bir hayatı tanı', 'Discover a life'], description: ['Siyere ilk adım: yedi dönüm noktası.', 'Your first steps through seven milestones.'], variant: 'history', readings: ['chronology-1', 'chronology-2', 'chronology-3', 'chronology-4', 'chronology-5', 'chronology-7', 'chronology-9'] },
  { id: 'heart', title: ['Kalbine bir mola', 'A pause for the heart'], description: ['Niyet, şükür ve merhamet üzerine okumalar.', 'Readings on intention, gratitude and compassion.'], variant: 'faith', readings: ['hd-1', 'sukur', 'dua-3', 'yorgun', 'hd-4', 'dua-4', 'hd-8'] },
];

// These are editorial activity suggestions, not quotations or religious rulings.
const practices = [
  ['Bugün birine içtenlikle teşekkür et.', 'Thank someone sincerely today.'],
  ['Uzun zamandır konuşmadığın bir yakınının hâlini sor.', 'Check in with someone you have not spoken to in a while.'],
  ['Birini sözünü kesmeden, dikkatle dinle.', 'Listen to someone attentively, without interrupting.'],
  ['Birinin işini kolaylaştıracak küçük bir yardım yap.', 'Offer a small kindness that makes someone’s day easier.'],
  ['Bugün israf ettiğin bir şeyi fark et ve azalt.', 'Notice one thing you waste today and use a little less.'],
  ['Verdiğin bir sözü hatırla; yerine getirmek için adım at.', 'Remember a promise and take a step towards keeping it.'],
  ['Kendine ve çevrendekilere daha yumuşak bir dille yaklaş.', 'Speak gently to yourself and the people around you.'],
];

export function localDayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dailySelection(catalog, date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const readings = catalog.find(c => c.id === 'sunnet')?.items || [];
  return { reading: readings[day % readings.length], practice: practices[day % practices.length] };
}

export function readingMinutes(item) {
  const text = [item?.quote, ...(item?.body || []).flatMap(b => b.text)].filter(Boolean).join(' ');
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 180));
}

export function resolvePlan(catalog, planId, completed = []) {
  const definition = readingPlans.find(p => p.id === planId) || readingPlans[0];
  const all = catalog.flatMap(c => c.items);
  const items = definition.readings.map(id => all.find(x => x.id === id)).filter(Boolean);
  const count = items.filter(item => completed.includes(item.id)).length;
  return { ...definition, items, count, next: items.find(item => !completed.includes(item.id)), minutes: items.reduce((sum, item) => sum + readingMinutes(item), 0) };
}

export function recentDays(now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i, 12);
    return { key: localDayKey(date), date };
  });
}

export function sanitizeJournal(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([key, entry]) => /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(Date.parse(key)) && new Date(key).toISOString().slice(0, 10) === key && entry && typeof entry === 'object' && !Array.isArray(entry)).map(([key, entry]) => [key, {
    goodActionDone: entry.goodActionDone === true,
    reflection: typeof entry.reflection === 'string' ? entry.reflection.slice(0, 1000) : '',
  }]));
}
