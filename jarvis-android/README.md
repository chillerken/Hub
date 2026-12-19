# JARVIS Android — fase 1 MVP-schil

Dunne Android-schil rond de bestaande JARVIS-productie
(`https://jarvis-gertjan-personal.redant-gj.workers.dev/`).
Geen nieuwe backend, geen tweede agent-systeem, geen eigen opslag van
klantgegevens: de pagina (hologram, dagbriefing, agent) blijft de enige bron.

## Wat fase 1 doet

- Opent JARVIS full-screen in een WebView, met OMEGA-thema en app-icoon.
- Microfoonpermissie netjes doorgelust naar de WebView, zodat spraak en
  "Hey Jarvis" in de pagina werken zolang de app open is.
- Externe links openen in de browser, JARVIS zelf blijft in de app.
- Terugknop navigeert eerst terug in de WebView.
- Offline-melding met herlaadknop als JARVIS niet bereikbaar is.
- Scherm blijft aan zolang de app open is.

Fase 1 bewijst: build → APK → installatie op de S25+ → login- en
spraakgedrag in een WebView. Nog geen achtergrond-wakeword; dat kan een
webpagina of WebView niet.

## Fasen

- **Fase 1 (deze PR):** MVP-schil, debug-APK via GitHub Actions, sideload.
- **Fase 2:** WakeWordService — foreground service (type microphone) met
  Vosk offline, klein NL-model (±39 MB, Apache-2.0), grammatica beperkt
  tot "hey jarvis"/"jarvis". Permanente notificatie met stopknop; bij
  detectie opent de app en activeert de spraakstand via een JS-bridge.
  Inclusief batterijmeting op de S25+ en tuning op valse positieven.
  De fase-2-permissies staan in `AndroidManifest.xml` benoemd als comment,
  maar zijn nog niet actief.
- **Fase 3:** opdracht na de wake-frase meteen doorgeven aan de pagina,
  optioneel herstart na reboot. Pas na bewezen fase 2.

## Permissies (fase 1)

- `INTERNET` — JARVIS laden.
- `RECORD_AUDIO` + `MODIFY_AUDIO_SETTINGS` — spraak/Hey Jarvis in de
  WebView; runtime-permissie, alleen Gert-Jan kan die geven.

## Bouwen en installeren

De APK wordt gebouwd door de GitHub Actions-workflow
`.github/workflows/jarvis-android-apk.yml` (JDK 17, Gradle 8.9,
`gradle :app:assembleDebug`). Het resultaat is het artifact
**`jarvis-debug-apk`** op de run-pagina onder Actions.

Sideload op de S25+: artifact downloaden, uitpakken, `app-debug.apk`
installeren (installatie van onbekende apps toestaan voor de app waarmee
je het bestand opent). Geen Play Store.

Staat de workflow niet in de repo (workflows-permissie-blokkade), volg dan
[`docs/workflow-installeren.md`](docs/workflow-installeren.md).

Lokaal bouwen kan ook met Android Studio of `gradle :app:assembleDebug`
in deze map (JDK 17 vereist). Er zit bewust geen Gradle wrapper in de
repo; CI installeert Gradle 8.9 expliciet.

## Wat alleen Gert-Jan kan doen

1. Workflow-bestand kopiëren als het niet meegepusht kon worden
   (zie `docs/workflow-installeren.md`).
2. APK installeren en permissies geven (microfoon; in fase 2 ook
   notificaties en de Samsung-batterij-uitzondering).
3. Eventuele release-signing-key als repo-secret zetten — waarde nooit
   via chat.
4. Op toestel testen: login blijft werken in WebView, hologram en
   dagbriefing laden, Hey Jarvis reageert met de app open.
