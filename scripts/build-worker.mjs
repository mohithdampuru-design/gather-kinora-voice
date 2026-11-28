import {readFile,writeFile} from 'node:fs/promises';
const base=new URL('../app/',import.meta.url);
const pure=(await readFile(new URL('planner-report.mjs',base),'utf8')).split('export function progressPanel')[0].replace(/^import .*;\r?\n/gm,'').replaceAll('export ','');
const reports=(await readFile(new URL('report-server.mjs',base),'utf8')).replace(/^import .*;\r?\n/gm,'').replaceAll('export ','').replace(/\blanguages\b/g,'reportLanguages').replace(/\bjson(?=\s*\()/g,'reportJson').replace('const json=','const reportJson=').replaceAll('.reportJson(','.json(');
const speech=(await readFile(new URL('sarvam-worker.mjs',base),'utf8')).replace(/^import .*;\r?\n/gm,'');
await writeFile(new URL('_worker.js',base),pure+'\n'+reports+'\n'+speech);
console.log('Pages worker rebuilt.');
