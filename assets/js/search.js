// Match compound names even when a visitor omits spaces or hyphens.
function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function matchesComponent(item, query) {
  if (!query.trim()) return true;
  const words = normalize(query);
  if (!words) return false;
  const names = [item.name, item.alias, item.id].filter(Boolean);
  const joined = words.replaceAll(' ', '');
  if (names.some(name => normalize(name).replaceAll(' ', '').includes(joined))) return true;
  const text = normalize([...names, item.intent, item.type, item.detail, item.keywords].join(' '));
  return words.split(' ').every(word => text.includes(word));
}
