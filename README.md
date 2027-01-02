# Quitpile

Your time without smoking or vaping in years, months, weeks and days, with money saved, health steps, statistics and a calendar of smoke-free days.

- iPhone app made with Expo (SDK 58). Everything is stored on the phone, no accounts.
- `npm install`, then `npm run check` (types and tests) and `npm run web:build` (preview in `dist/`).
- What it says about health comes from the World Health Organization, the CDC, the US Surgeon General, the NHS and published studies, listed in `src/engine/health.ts`. It is not medical advice.
- TestFlight: Actions > "iPhone app" > Run workflow. Needs the secrets APPLE_TEAM_ID, ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8.
