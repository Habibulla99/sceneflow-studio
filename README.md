# SceneFlow Studio

A 100% free, serverless, open-access **AI Auto Scene Generator** built with Vite, React, TypeScript, Tailwind CSS, Cloudflare Pages Functions, WebCodecs (`mp4-muxer`), IndexedDB, and optional Google Drive backup.

- **Zero Database & Zero Server Secrets**: All API keys (Cloudflare Workers AI multi-key rotation + optional Gemini TTS key) stay strictly in your browser's `localStorage`.
- **Stateless CORS Proxy**: `/functions/api/cf-run.ts` forwards requests to Cloudflare Workers AI and passes through `429` / quota status codes for automatic multi-key failover.
- **In-Browser 1080p MP4 Renderer**: Uses HTML5 Canvas + WebCodecs (`VideoEncoder` / `AudioEncoder`) + `mp4-muxer` with Ken Burns motion, 0.35s crossfades, and optional Bangla/English (`Hind Siliguri` + `Inter`) caption burn-in.
- **Instant Premiere Pro ZIP Export**: Packages numbered PNGs (`001_00-00_to_00-05.png`), voiceover audio, UTF-8 `subtitles.srt`, `scenes_manifest.json`, and `final_video.mp4` (when rendered).

---

## Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment (optional)**:
   Copy `.env.example` to `.env` if you want Google Drive backup/sync:
   ```bash
   cp .env.example .env
   ```
   Set `VITE_GOOGLE_CLIENT_ID` to your Google OAuth 2.0 Web Client ID (with `http://localhost:8788` and your production domain added to Authorized JavaScript Origins). Leave it empty to run 100% locally with IndexedDB only.

3. **Run locally with Wrangler (recommended so `/api/cf-run` Pages Function works)**:
   ```bash
   npm run build
   npx wrangler pages dev dist --port 8788
   ```
   Open `http://localhost:8788`.

---

## Deploy to Cloudflare Pages (Free Tier)

1. Push this repository to GitHub/GitLab, or deploy directly via Wrangler CLI:
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name sceneflow-studio
   ```
2. If deploying via Cloudflare Dashboard:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variables (optional)**: `VITE_GOOGLE_CLIENT_ID`
3. Cloudflare automatically detects `/functions/api/cf-run.ts` and deploys it as a Pages Function at `/api/cf-run`.
