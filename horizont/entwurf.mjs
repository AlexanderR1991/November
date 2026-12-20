import {faelle, luecken, plaene, optionen} from './modell.mjs';

// Lokale Synthese nach Veras AFA-0.1. Die Rollen sind Leseperspektiven.
export function entwurf() {
  const zeuge = luecken(optionen, 3)[0];
  return {
    run_id: 'horizont-01-v1', question_id: 'horizont-01',
    supported_core: [
      'Im Modell sperrt ein fehlendes Konto alle drei bisherigen Wege.',
      'Unter ' + faelle.length + ' Kombinationen bleiben selbst mit allen Ergänzungen ' +
        luecken(optionen, 5).length + ' ohne Zugang.'
    ],
    dissent: ['Ein Zettel im Kasten belegt für die betroffene Person noch keinen fristgerechten Eingang.'],
    missing_evidence: ['Barrieren, Personal, Zeit, Datenschutz und Nachweis des Eingangs fehlen.'],
    normative_tradeoffs: ['Zugang zur Anhörung und Schutz vertraulicher Akten getrennt betrachten.'],
    proposed_tests: [
      'Zwei Ausfälle als Gegenprobe. Kleinste Ergänzungen im Modell: ' + JSON.stringify(plaene(2)),
      'Wer kann widersprechen, wenn diese Voraussetzungen fehlen? ' + zeuge.join(', ')
    ],
    human_review_status: 'pending', status: 'ai_draft'
  };
}
