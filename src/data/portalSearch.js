export function searchableText(value) {
  return String(value ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/ı/g, 'i');
}
export function filterPortalSearch(items, query) {
  const needle = searchableText(query).trim();
  return items.filter(item => item.title && (!needle || [item.title, item.sub, item.group].some(value => searchableText(value).includes(needle))));
}
