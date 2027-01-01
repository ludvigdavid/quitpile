# Quitpile

Quit smoking and watch the money you save. Every krona you don't spend on cigarettes is a coin in the piggy bank.

- iPhone app made with Expo (SDK 58), Skia for drawing the coins. Everything is stored on the phone, no accounts.
- `npm install`, then `npm run check` (types and tests) and `npm run web:build` (preview in `dist/`).
- Money pictures and sounds are generated: `node tools/sprites.mjs`, `python3 tools/sounds.py`.
- TestFlight: Actions > "iPhone app" > Run workflow. Needs the secrets APPLE_TEAM_ID, ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8.

Rules: today is smoke-free when you hold the button, otherwise it stays empty. An empty day ends the streak but never takes money, and can be filled in later. A new price counts from that day on.
