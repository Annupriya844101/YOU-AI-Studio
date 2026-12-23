# YOU AI Studio

Mobile-first creator-business workspace. Built to be usable from an Android phone and packaged as a PWA or Android APK.

## MVP features (v0.9.1)
- Google Gemini 3.5 Flash-Lite AI script generation using a user-supplied API key
- AI connection test and clear error feedback
- Shorts/Reels idea planner
- Transcript-to-SRT formatter and download
- Project tracker
- Client, fee, received and pending payment tracker
- Local browser storage and offline app-shell caching
- Production Studio: script-to-shot-list workflow and device voice preview
- JSON backup and restore for local workspace data\n- Branded invoices with business profile, multiple line items and editable received amount
- Print / save invoice as PDF\n- Client order manager with due dates, notes, order value and delivery status pipeline\n- Client WhatsApp contact field, pending-payment list and pre-filled manual WhatsApp reminders\n- Business analytics for contracted, collected and outstanding amounts\n- Script-to-shot-list production workflow with editable checklist state and downloadable production brief\n- Payment ledger with monthly collections, top clients and JSON backup/restore
- GitHub Actions workflow for a debug Android APK

## Run locally
Serve this folder with any static web server. Opening `index.html` directly works for the core tools; PWA install/offline features require HTTPS or localhost.

## Android APK from GitHub
1. Open the repository's **Actions** tab.
2. Select **Build YOU AI Studio APK**.
3. Tap **Run workflow** and wait for the workflow to finish.
4. Open the successful run and download the `you-ai-studio-debug-apk` artifact.

The first build creates the Android wrapper in the CI workspace. It does not commit generated Android platform files back to the repository.

## Important limitations
- Gemini calls require internet and a Google AI Studio API key. The key is entered at runtime and is not saved in app storage or backups. This direct client connection is intended for personal testing; do not distribute an APK containing your own key.
- Voice preview uses device/browser speech synthesis; it does not export audio.
- Shot lists are production prompts, not generated video footage.
- Backup/restore is manual JSON export/import; cloud sync is not available.
- Subtitle tool formats supplied text; it does not transcribe audio.
- Project/client data is stored in this browser's local storage on this device. It is not synced or backed up to a server.
- This APK workflow creates a debug APK for testing. Production distribution and reliable in-place upgrades need a protected, persistent Android signing key and release workflow.
- Do not put API keys in frontend code or commit them to this public repository.

## Version
0.9.1


## v1.0.0 — Secure Gemini gateway
- Added Cloudflare Worker backend (`worker.js`) and Wrangler configuration (`wrangler.toml`).
- Gemini API key is stored as a Cloudflare Worker secret, not inside the Android app.
- Added AI Assistant command center and configurable gateway URL.
- Script Writer now routes requests through the secure gateway.
- Deployment: install Wrangler, run `npx wrangler login`, `npx wrangler secret put GEMINI_API_KEY`, then `npx wrangler deploy`. Set the returned Worker URL in AI Assistant. Restrict `ALLOWED_ORIGIN` to your app's hosted origin where applicable.
- This release provides the secure gateway and assistant foundation; external actions such as publishing, messaging and payments are not automatically executed. Add dedicated integrations and explicit confirmation before enabling them.
