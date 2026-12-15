# UZPIC AI secure API backend

The public GitHub Pages site cannot safely store shared provider API keys. This Worker keeps keys server-side and exposes only the UZPIC AI chat endpoint.

## Routes
- GET /api/health — checks which providers are configured (never returns key values).
- POST /api/chat — accepts { "messages": [{"role":"user","content":"..."}] }.

Provider order: Groq -> Gemini -> Kilo free gateway. Groq and Gemini are optional secrets. Kilo is a best-effort no-key fallback; it may rate-limit or change availability.

## Deploy
1. An adult account owner should create a Cloudflare account and a Worker named `uzpic-ai-api`.
2. In Cloudflare Worker Settings -> Variables and Secrets, add encrypted secrets `GROQ_API_KEY` and/or `GEMINI_API_KEY`. Never put keys in GitHub files or browser code.
3. In GitHub repository Settings -> Secrets and variables -> Actions, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. The workflow `.github/workflows/deploy-uzpic-worker.yml` deploys the Worker when backend files change or when manually run from Actions.
5. Set the `content` of the `<meta name="uzpic-api-base">` tag in `index.html` to the deployed Worker origin (for example `https://uzpic-ai-api.YOUR-SUBDOMAIN.workers.dev`), then commit and test.
6. After deploy, check `GET /api/health`. It reports whether Groq/Gemini secrets are configured, without exposing their values.

## Important product limits
This backend provides text chat only. It does not create video. The current Video Studio creates an AI still image (prompt mode) or animates an uploaded image in the browser and exports a supported WebM/MP4 format. A genuine text-to-video model requires a separate video inference provider and its own access/quota. Do not label the current animation as full AI video generation.
