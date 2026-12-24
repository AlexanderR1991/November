import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {logo,favicon} from '../marke.mjs';
process.chdir(import.meta.dirname);
const read = file => readFileSync(file, 'utf8');
const data = file => readFileSync(file).toString('base64');
const html = read('studie.html')
  .replace('@logo@', () => logo).replace('@favicon@', () => favicon)
  .replace('@foto@', () => data('../lage/helm.jpg'))
  .replace('@stil@', () => read('studie.css').replace('@schrift@', () => data('../schrift/inter.woff')))
  .replace('@lizenz@', () => read('../schrift/inter.txt'))
  .replace(/\[\[([^|]+)\|([^\]]+)\]\]/g, (_, de, en) =>
    '<span data-en="'+en.replaceAll('"','&quot;')+'">'+de+'</span>')
  .replace('@logik@', () => read('studie.js'));
mkdirSync('../dist/helm', {recursive:true});
writeFileSync('../dist/helm/index.html', html);
