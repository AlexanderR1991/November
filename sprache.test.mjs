import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('Erlaubnis und Pflicht bleiben in den sieben korrigierten Fragen unterscheidbar',()=>{
  const texts = path=>new Map(readFileSync(path,'utf8').trimEnd().split('\n').slice(1).map(l=>{
    const [id,,,,q]=l.split('\t');
    return [id,q];
  }));
  const de=texts('fragen.tsv'),en=texts('fragen.en.tsv');
  for(const id of ['N003','N090','N128','N234']){
    assert.match(de.get(id),/^(Darf|Dürfen) /);
    assert.match(en.get(id),/^(May |Is it acceptable )/);
  }
  for(const id of ['N369','N389','N403']){
    assert.match(de.get(id),/^Muss /);
    assert.match(en.get(id),/^Must /);
  }
});
