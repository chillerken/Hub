import test from 'node:test';
import assert from 'node:assert/strict';
import {checkAssistantReply, ANTI_INJECTION_RULE} from '../ai-receptionist-host/supabase/functions/_shared/output-guard.ts';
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
