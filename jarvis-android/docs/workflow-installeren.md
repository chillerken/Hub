# APK-workflow installeren (alleen nodig als de workflow niet meegepusht kon worden)

De Muse GitHub App heeft geen `workflows`-permissie (403 op
`.github/workflows/`, zie PR #52). Als het workflow-bestand daarom niet in
deze PR zit, zet Gert-Jan het zelf klaar — 2 minuten werk:

1. Open in GitHub de branch `feature/jarvis-android-mvp` van `chillerken/Hub`.
2. Ga naar `jarvis-android/docs/jarvis-android-apk-workflow.yml` en kopieer
   de volledige inhoud.
3. Maak op dezelfde branch een nieuw bestand
   `.github/workflows/jarvis-android-apk.yml` (Add file → Create new file,
   typ het pad inclusief mappen) en plak de inhoud.
4. Commit rechtstreeks op `feature/jarvis-android-mvp`.
5. De push triggert meteen de workflow "JARVIS Android APK" (push-pad
   `jarvis-android/**` en het workflow-bestand zelf). Volg de run onder
   het tabblad **Actions**.
6. Na een groene run: download het artifact **`jarvis-debug-apk`** onderaan
   de run-pagina, pak het uit en installeer `app-debug.apk` op de S25+
   (sideload: installatie van onbekende apps toestaan voor de app waarmee
   je het bestand opent).

Let op: de knop "Run workflow" (workflow_dispatch) verschijnt pas als het
workflow-bestand op `main` staat, dus na merge van deze PR. Tot dan bouwt
elke push naar `jarvis-android/**` automatisch een nieuwe APK.

Als de workflow wél in de PR zit, is deze instructie overbodig en kan dit
bestand plus `jarvis-android-apk-workflow.yml` verwijderd worden.
