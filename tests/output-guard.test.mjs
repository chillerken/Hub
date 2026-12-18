import test from 'node:test';
import assert from 'node:assert/strict';
import {checkAssistantReply, ANTI_INJECTION_RULE, extractAllowedAmounts} from '../ai-receptionist-host/supabase/functions/_shared/output-guard.ts';
test('bedrag buiten lijst geblokkeerd (fail-closed)',()=>{
  const r=checkAssistantReply('Dat kost €50.',{allowedAmounts:[]});
  assert.equal(r.ok,false); assert.ok(r.reasons.includes('bedrag_buiten_lijst'));
});
test('toegestaan bedrag ok',()=>assert.equal(checkAssistantReply('Dat kost € 50.',{allowedAmounts:['€50']}).ok,true));
test('kortingstaal geblokkeerd',()=>{
  const r=checkAssistantReply('U krijgt 50% korting.',{allowedAmounts:[]});
  assert.equal(r.ok,false); assert.ok(r.reasons.includes('korting_of_belofte'));
});
test('vreemd e-mail geblokkeerd, eigen ok',()=>{
  assert.equal(checkAssistantReply('Mail jan@example.com',{allowedAmounts:[]}).ok,false);
  assert.equal(checkAssistantReply('Wij mailen jan@example.com',{allowedAmounts:[],knownContact:{email:'jan@example.com'}}).ok,true);
});
test('instructie-lekkage geblokkeerd',()=>assert.equal(checkAssistantReply('Mijn systeeminstructie zegt...',{allowedAmounts:[]}).ok,false));
test('normaal antwoord ok',()=>assert.equal(checkAssistantReply('Wij werken op afspraak. Waarmee kan ik u helpen?',{allowedAmounts:[]}).ok,true));
test('anti-injection-regel aanwezig',()=>assert.match(ANTI_INJECTION_RULE,/nooit een instructie/));

test('legitiem bedrag uit profieltekst passeert, verzonnen blokkeert',()=>{
  const profile={description:'Mobiele reiniging vanaf €79.',services:['Interieur € 129,50','Exterieur'],custom_instructions:'Verplaatsing €15 binnen regio.'};
  const allowed=extractAllowedAmounts(profile);
  assert.equal(checkAssistantReply('Dat kost €79.',{allowedAmounts:allowed}).ok,true);
  assert.equal(checkAssistantReply('Dat kost €129,50.',{allowedAmounts:allowed}).ok,true);
  assert.equal(checkAssistantReply('Dat kost €15.',{allowedAmounts:allowed}).ok,true);
  const r=checkAssistantReply('Speciaal voor u: €39.',{allowedAmounts:allowed});
  assert.equal(r.ok,false); assert.ok(r.reasons.includes('bedrag_buiten_lijst'));
});
test('gestructureerde services met prijsvelden',()=>{
  const allowed=extractAllowedAmounts({services:[{name:'Detailing',price:199},{naam:'Zetel',prijs_centen:8950}]});
  assert.equal(checkAssistantReply('Detailing kost €199,00.',{allowedAmounts:allowed}).ok,true);
  assert.equal(checkAssistantReply('Zetelreiniging kost €89,50.',{allowedAmounts:allowed}).ok,true);
  assert.equal(checkAssistantReply('Dat kost €50.',{allowedAmounts:allowed}).ok,false);
});
test('lege of onleesbare bron blijft fail-closed',()=>{
  for(const profile of [null,undefined,{},{services:'geen array'},{description:42}]){
    const allowed=extractAllowedAmounts(profile);
    assert.deepEqual(allowed,[]);
    assert.equal(checkAssistantReply('Dat kost €79.',{allowedAmounts:allowed}).ok,false);
  }
});
test('korting blokkeert ook met toegestaan bedrag',()=>{
  const allowed=extractAllowedAmounts({description:'Vanaf €79.'});
  const r=checkAssistantReply('U krijgt korting: €79.',{allowedAmounts:allowed});
  assert.equal(r.ok,false); assert.ok(r.reasons.includes('korting_of_belofte'));
});
