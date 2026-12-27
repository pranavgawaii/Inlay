import { readFile, writeFile, mkdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('catalog.json',root)));
const ids = new Set();
const names = new Set();
for (const item of catalog) {
  const name = item.name.trim().toLowerCase();
  if (!name || names.has(name)) throw new Error('Missing or duplicate component name: ' + item.name);
  names.add(name);
}
for (const {id} of catalog) {
  if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id === 'inlay-skill' || ids.has(id))
    throw new Error('Invalid or duplicate component ID: ' + id);
  ids.add(id);
}
const sourceItems = [];
await mkdir(new URL('r/', root), {recursive:true});
for (const item of catalog) {
  const path = 'demos/' + item.id + '/index.html';
  const content = await readFile(new URL(path,root),'utf8');
  const file = {path, type:'registry:file', target:'components/inlay/' + item.id + '.html'};
  const entry = {
    $schema:'https://ui.shadcn.com/schema/registry-item.json',
    name:item.id, title:item.name, description:item.detail,
    type:'registry:item', categories:[item.type.toLowerCase()], files:[{...file, content}]
  };
  sourceItems.push({...entry,files:[file]});
  const name=item.id+'-react';
  const component={path:'react/'+item.id+'.tsx',type:'registry:file',target:'components/inlay/'+item.id+'.tsx'};
  const react={...entry,name,title:item.name+' (React)',files:[component]};
  sourceItems.push(react);
  const tsx=await readFile(new URL(component.path,root),'utf8');
  await writeFile(new URL('r/'+name+'.json',root), JSON.stringify({...react,files:[{...component,content:tsx}]},null,2)+'\n');
  await writeFile(new URL('r/' + item.id + '.json',root), JSON.stringify(entry,null,2)+'\n');
}
const path = 'skills/inlay-components/SKILL.md';
const skillFile = {path,type:'registry:file',target:'.agents/skills/inlay-components/SKILL.md'};
const skill = {
  $schema:'https://ui.shadcn.com/schema/registry-item.json',name:'inlay-skill',title:'Inlay agent skill',
  description:'Find and adapt Inlay components with your existing coding agent.',type:'registry:item',
  files:[{...skillFile,content:await readFile(new URL(path,root),'utf8')}]
};
await writeFile(new URL('r/inlay-skill.json',root),JSON.stringify(skill,null,2)+'\n');
sourceItems.push({...skill,files:[skillFile]});
await writeFile(new URL('registry.json',root),JSON.stringify({
  $schema:'https://ui.shadcn.com/schema/registry.json',name:'inlay',homepage:process.env.INLAY_ORIGIN || 'https://inlay.lol',items:sourceItems
},null,2)+'\n');
await writeFile(new URL('assets/js/catalog.js',root),'// Generated from catalog.json by scripts/build-registry.mjs\nexport const components = '+JSON.stringify(catalog,null,2)+';\n');
console.log('Built '+catalog.length+' component registry items and the agent skill.');
