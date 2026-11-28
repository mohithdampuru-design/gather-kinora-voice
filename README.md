# Gather — Kinora's Voice Assistant

**Speak, review, correct, confirm. Organise your day in your preferred language.**

Built by Mohith Dampuru for Scaler × Wispr Flow, under **Everyday access for all**.

Live prototype: https://kinora-voice-assistant.pages.dev/

## What problem does it address?

Typing separate descriptions, amounts, dates and times creates friction for people who prefer speaking. Gather guides expense entry and daily planning through voice, reads details back, and asks for confirmation before saving. First intended users are students, household organisers and people who find mobile typing difficult. These are target users, not a claim of validated market demand.

## Start with one command (no secret keys needed)

With Docker Desktop running, from this folder:

```sh
docker compose up --build
```

Open **http://localhost:3000**. This starts the real interface, guest access, manual income/expense entry, local storage, planner and graphs. **Live transcription and spoken replies require a Sarvam key and available provider credits.** Missing credentials produce an explicit setup error; voice is not simulated. No dependencies need to be downloaded by npm.

Without Docker, use Node.js 22 or newer:

```sh
npm start
```

Stop with Ctrl+C. Data is stored in the browser; restarting the server does not erase browser records. Clearing browser data does.

## Enable live speech (optional)

Copy `.env.example` to `.env` and set `SARVAM_API_KEY` to your own key. Restart the server/container. The key stays on the server. Never place it in browser code or commit it. Sarvam usage may incur charges. The health endpoint `/api/health` returns whether speech is configured, without exposing the key.

Microphone capture needs browser permission and localhost or HTTPS. Opening a plain HTTP LAN address on a phone may prevent recording. Use the public HTTPS prototype for phone testing.

## Try the core flow

1. Enter Gather, then choose the speaking language. Dashboard language is a separate choice.
2. Start expense entry and answer the guided questions, for example a fictional grocery expense of 450 rupees.
3. At review, say an explicit correction such as “Change the amount to 200.”
4. Review the result and confirm/save. Corrections alone do not save a record.
5. Check the expense journal and totals. Try a timed task in Daily Planner and mark it complete.

## Features

- English, Telugu, Hindi, Kannada, Tamil and Malayalam speaking choices and independent dashboard language.
- Voice guidance, repeat, draft corrections and confirmation before saving.
- Daily Planner with time, duration, completion tracking and spoken summaries.
- Income/expense records, deletion, graphs and warnings based on recorded income.
- Opt-in morning planning emails at 7 am and evening reports at 8 pm IST, when production services are configured.
- Guest access, email/password accounts, email recovery and a permission-controlled organizer view.
- Larger controls, high contrast and keyboard support. Testing with blind users is still needed.
- Per-browser voice request usage display. This is not the provider credit balance.

## Accounts, data and dependencies

The snapshot includes the **public Firebase web configuration** used by the live prototype; it is an application identifier, not a private server credential. Accounts use Firebase Authentication and Firestore profile records. Use guest mode for reviewing without creating an account. If hosting your own copy, replace the configuration in `app/auth.mjs`, the Firebase project identifier in `app/report-server.mjs`, and configure your own authentication domains and Firestore rules from `app/firestore.rules`. Rebuild the worker after changing backend source. Never grant organizer privileges from client code: organizer documents must be provisioned by the project owner through a trusted admin process.

Main task and expense records are stored locally in an account-specific browser space. Full cross-device record syncing is not implemented. Enabling reports sends an opted-in snapshot to the report service. Sarvam processes recorded speech and text for transcription, interpretation and generated speech. Firebase SDKs load from Google's CDN; accounts need internet access.

## Cloudflare production deployment and email

`app/_worker.js` is the bundled Cloudflare Pages worker from this release. `app/sarvam-worker.mjs` and `app/report-server.mjs` are its backend sources. `scripts/build-worker.mjs` regenerates the bundle. `app/_routes.json` routes `/api/*` through it. The local server uses this same bundle.

For your own Cloudflare Pages project, upload the front-end assets plus `_worker.js` and `_routes.json`, excluding tests, backend source, scheduler configuration and rules. Set `SARVAM_API_KEY` as a secret. Email additionally requires a KV binding called `REPORTS`, secrets `BREVO_API_KEY` and `REPORT_DISPATCH_KEY`, a verified `REPORT_FROM` address, `REPORTS_READY=true`, and `APP_URL` set to your deployment. Configure the separate scheduler from `app/report-scheduler.toml` and change its endpoint to your own site before deployment. Its dispatch secret must match the site's secret. The cron times are UTC equivalents of 7 am and 8 pm IST.

The local Node/Docker server intentionally has no production KV or email scheduler: it cannot send report emails. Production report delivery was reported working by the builder; automated tests do not verify inbox delivery.

## Tests

```sh
npm test
```

The carried-over suite contains **44 checks** for confirmation/correction, dates, account isolation, password recovery timeout handling, recording cancellation, report scheduling and usage counts. External provider calls are mocked. These checks do not establish real-world speech accuracy or accessibility compliance.

## Wispr Flow use

The builder used **Wispr Flow to dictate the product idea and development prompts**. Gather's in-app voice pipeline uses Sarvam. Gather is a separate prototype inspired by Kinora's everyday organisation concept.

## Current limitations and next steps

- Voice needs connectivity, working provider services and credits; six-language accuracy has not been measured with a representative user group.
- Task reminders require an open, awake app page; background push is not implemented.
- Local task/expense records do not automatically sync between devices. Report emails depend on the latest opted-in snapshot.
- Voice limits are per running worker instance/connection and are not a global distributed quota.
- The removed cinematic intro's older assets remain in this source snapshot but are not part of the active entry flow.
- Next: a proposed 10-user Telugu/English pilot measuring unassisted completion, correction success, latency and cost, followed by broader language and accessibility validation.

No competitor speed comparison, adoption metric or shortlisting guarantee is claimed.

## Source and third-party notices

This repository contains the current application snapshot and backend source, not the historical editing scripts or any private account exports. Country calling code data retains the accompanying `app/phone-LICENSE.txt` notice. Firebase, Cloudflare, Sarvam and Brevo remain subject to their respective service terms. No open-source license is granted for the original Gather code in this release; public visibility permits review but does not itself grant reuse rights.
