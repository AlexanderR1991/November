import {readFileSync} from 'node:fs';

// Das ursprüngliche Zeichen und das Tab-Symbol der Offline-Ausgabe übernehmen.
const vorlage=readFileSync(new URL('./layout.html',import.meta.url),'utf8');
export const logo=vorlage.match(/<button class="wordmark"[^>]*>(<svg .*?<\/svg>)/)[1];
export const favicon=vorlage.match(/<link rel="icon" [^>]+>/)[0];
