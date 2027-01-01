# Quitpile

Quit smoking and watch the money you save pile up. Every cigarette you don't smoke drops a coin; old coins turn into bills, bags and gold bars.

- iPhone app made with Expo (SDK 58), Skia for drawing and Matter.js for the physics. Everything is stored on the phone, no accounts.
- `npm install`, then `npm run check` (types and tests) and `npm run web:build` (preview in `dist/`).
- Money pictures and sounds are generated: `node tools/sprites.mjs`, `python3 tools/sounds.py`.
- TestFlight: Actions > "iPhone app" > Run workflow. Needs the secrets APPLE_TEAM_ID, ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8.

Rules: a slip resets the streak but never the money. A new price counts from that day on. Unanswered days are asked about and don't break the streak.
