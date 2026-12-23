import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  KeyRound,
  Loader2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CfKeyEntry } from '../types';
import { testCfKey } from '../lib/keyManager';

interface ApiKeysTabProps {
  cfKeys: CfKeyEntry[];
  geminiKey: string;
  driveConfigured: boolean;
  driveConnected: boolean;
  onAddCfKey: (label: string, accountId: string, apiToken: string) => void;
  onDeleteCfKey: (id: string) => void;
  onResetCfKey: (id: string) => void;
  onSaveGeminiKey: (key: string) => void;
  onExportKeys: () => void;
  onImportKeys: (jsonText: string) => void;
  onConnectDrive: () => Promise<void>;
  onDisconnectDrive: () => void;
}

export const ApiKeysTab: React.FC<ApiKeysTabProps> = ({
  cfKeys,
  geminiKey,
  driveConfigured,
  driveConnected,
  onAddCfKey,
  onDeleteCfKey,
  onResetCfKey,
  onSaveGeminiKey,
  onExportKeys,
  onImportKeys,
  onConnectDrive,
  onDisconnectDrive,
}) => {
  const [label, setLabel] = useState('');
  const [accountId, setAccountId] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [geminiDraft, setGeminiDraft] = useState(geminiKey);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; ok: boolean; msg: string } | null>(
    null
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId.trim() || !apiToken.trim()) return;
    onAddCfKey(label, accountId, apiToken);
    setLabel('');
    setAccountId('');
    setApiToken('');
  };

  const handleTestExisting = async (entry: CfKeyEntry) => {
    setTestingId(entry.id);
    setTestResult(null);
    const res = await testCfKey(entry.accountId, entry.apiToken);
    setTestResult({ id: entry.id, ok: res.ok, msg: res.message });
    setTestingId(null);
  };

  const handleTestNew = async () => {
    if (!accountId.trim() || !apiToken.trim()) return;
    setTestingId('new');
    setTestResult(null);
    const res = await testCfKey(accountId, apiToken);
    setTestResult({ id: 'new', ok: res.ok, msg: res.message });
    setTestingId(null);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onImportKeys(text);
    e.target.value = '';
  };

  const statusBadge = (status: CfKeyEntry['status']) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
          Active
        </span>
      );
    }
    if (status === 'exhausted') {
      return (
        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
          Exhausted
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-red-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-red-300">
        Invalid
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Cloudflare Multi-Key Rotation */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-violet-400" />
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Cloudflare Workers AI Keys (Multi-Key Auto-Rotation)
              </h2>
              <p className="text-xs text-zinc-400">
                Stored strictly in your browser localStorage. Automatically rotates on 429/Neuron
                exhaustion and resets daily at 00:00 UTC.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportKeys}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export Keys (JSON)
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700">
              <Upload className="h-3.5 w-3.5" />
              Import Keys (JSON)
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Add New Key Form */}
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (e.g. Account 1)"
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
          />
          <input
            type="text"
            required
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            placeholder="Cloudflare Account ID"
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
          />
          <input
            type="password"
            required
            value={apiToken}
            onChange={(e) => setApiToken(e.target.value)}
            placeholder="Workers AI API Token"
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={testingId === 'new' || !accountId.trim() || !apiToken.trim()}
              onClick={handleTestNew}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
            >
              {testingId === 'new' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Test Key'}
            </button>
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Key
            </button>
          </div>
        </form>

        {testResult && (
          <div
            className={`rounded-lg border px-3 py-2 text-xs ${
              testResult.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/30 bg-red-500/10 text-red-300'
            }`}
          >
            {testResult.msg}
          </div>
        )}

        {/* Keys Table */}
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3">Label</th>
                <th className="px-4 py-3">Account ID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Est. Neurons (Today UTC)</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 bg-zinc-900/40">
              {cfKeys.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    No Cloudflare Workers AI keys added yet. Add at least one free-tier key above.
                  </td>
                </tr>
              ) : (
                cfKeys.map((k) => (
                  <tr key={k.id} className="hover:bg-zinc-900/80">
                    <td className="px-4 py-3 font-medium text-zinc-100">{k.label}</td>
                    <td className="px-4 py-3 font-mono text-zinc-400">
                      {k.accountId.slice(0, 6)}...{k.accountId.slice(-4)}
                    </td>
                    <td className="px-4 py-3">{statusBadge(k.status)}</td>
                    <td className="px-4 py-3 text-zinc-300">
                      {k.estimatedNeuronsUsed.toLocaleString()} / 10,000
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={testingId === k.id}
                          onClick={() => handleTestExisting(k)}
                          className="rounded border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
                        >
                          {testingId === k.id ? 'Testing...' : 'Test Key'}
                        </button>
                        {k.status !== 'active' && (
                          <button
                            type="button"
                            onClick={() => onResetCfKey(k.id)}
                            title="Reset status to Active"
                            className="rounded border border-zinc-700 bg-zinc-800 p-1 text-zinc-300 hover:bg-zinc-700"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteCfKey(k.id)}
                          title="Delete Key"
                          className="rounded border border-zinc-800 bg-zinc-950 p-1 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Optional Gemini Key + Google Drive Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Optional Gemini API Key (Bangla & English TTS)
            </h3>
          </div>
          <p className="text-xs text-zinc-400">
            Used directly from your browser for natural Bangla & English AI voiceovers via Gemini
            TTS. Never sent to our proxy.
          </p>
          <div className="flex items-center gap-2">
            <input
              type="password"
              value={geminiDraft}
              onChange={(e) => setGeminiDraft(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onSaveGeminiKey(geminiDraft)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-100 border border-zinc-700 hover:bg-zinc-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Save
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-sky-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Google Drive Sync Status</h3>
          </div>
          {!driveConfigured ? (
            <p className="text-xs text-zinc-400">
              Not configured. Add{' '}
              <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">
                VITE_GOOGLE_CLIENT_ID
              </code>{' '}
              in your environment variables to enable cross-PC Drive backup.
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-zinc-300">
                Status:{' '}
                <strong className={driveConnected ? 'text-emerald-400' : 'text-zinc-400'}>
                  {driveConnected ? 'Connected' : 'Disconnected'}
                </strong>
              </span>
              {driveConnected ? (
                <button
                  type="button"
                  onClick={onDisconnectDrive}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  Disconnect Drive
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onConnectDrive}
                  className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500"
                >
                  Connect Google Drive
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
