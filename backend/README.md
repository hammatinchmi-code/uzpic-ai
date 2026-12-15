# UZPIC AI secure API backend

The public GitHub Pages site cannot safely store shared provider API keys. This Worker keeps keys server-side and exposes only the UZPIC AI chat endpoint.

## Routes
- GET /api/health — checks which providers are configured (never returns key values).
- POST /api/chat — accepts { "messages": [{"role":"user","content":"..."}] }.

Provider order: Groq -> Gemini -> Kilo free gateway. Groq and Gemini are optional secrets. Kilo is a best-effort no-key fallback; it may rate-limit or change availability.

## Deploy
1. Create a Cloudflare Worker named `uzpic-ai-api` and upload this folder's `worker.js` with `wrangler.toml`, or deploy it using Wrangler.
2. In Worker Settings -> Variables and Secrets, add encrypted secrets named `GROQ_API_KEY` and/or `GEMINI_API_KEY`. Never put keys in GitHub files or browser code.
3. Keep the deployed Worker URL private until its secrets are configured. The allowed website origin is currently `https://hammatinchmi-code.github.io`.
4. Set `UZPIC_API_BASE` in `index.html` to the Worker origin (for example `https://uzpic-ai-api.YOUR-SUBDOMAIN.workers.dev`), then commit and test.

Free quotas are limited and can change. Gemini free-tier data handling may differ from paid-tier handling; do not send passwords, private documents, or sensitive personal data.

## Important product limits
This backend provides text chat only. It does not create video. The current Video Studio creates an AI still image (prompt mode) or animates an uploaded image in the browser and exports a supported WebM/MP4 format. A genuine text-to-video model requires a separate video inference provider and its own access/quota. Do not label the current animation as full AI video generation.
