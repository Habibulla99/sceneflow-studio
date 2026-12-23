import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onBack: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onBack }) => {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Studio
      </button>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-100">Privacy Policy</h1>
            <p className="text-xs text-zinc-400">SceneFlow Studio</p>
          </div>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
          <p>
            SceneFlow Studio is a 100% client-side, serverless web application designed with a
            strict zero-database, zero-tracking architecture.
          </p>

          <section className="space-y-1.5">
            <h2 className="text-sm font-semibold text-zinc-100">1. Client-Side Processing</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              All project editing, audio/image handling, IndexedDB auto-saving, ZIP packaging, and
              1080p MP4 video rendering run directly in your browser. We do not operate a backend
              database or store your media, scripts, or projects on any server.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-semibold text-zinc-100">2. API Keys &amp; Local Storage</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Your Cloudflare Workers AI keys and optional Gemini API key are stored exclusively in
              your browser&apos;s <code className="text-zinc-200">localStorage</code>. When you run
              a Cloudflare Workers AI request, your browser sends your key through our stateless
              CORS proxy (<code className="text-zinc-200">/api/cf-run</code>) solely to forward the
              request to Cloudflare&apos;s API; keys are never logged or persisted on the server.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-semibold text-zinc-100">
              3. Google Drive Access (<code className="text-zinc-200">drive.file</code> scope)
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              If you choose to connect Google Drive for cross-PC backup, SceneFlow Studio requests
              only the <code className="text-zinc-200">https://www.googleapis.com/auth/drive.file</code>{' '}
              OAuth 2.0 scope. This restricts access strictly to the{' '}
              <strong>SceneFlow Studio Projects</strong> folder and files created by SceneFlow
              Studio itself—the app cannot read, modify, or delete any other files in your Google
              Drive.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
