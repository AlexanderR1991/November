// Nur Zustände einer fiktiven Übung. Kein Transport, keine Uhrzeiten aus einem Einsatz.
const Planspiel=(()=>{
  const start=()=>({step:0,server:true,link:true,approved:false,state:'local'});
  const bereit=s=>s.step===5&&s.server&&s.link&&s.approved&&s.state==='local';
  function schritt(s,aktion){
    const neu={...s};
    switch(aktion){
      case 'reset':return start();
      case 'next':neu.step=Math.min(6,s.step+1);break;
      case 'prev':neu.step=Math.max(0,s.step-1);break;
      case 'server':
      case 'link':
        neu[aktion]=!s[aktion];
        neu.approved=false;
        if(s.state==='sent')neu.state='uncertain';
        break;
      case 'approve':
        if(s.step===5&&s.server&&s.link&&s.state==='local')neu.approved=!s.approved;
        break;
      case 'send':
        if(bereit(s)){neu.state='sent';neu.approved=false}
        break;
      case 'receipt':
        if(s.step===5&&s.state==='sent'&&s.link&&s.server)neu.state='received';
        break;
      default:throw Error('Unbekannter Schritt');
    }
    // Rücksprung vor die Übergabe startet einen alternativen Übungsverlauf.
    if(neu.step<5){neu.approved=false;neu.state='local'}
    if(neu.step===6)neu.approved=false;
    return neu;
  }
  return {start,bereit,schritt};
})();
if(typeof module!=='undefined')module.exports=Planspiel;
