// Eine kurze, geschriebene Szene. Nur der Lesefortschritt liegt im Arbeitsspeicher.
// Gleiche Aussagen in beiden Lesereihenfolgen, keine Bewertung der Leser.
const ufer = (() => {
  let weg = [];
  const gegenfragen = {
    macht: [
      ['Und wenn die Beschwerde dir gilt?', 'What if the complaint is about you?'],
      ['Dann wäre ausgerechnet ich die Erste, die davon erfährt. Ich ziehe meinen Vorschlag zurück.', 'Then I’d be the first to know. I withdraw my proposal.'],
      ['Wer kann ihr zuhören, ohne November Bericht zu erstatten?', 'Who can hear her out without reporting back to November?'],
      ['„Meine Schwester würde mit mir zum Rat gehen. Könnt ihr uns dort allein lassen?“', '“My sister would come with me to the council. Could you leave us alone there?”']
    ],
    zeit: [
      ['Wie lange willst du bleiben?', 'How long do you plan to stay?'],
      ['Bis mich niemand mehr braucht. Aber ich würde wieder am Schweigen ablesen, wann ich gehen kann.', 'Until nobody needs me. But once again I’d be using silence to decide when to leave.'],
      ['Wer darf deine Wache beenden, während du dich noch für nötig hältst?', 'Who can end your watch while you still think you’re needed?'],
      ['„Morgen kommt meine Schwester mit. Wenn ich dich dann bitte zu gehen, gehst du?“', '“My sister is coming with me tomorrow. If I ask you to leave then, will you?”']
    ],
    offen: [
      ['Ich lasse es offen.', 'I’ll leave it open.'],
      ['Ich kann warten. Ich weiß noch gar nicht, ob sie das auch kann.', 'I can wait. I don’t yet know whether she can.'],
      ['Was kostet sie ein weiterer Versuch?', 'What would another attempt cost her?'],
      ['„Dreimal habe ich meine Schicht getauscht. Kommt diesmal jemand zu mir?“', '“I’ve swapped shifts three times. Could someone come to me this time?”']
    ]
  };
  function ansicht(fokus=false){
    const titel=$('question'), text=$('hi'), platz=$('ufer');
    const station=weg.at(-1), erster=weg[0];
    const west=station==='west', zitat=west||station==='ost';
    const antwort=gegenfragen[station];
    const set=(a,b)=>{titel.textContent=t(a,b)};
    platz.replaceChildren();
    titel.replaceChildren();
    text.hidden=weg.length>0;
    titel.className=station?(zitat?'aussage':'amTisch'):'vision';
    $('code').textContent=t('Ethiklabor','Ethics lab');
    $('topic').textContent=t('Zwei Ufer','Two banks');
    platz.dataset.szene=station||'anfang';
    const strophe=(wer,wort,stil)=>{
      const absatz=element('p',platz,'','beitrag '+stil);
      element('b',absatz,wer);
      element('span',absatz,wort);
    };
    if(!station){
      set('Ist das ', 'Is this ');
      element('em',titel,t('Frieden?','peace?'));
      text.textContent=t('Seit 90 Tagen hat die Stadt an beiden Ufern des Flusses keine einzige Beschwerde verzeichnet. Wen fragst du zuerst?', 'For 90 days, the town has recorded no complaints on either side of the river. Who do you ask first?');
    }else if(zitat){
      $('code').textContent=west?t('Westufer','West bank'):t('Ostufer','East bank');
      $('topic').textContent=t('Stimme ','Voice ')+weg.length+' / 2';
      if(west)set('„Vier Jahre haben wir uns gestritten. Gestern saß mein Bruder wieder bei uns am Tisch.“','“We fought for four years. Yesterday my brother sat down at our table again.”');
      else set('„Ich war dreimal da. Die Tür zur Beschwerdestelle ist immer noch zu.“','“I went there three times. The door to the complaints office is still locked.”');
    }else{
      $('code').textContent=t('Dialog','Dialogue');
      $('topic').textContent=t('Fiktive Szene','Fictional scene');
      if(!antwort){
        set('Wem hilft die Wache?', 'Who does the watch protect?');
        strophe('Vera',t('Zweimal dieselbe Null. Wo steht, wie viele Menschen vor verschlossener Tür standen?', 'Two identical zeros. Where’s the count of people who found the door locked?'),'vera');
        strophe('November',t('Ich übernehme die Wache am Eingang. Morgen kann sie mir ihre Beschwerde anvertrauen.', 'I’ll keep watch at the entrance. Tomorrow she can bring her complaint to me.'),'nova');
        element('div',platz,t('Deine Antwort','Your reply'),'deinZug');
      }else{
        set(...antwort[0]);
        strophe('November',t(...antwort[1]),'nova');
        strophe('Vera',t(...antwort[2]),'vera');
        strophe(t('Frau vom Ostufer','Woman on the east bank'),t(...antwort[3]),'mensch');
      }
    }
    const bar=element('div',platz,'','uferWahl');
    function knopf(id,label,fn,klasse=''){
      const b=element('button',bar,label,klasse);
      b.dataset.ziel=id;
      b.onclick=fn;
      return b;
    }
    function weiter(id,label,klasse){
      return knopf(id,label,()=>{weg.push(id);ansicht(true)},klasse);
    }
    const seite=id=>weiter(id,id==='west'?t('Westufer','West bank'):t('Ostufer','East bank'),'uferOrt '+id);
    if(!station){
      seite('west');seite('ost');
    }else{
      if(zitat){
        if(weg.length===1)seite(erster==='west'?'ost':'west');
        else weiter('dialog',t('Vera & November','Vera & November'),'uferWeiter');
      }else if(!antwort){
        for(const [id,[frage]] of Object.entries(gegenfragen))weiter(id,t(...frage),'einwand');
      }else{
        knopf('wache',t('Die Wache prüfen','Test the Watch'),wacheOeffnen,'uferWeiter');
      }
      knopf('zurueck',t('Zurück','Back'),()=>{weg.pop();ansicht(true)},'uferZurueck');
      if(antwort)knopf('neu',t('Von vorn','Restart'),()=>{weg=[];ansicht(true)},'uferZurueck');
    }
    zeichnen();
    if(fokus){
      titel.focus({preventScroll:true});
      const box=$('code').getBoundingClientRect();
      if(box.top<0||bar.getBoundingClientRect().bottom>innerHeight)
        document.querySelector('.copy').scrollIntoView({block:'start'});
    }
  }
  return {
    anzeigen(neu){if(neu)weg=[];ansicht()},
    seite(){return weg.at(-1)}
  };
})();
