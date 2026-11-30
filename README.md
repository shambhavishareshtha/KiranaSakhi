# Kirana Sakhi

Kirana Sakhi is a voice-assisted records app for kirana shop owners. The Hindi and English workspace supports manual forms and a shared voice command panel for products, customer accounts and deliveries, and employees.

## Run locally

From the project folder, with Node.js 22.13 or later and npm installed:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [http://127.0.0.1:5182/](http://127.0.0.1:5182/). On macOS and Linux use `npm` in place of `npm.cmd`. This command starts both the frontend and the local records API without an API key, Wispr or an environment file.

SQLite creates `data/shop.sqlite` on first startup and seeds it with fictional examples, including two Sharma customers with distinct addresses and zero balances. Set the process variable `KIRANA_DB_PATH` to use a separate database file. The dev and preview commands bind to loopback for local use. This phase has no account authentication and is intended for local review.

## Verify the production build and PWA

```powershell
npm.cmd run check
npm.cmd test
npm.cmd run build
npm.cmd run start
```

Open [http://127.0.0.1:4183/](http://127.0.0.1:4183/). The service worker runs in this production preview. Open the workspace once online, wait for the worker to take control, then try reloading the same URL offline. The workspace will display a connectivity message. Install through the browser’s install prompt when offered, or open the workspace’s browser-specific guidance.

Language preference is stored on the device. The workspace uses fragment URLs so its static shell can reopen offline. Live records require a connection to the shop API. The service worker precaches static assets only and never queues record changes. When a save result is uncertain, the tab retains its pending request in session storage for an explicit retry. The server checks the request ID together with the change inside the same SQLite transaction.

## Phase boundaries

Product quantities use thousandths of the stored unit. Money uses integer paise and transaction dates use Asia/Kolkata. The first salary payment fixes the terms for its salary month. Settings changes apply when no payment has fixed the month's terms. Attendance is recorded independently.

To connect a separately served frontend, set the build-time `VITE_API_BASE_URL` and configure the API process with the exact trusted `KIRANA_ALLOWED_ORIGIN`. The included server is configured for local review. A public deployment needs authentication, data separation and HTTPS.

## Try voice commands with Wispr Flow

Install and open Wispr Flow on your device. Open the workspace in either language and select **Speak with Wispr Flow** to focus the command box and reveal **Set up Wispr Flow**. Use your configured desktop shortcut or the Wispr dictation control on your phone. Wait for the text to appear in the box, then press Enter or select **Review / समझो**. The same box accepts typed commands, answers, corrections, and confirmations. Review the named record, amount or quantity, and date before saying **Haan** or selecting **Confirm**. Say **Rehne do** or select **Cancel** to discard a draft. Select **Speak with Wispr Flow** again before a new dictation to stop any reply that is still playing. [Wispr Flow features](https://wisprflow.ai/features)

Use a fictional shop for these checks. Add **Sugar** and **Atta** with unit `kg`, and add **Raju** with a monthly salary if these records are absent.

| Say or type | Expected interaction |
| --- | --- |
| शर्मा जी के नाम ₹३५० उधार लिखो। | Choose the Sharma at 12 Neem Lane, then confirm. |
| Unhone 100 rupaye wapas de diye. | The proposal identifies the same Sharma and records a ₹100 repayment only after confirmation. |
| Sharma 12 Neem Lane ka kitna bakaya hai? | The current balance is ₹250 if the account started at zero. |
| Add five kilograms of sugar to the purchase list. | Review and confirm a 5 kg purchase requirement. |
| Cheeni aa gayi. | Review and confirm receipt of the pending purchase. |
| Kal Sharma ji ko do kilo atta bhejna. | Choose the customer and confirm the delivery address, 2 kg of Atta, and tomorrow's date. |
| Raju aaj absent hai. | Confirm attendance for the current shop date. |
| Raju ko is mahine ki salary mein 5000 de diye. | Confirm the ₹5,000 payment for the current salary month. |
| Pichhli entry undo karo. | Review the latest confirmed voice entry from this browser, then confirm the reversal. |

After your first interaction, replies are spoken using an available local Hindi or Indian English voice. Select an available voice, stop playback, or replay the latest reply. Written replies remain available if the browser blocks playback or the device has no matching voice.

The interpreter supports common commands, number words, and product aliases. It asks about missing fields or ambiguous records. Say saved names or their distinguishing details. For unusual names, unsupported wording, or updates with several items, use simpler commands or the manual forms. Use a date in `YYYY-MM-DD` or a month in `YYYY-MM` when a relative date would be unclear. If the unit differs from the one saved for a product, repeat the quantity in the saved unit.

Common commands and clarifications run through the local interpreter. The application sends confirmed action fields to the shop API. A financial undo appends a linked reversal and keeps the original entry. Later changes can prevent undo. Undo applies to confirmed voice entries from this browser.

## Optional Gemini text interpretation

1. Copy `.env.example` to `.env.local` in the project folder. Put the key in `GEMINI_API_KEY` in that local file. Start or restart the server. For Docker, Compose imports the same file when it exists.
2. In the workspace, enable **Use Gemini when a submitted command needs more interpretation**. Try “Book a charge of ₹350 for Sharma into the tab.” If two Sharma accounts match, select the right one, review, and confirm.

The key belongs to the server environment and `.env.local` is excluded from Git and Docker build context. Keep it out of any `VITE_` variable, screenshots, and recordings.

Wispr transcribes speech before Kirana Sakhi sees the text. Supported instructions, confirmations, cancellations, corrections and candidate selections use local logic. When enabled and permitted by the operator, Gemini classifies an unresolved submitted instruction and can label the roles of its masked numbers and dates. The server sends a filtered set of intent words, number/date placeholders and up to four matching record types. The server resolves actual records and values locally, validates the proposal, and saves only after confirmation.

The default is the official `gemini-3.5-flash-lite` model with structured output via the Interactions API. Set `GEMINI_MODEL` to a compatible official model if needed. Defaults allow one attempt per submitted fallback request, 420 characters per input, 12 requests per browser and 120 per running server per hour, plus a 5-second provider timeout and a 180-token output budget. The server makes no automatic provider retries. Requests consume model quota and can incur charges. Use the example file to adjust the limits. [Gemini model and pricing](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)

The masked vocabulary can lose meaning in unusual wording. Try a simpler instruction or a manual form after an unclear result, rate limit, or provider error. The shop server must be reachable to save. Wispr and Gemini each have their own connectivity, availability, and plan constraints. The offline PWA shell remains available, while dictation and remote interpretation depend on their providers.

## Docker for local review

With Docker Engine and Compose 2.24 or newer available:

```powershell
docker compose up --build -d
docker compose ps
docker compose restart kirana-sakhi
```

Open [http://127.0.0.1:4183/](http://127.0.0.1:4183/). The default named volume keeps SQLite records across container restarts and ordinary `docker compose down`. If you want the container to use the existing local database, back it up, close the local server, then set `KIRANA_DB_STORAGE=./data` in the shell or Compose interpolation file before starting. The mounted directory must be writable by the container’s `node` user. Use one running server for that database at a time.

## Submission materials

- [Pitch PDF](output/pdf/kirana-sakhi-pitch.pdf)
- [Timed YouTube demo script](submission/demo-script.md)
- [Submission checklist](submission/checklist.md)

References: [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [Capacitor documentation](https://capacitorjs.com/docs)

