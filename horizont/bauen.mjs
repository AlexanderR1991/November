import {readFileSync,writeFileSync} from 'node:fs';
import {entwurf} from './entwurf.mjs';
const text = name => readFileSync(new URL(name,import.meta.url),'utf8');

if (process.argv[2] === '--json') {
  console.log(JSON.stringify(entwurf(), null, 2));
} else {
  const seite = text('vorlage.html')
    .replace('/*ZELLEN*/', () => text('zellen.mjs'))
    .replace('/*MODELL*/', () => text('modell.mjs'));
  writeFileSync(process.argv[2]||'November-Das-Angebot.html',seite);
}
