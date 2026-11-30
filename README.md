# Kirana Sakhi

**A Hindi and English voice-first shop assistant for India’s neighbourhood kiranas.**

When a customer buys on credit, a delivery arrives, and an employee calls in sick, all three need to make it into the shop’s records. Kirana Sakhi gives owners one place to say or type what happened, review the details, and save.

[Quick start](#run-locally) · [Two-minute demo](#try-the-two-minute-demo) · [Pitch PDF](output/pdf/kirana-sakhi-pitch.pdf) · [Timed recording script](submission/demo-script.md)

![Kirana Sakhi homepage showing an illustrated shopkeeper at the counter beside the Hindi and English introduction](docs/kirana-sakhi-home.webp)

| Area | What you can do |
| --- | --- |
| **Products** | Check stock, build a purchase list, and mark supplies received. |
| **Customers** | Record credit and repayments, check balances, and schedule deliveries. |
| **Employees** | Record attendance, manage salary settings, and log payments by month. |

The same command box sits at the top of the Overview and all three working sections. Manual forms are available in each section. Common commands support English, Hindi, and Roman Hindi, including mixed-language phrases such as “Nahi, 3 kilo.”

## Run locally

From the repository folder, with **Node.js 22.13 or later** and npm installed:

```sh
npm ci
npm run dev
```

Open [http://127.0.0.1:5182/](http://127.0.0.1:5182/), choose **Hindi** or **English**, and type a command. This starts the frontend and shop API together. Typed commands work without a key, environment file, or dictation app. In Windows PowerShell, use `npm.cmd` if script execution blocks `npm`.

SQLite creates `data/shop.sqlite` and seeds it with fictional records on first startup. Set `KIRANA_DB_PATH` before startup to keep the demo separate from your shop data. For example, in PowerShell:

```powershell
$env:KIRANA_DB_PATH = Join-Path $env:TEMP ('kirana-demo-' + [guid]::NewGuid() + '.sqlite')
npm.cmd run dev
```

Stop the previous development instance first if port `5182` is already in use.

## Try the two-minute demo

Use a fresh fictional shop. Select **Review / समझो** after each command. This entire sequence works with Gemini off.

| Say or type | What to show |
| --- | --- |
| `Please add 5kg of rice to the list` | A purchase proposal for **Rice · 5 kg**. Leave it unconfirmed. |
| `Ramesh is absent today` | The rice draft clears. The app asks which employee you meant because Ramesh is absent from the starter records. |
| `How much rice is left?` | The answer shows **6 kg** in a fresh shop. |
| `Add 5 kg rice to my shopping list` | A new purchase proposal appears. Leave it unconfirmed. |
| `Nahi, 3 kilo` | The draft changes to **3 kg**. Select **Confirm** to save, then show the **Undo** option. |

For a customer example, enter `शर्मा जी के नाम ₹३५० उधार लिखो।` and choose the Sharma at **12 Neem Lane**. Confirm the credit, then enter `Unhone 100 rupaye wapas de diye.` and confirm the repayment. The selected account shows **₹250** outstanding if it started at zero. The other Sharma account stays separate.

### Dictate with Wispr Flow

1. Install and open Wispr Flow, then configure its shortcut or dictation control.
2. Choose **Speak with Wispr Flow** in Kirana Sakhi. This focuses the text box and shows inline setup help.
3. Use your Wispr shortcut or device control, speak, wait for the transcript, and select **Review / समझो**.

Wispr transcribes through its installed app. After your first interaction, Kirana Sakhi uses an available local Hindi or Indian English voice to speak replies. You can select a voice, stop speech, or replay the latest reply. Written replies stay visible if speech is unavailable.

If several records match, select the one you mean. Use `YYYY-MM-DD` or `YYYY-MM` when a relative date or month would be unclear. Select **Cancel** or say `Rehne do` to discard a draft. Select **Confirm** or say `Haan` after checking the proposal.

## How a command becomes a record

```mermaid
flowchart LR
    Input["Typed text or Wispr transcript"] --> Review["Review"]
    Review --> Local["Local interpreter"]
    Local --> Reply["Answer, clarification, or proposal"]
    Local -.->|Unresolved and Gemini enabled| Gemini["Filtered server-side classification"]
    Gemini --> Reply
    Reply -->|Confirm a proposal| API["Shop API validates the change"]
    API --> DB[("SQLite")]
```

- **Drafts follow the current command.** A new instruction replaces an unfinished proposal. A compatible correction updates the draft. Late responses cannot replace a newer review.
- **Confirmation controls writes.** A retry with the same request ID cannot save the same change twice. Undo applies to eligible confirmed voice entries from the current browser. Financial undo adds a linked reversal and keeps the original ledger entry.
- **Records use shop-specific rules.** Money uses integer paise. Product quantities use thousandths of the stored unit. Transaction dates use `Asia/Kolkata`. The first salary payment fixes the terms for that month. Attendance is recorded independently.

### Optional Gemini interpretation

Copy [`.env.example`](.env.example) to `.env.local`, set `GEMINI_API_KEY`, and restart the server. In the workspace, enable **Use Gemini when a submitted command needs more interpretation**. Common commands use the local interpreter.

For unresolved commands, the server sends filtered intent words, number and date placeholders, and up to four matching record types. Actual values, record lookup, and proposal validation stay local. The key belongs to the server. Keep it out of `VITE_` variables and recordings. Git and Docker exclude `.env.local`.

The default model is `gemini-3.5-flash-lite`, configurable through `GEMINI_MODEL`. The server makes one provider attempt per request, with a five-second timeout and default limits of 12 requests per browser and 120 per server per hour. Optional requests can consume quota and incur charges. [Example configuration](.env.example) · [Gemini model documentation](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)

## Verify and run the production build

```sh
npm run check
npm test
npm run build
npm start
```

Open [http://127.0.0.1:4183/](http://127.0.0.1:4183/). The tests exercise local interpretation, command switching, corrections, stale responses, and save behavior with isolated data and mocked provider requests. They require no Gemini key.

For an offline check, visit the workspace once while online and let the service worker take control. Reload the same URL offline to see the cached workspace and its connectivity message. The cache stores static assets. Live records and saves require a reachable shop API. The app keeps uncertain save requests in the tab for an explicit retry. Follow the browser’s install prompt when available.

<details>
<summary>Docker and separate frontend configuration</summary>

With Docker Engine and Compose 2.24 or newer:

```sh
docker compose up --build -d
docker compose ps
```

Open [http://127.0.0.1:4183/](http://127.0.0.1:4183/). The default named volume preserves SQLite records across restarts and ordinary `docker compose down`. Compose loads `.env.local` when present. To use an existing local database, back it up, stop the local server, and set `KIRANA_DB_STORAGE=./data` before starting Compose. The mount must be writable by the container’s `node` user. Run one server per database file.

For a separately served frontend, set `VITE_API_BASE_URL` before building and set the exact trusted `KIRANA_ALLOWED_ORIGIN` on the API process. The app is configured for loopback review. A public deployment needs authentication, shop-level data separation, and HTTPS.

</details>

## Explore the code and submission

| Where | What’s there |
| --- | --- |
| [Home](src/Home.tsx) and [ShopScene](src/ShopScene.tsx) | React and GSAP shop introduction, language selection, and reduced-motion support. |
| [VoicePanel](src/VoicePanel.tsx) and [voice interpreter](src/voice.mjs) | The shared command box and local interpretation. |
| [Shop API](server/api.mjs) and [store](server/store.mjs) | Node.js records API, validation, SQLite storage, and undo. |
| [Semantic fallback](server/semantic.mjs) | Optional Gemini classification, redaction, and limits. |
| [Service worker build](scripts/build-sw.mjs) | Offline workspace shell and production asset caching. |

The proposed six-week pilot would recruit 10 owner-operated kiranas and measure entry time, command accuracy, and weekly return usage. The [pitch PDF](output/pdf/kirana-sakhi-pitch.pdf) covers the pilot ask. The [submission checklist](submission/checklist.md) records the live provider, Docker, and release checks still pending.
