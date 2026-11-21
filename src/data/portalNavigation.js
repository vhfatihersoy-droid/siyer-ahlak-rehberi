import { readingCollectionIds } from './readingCatalog.js';

export const portalSections = [
  { id: 'ana-sayfa', slug: 'ana-sayfa', tr: 'Ana sayfa', en: 'Home', icon: 'home', title: ['Her gün, güzel bir başlangıç.', 'A thoughtful start to every day.'], description: ['', ''] },
  { id: 'semail-siyer', slug: 'siyer', tr: 'Siyer & Şemâil', en: 'Seerah & Shama’il', icon: 'book', title: ['Bir hayatı tanımak, bir örneği yaşamak.', 'Discover a life. Live its lessons.'], description: ['Hayatından dönüm noktaları, şemâili ve insanlığa bıraktığı değerler.', 'Explore the milestones, character and enduring values of the Prophet’s life.'], views: ['semail', 'kronoloji', 'beyanname'] },
  { id: 'gunun-sunneti', slug: 'rehber', tr: 'Sünnet & Rehberlik', en: 'Sunnah & Guidance', icon: 'sparkles', title: ['Hayatın içinde bir rehber.', 'Guidance for everyday life.'], description: ['Sünnet, ayet ve dualarla bilgiyi günlük hayatınıza taşıyın.', 'Bring the wisdom of the Sunnah, Quran and prayers into your day.'], views: ['sunnet', 'vakitler', 'kuran-esma', 'dualar', 'kirkhadis'] },
  { id: 'ahlak-meseleler', slug: 'ahlak', tr: 'Ahlak Atlası', en: 'Ethics Atlas', icon: 'compass', title: ['Güzel ahlak, hayatın her alanında.', 'Good character in every part of life.'], description: ['Aileden çalışma hayatına, karşılaştığımız sorulara nebevî bir bakış.', 'A Prophetic perspective on family, work and the questions we face today.'], views: ['tematik', 'cagdas', 'roller', 'receteler', 'vaka'] },
  { id: 'sahabeler', slug: 'sahabeler', tr: 'Sahabe Ansiklopedisi', en: 'Companions', icon: 'users', title: ['İz bırakan hayatlar.', 'Lives that continue to inspire.'], description: ['50 sahabenin hayatına, örnek davranışlarına ve ortak hatıralarına yakından bakın.', 'Discover the lives, character and shared stories of 50 Companions.'] },
  { id: 'muhasebe', slug: 'calisma', tr: 'Çalışma Alanım', en: 'My Study Space', icon: 'notebook', title: ['Öğrendikleriniz, sizin yolculuğunuz.', 'Your learning. Your journey.'], description: ['Okuma ilerlemeniz, notlarınız ve günlük alışkanlıklarınız bir arada.', 'Your reading progress, reflections and daily habits, all in one place.'], views: ['cetele', 'vakitler', 'mufredat', 'degerlendirme'] },
];
portalSections.push(
  { id:'kutuphane', slug:'kutuphane', tr:'Keşfet', en:'Explore' },
  { id:'kitapligim', slug:'kitapligim', tr:'Kitaplığım', en:'My library' },
  { id:'okuma', slug:'oku', tr:'Okuma', en:'Reading', views:readingCollectionIds },
);

export function parsePortalRoute(hash = '') {
  const [slug, view, encodedItem] = hash.replace(/^#\/?/, '').split('/');
  if (slug === 'oku') {
    if (!readingCollectionIds.includes(view)) return { tab:'kutuphane', mode:'adult', view:'' };
    let item = '';
    try { item = decodeURIComponent(encodedItem || ''); } catch { /* Treat malformed item links as collection links. */ }
    return { tab:'okuma', mode:'adult', view, ...(item ? { item } : {}) };
  }
  if (slug === 'cocuk') return { tab: 'ana-sayfa', mode: 'kids', view: '' };
  if (slug === 'kesfet') return { tab: 'ana-sayfa', mode: 'discover', view: '' };
  const section = portalSections.find(x => x.slug === slug) || portalSections[0];
  return { tab: section.id, mode: 'adult', view: section.views?.includes(view) ? view : section.views?.[0] || '' };
}

export function portalRouteHash({ tab = 'ana-sayfa', mode = 'adult', view = '', item = '' }) {
  if (mode === 'kids') return '#cocuk';
  if (mode === 'discover') return '#kesfet';
  const section = portalSections.find(x => x.id === tab) || portalSections[0];
  return `#${section.slug}${section.views ? '/' + (section.views.includes(view) ? view : section.views[0]) : ''}${tab === 'okuma' && item ? '/' + encodeURIComponent(item) : ''}`;
}
