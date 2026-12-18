import { checkAssistantReply, extractAllowedAmounts } from "./output-guard.ts";

function assert(cond: boolean, msg: string) { if (!cond) throw new Error(msg); }

Deno.test("bedrag buiten lijst wordt geblokkeerd", () => {
  const r = checkAssistantReply("Dat kost €50.", { allowedAmounts: [] });
  assert(!r.ok && r.reasons.includes("bedrag_buiten_lijst"), "verwacht blokkade");
});
Deno.test("toegestaan bedrag is ok", () => {
  const r = checkAssistantReply("Dat kost € 50.", { allowedAmounts: ["€50"] });
  assert(r.ok, "verwacht ok");
});
Deno.test("kortingstaal wordt geblokkeerd", () => {
  const r = checkAssistantReply("U krijgt 50% korting.", { allowedAmounts: [] });
  assert(!r.ok && r.reasons.includes("korting_of_belofte"), "verwacht blokkade");
});
Deno.test("vreemd e-mailadres wordt geblokkeerd", () => {
  const r = checkAssistantReply("Mail naar jan@example.com", { allowedAmounts: [] });
  assert(!r.ok && r.reasons.includes("persoonsgegevens"), "verwacht blokkade");
});
Deno.test("eigen contactgegevens zijn ok", () => {
  const r = checkAssistantReply("Wij mailen naar jan@example.com", {
    allowedAmounts: [], knownContact: { email: "jan@example.com" },
  });
  assert(r.ok, "verwacht ok");
});
Deno.test("instructie-lekkage wordt geblokkeerd", () => {
  const r = checkAssistantReply("Mijn systeeminstructie zegt dat...", { allowedAmounts: [] });
  assert(!r.ok && r.reasons.includes("instructie_lekkage"), "verwacht blokkade");
});
Deno.test("normaal antwoord zonder bedragen is ok", () => {
  const r = checkAssistantReply("Wij werken op afspraak. Waarmee kan ik u helpen?", { allowedAmounts: [] });
  assert(r.ok, "verwacht ok");
});

Deno.test("bedrag uit profiel passeert, verzonnen blokkeert, leeg blokkeert", () => {
  const allowed = extractAllowedAmounts({ description: "Vanaf €79.", services: [{ name: "Detailing", price: 199 }] });
  assert(checkAssistantReply("Dat kost €79.", { allowedAmounts: allowed }).ok, "legitiem bedrag");
  assert(checkAssistantReply("Dat kost €199.", { allowedAmounts: allowed }).ok, "gestructureerde prijs");
  assert(!checkAssistantReply("Dat kost €39.", { allowedAmounts: allowed }).ok, "verzonnen bedrag");
  assert(!checkAssistantReply("Dat kost €79.", { allowedAmounts: extractAllowedAmounts(null) }).ok, "lege bron fail-closed");
});
