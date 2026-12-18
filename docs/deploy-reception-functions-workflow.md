# Deploy Reception AI Edge Functions — workflow-voorstel

De GitHub App waarmee Muse schrijft mag geen bestanden onder
`.github/workflows/` aanmaken (403 Resource not accessible by integration,
geverifieerd 18 dec 2026). Daarom staat de workflow hier als voorstel.
Gert-Jan: kopieer onderstaande YAML naar
`.github/workflows/deploy-reception-functions.yml` op deze branch
(via GitHub web-editor: Add file -> Create new file), of lokaal committen.

Voor eerste run:
1. Supabase access token aanmaken (supabase.com -> account -> Access Tokens).
2. GitHub repo -> Settings -> Secrets and variables -> Actions ->
   New repository secret: naam `SUPABASE_ACCESS_TOKEN`, waarde = token.
   Deel de waarde nooit in chat.
3. Merge, daarna Actions -> Deploy Reception AI Edge Functions -> Run workflow.

```yaml
name: Deploy Reception AI Edge Functions

on:
  workflow_dispatch:
    inputs:
      project_ref:
        description: "Supabase project ref"
        required: true
        default: "ndecxbsrxspkuxjsbndq"
        type: string

permissions:
  contents: read

concurrency:
  group: supabase-functions-deploy
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ai-receptionist-host
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
        with:
          version: 2.122.1
      - name: Deploy public-reception-chat
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
        run: supabase functions deploy public-reception-chat --project-ref "${{ inputs.project_ref }}"
      - name: Deploy reception-chat
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
        run: supabase functions deploy reception-chat --project-ref "${{ inputs.project_ref }}"
```

Details: handmatig only (geen push-trigger), CLI gepind 2.122.1,
alleen deze twee functies, geen migraties, geen secret-wijzigingen.
