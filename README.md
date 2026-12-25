# Pet Muscle Arms
Node 24+ with OPENAI_API_KEY in an ignored .env file. Run npm start and open http://127.0.0.1:8081/. Generating a portrait costs money. Run npm test or npm run test:browser with Playwright and PET_FIXTURE for mocked checks.

The OpenAI Images edit endpoint receives the resized JPEG and a fixed accessory reference. Model, size, quality and prompts are fixed in functions/api/photo.js. No generated photos or prompts are written to the database.

For Pages, bind OPENAI_API_KEY and IP_SALT as secrets and DB to D1. Apply scripts/schema.sql. Use SITE_ORIGIN, GA_ID, CLARITY_ID with npm run build. Deploy public build output with functions. Set FEEDBACK=1 only with feedback enabled.

Budget is per database, in microdollars. Local .local/dev.sqlite and deployed DB do not share counters. Deduct prior spending from the deployment allowance before enabling it. This is an estimate, not an account cap. Unknown outcomes hold the full reservation. Inspect SELECT count(*),sum(cost)/1e6,avg(cost)/1e6 FROM edits WHERE cost>0 and reconcile with provider billing. Use a dedicated project without auto recharge and verify remaining credit before opening access. The service keeps timestamp, salted IP hash, request ID and estimated cost. Do not delete counters when rotating IP salt.
Set BUDGET_MICRO_USD to lower the default 10000000 microdollar budget.
