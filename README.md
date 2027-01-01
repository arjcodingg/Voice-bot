# Voice assistant (English and Urdu)

1. GitHub: create a public repo named `voice-bot`. Upload all four files (Add file > Upload files).
2. Repo Settings > Pages > Deploy from a branch > `main`, `/ (root)` > Save.
   Your site: `https://USERNAME.github.io/voice-bot/`
3. Google AI Studio (aistudio.google.com): create an API key. Do not put it in GitHub.
4. Cloudflare (free): Workers & Pages > create a Hello World worker > Deploy > Edit code.
   Replace the code with `worker.js`, then Deploy.
5. Worker Settings > Variables and Secrets:
   - `GEMINI_KEY` (Secret): your key
   - `SITE_ORIGIN` (Text): `https://USERNAME.github.io` (lowercase, no slash at the end)
   - `KNOWLEDGE_URL` (Text): `https://USERNAME.github.io/voice-bot/knowledge.txt`
6. In `index.html`, replace `https://YOUR-WORKER.workers.dev` with your worker URL. Commit.
7. Open your site in Chrome, allow the microphone, and test both languages.

To teach the bot, edit `knowledge.txt` and commit.
