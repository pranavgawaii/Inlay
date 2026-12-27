import {readFile} from 'node:fs/promises';
import {Script} from 'node:vm';
const root = new URL('../',import.meta.url);
const items = JSON.parse(await readFile(new URL('catalog.json',root),'utf8'));
const ids = new Set();
if (!items.length) throw new Error('Empty component catalog');
for (const item of items) {
  if (ids.has(item.id)) throw new Error('Duplicate component '+item.id);
  ids.add(item.id);
  const html = await readFile(new URL('demos/'+item.id+'/index.html',root),'utf8');
  if (!html.includes('<title>')) throw new Error('Missing title '+item.id);
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) new Script(match[1],{filename:item.id});
  const registry = JSON.parse(await readFile(new URL('r/'+item.id+'.json',root)));
  if (registry.files[0].content !== html) throw new Error('Stale registry source '+item.id);
  if (registry.files[0].target !== 'components/inlay/'+item.id+'.html') throw new Error('Wrong target '+item.id);
}
console.log('Checked '+items.length+' unique component files, scripts and matching registry payloads.');
