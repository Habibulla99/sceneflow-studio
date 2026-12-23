import type { CfKeyEntry } from '../types';

const CF_KEYS_STORAGE = 'sceneflow_cf_keys_v1';
const GEMINI_KEY_STORAGE = 'sceneflow_gemini_key_v1';

const MODEL_NEURON_ESTIMATES: Record<string, number> = {
  '@cf/openai/whisper-large-v3-turbo': 400,
  '@cf/meta/llama-4-scout-17b-16e-instruct': 300,
  '@cf/mistralai/mistral-small-3.1-24b-instruct': 250,
  '@cf/black-forest-labs/flux-1-schnell': 250,
  '@cf/myshell-ai/melotts': 150,
};

export function getTodayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function applyDailyReset(keys: CfKeyEntry[]): { keys: CfKeyEntry[]; changed: boolean } {
  const todayUtc = getTodayUtcDate();
  let changed = false;

  const updated = keys.map((k) => {
    if (k.lastResetUtc !== todayUtc) {
      changed = true;
      return {
        ...k,
        estimatedNeuronsUsed: 0,
        status: k.status === 'exhausted' ? ('active' as const) : k.status,
        lastResetUtc: todayUtc,
      };
    }
    return k;
  });

  return { keys: updated, changed };
}

export function loadCfKeys(): CfKeyEntry[] {
  try {
    const raw = localStorage.getItem(CF_KEYS_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CfKeyEntry[];
    if (!Array.isArray(parsed)) return [];
    const { keys, changed } = applyDailyReset(parsed);
    if (changed) {
      saveCfKeys(keys);
    }
    return keys;
  } catch {
    return [];
  }
}

export function saveCfKeys(keys: CfKeyEntry[]): void {
  localStorage.setItem(CF_KEYS_STORAGE, JSON.stringify(keys));
}

export function addCfKey(label: string, accountId: string, apiToken: string): CfKeyEntry[] {
  const keys = loadCfKeys();
  const entry: CfKeyEntry = {
    id: crypto.randomUUID(),
    label: label.trim() || `Key #${keys.length + 1}`,
    accountId: accountId.trim(),
    apiToken: apiToken.trim(),
    estimatedNeuronsUsed: 0,
    status: 'active',
    lastResetUtc: getTodayUtcDate(),
  };
  const next = [...keys, entry];
  saveCfKeys(next);
  return next;
}

export function deleteCfKey(id: string): CfKeyEntry[] {
  const next = loadCfKeys().filter((k) => k.id !== id);
  saveCfKeys(next);
  return next;
}

export function resetKeyStatus(id: string): CfKeyEntry[] {
  const next = loadCfKeys().map((k) =>
    k.id === id
      ? { ...k, status: 'active' as const, estimatedNeuronsUsed: 0, lastResetUtc: getTodayUtcDate() }
      : k
  );
  saveCfKeys(next);
  return next;
}

export function loadGeminiKey(): string {
  return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
}

export function saveGeminiKey(key: string): void {
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
  } else {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}

export function exportKeysJson(): string {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    cloudflareKeys: loadCfKeys(),
    geminiApiKey: loadGeminiKey(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importKeysJson(jsonText: string): { cfKeys: CfKeyEntry[]; geminiKey: string } {
  const parsed = JSON.parse(jsonText) as {
    cloudflareKeys?: Partial<CfKeyEntry>[];
    geminiApiKey?: string;
  };

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON backup file.');
  }

  const todayUtc = getTodayUtcDate();
  const existing = loadCfKeys();
  const imported: CfKeyEntry[] = [];

  if (Array.isArray(parsed.cloudflareKeys)) {
    for (const item of parsed.cloudflareKeys) {
      if (!item.accountId || !item.apiToken) continue;
      const duplicate = existing.some(
        (e) => e.accountId === item.accountId && e.apiToken === item.apiToken
      );
      if (!duplicate) {
        imported.push({
          id: item.id || crypto.randomUUID(),
          label: item.label || 'Imported Key',
          accountId: String(item.accountId).trim(),
          apiToken: String(item.apiToken).trim(),
          estimatedNeuronsUsed: Number(item.estimatedNeuronsUsed) || 0,
          status:
            item.status === 'exhausted' || item.status === 'invalid' ? item.status : 'active',
          lastResetUtc: item.lastResetUtc || todayUtc,
        });
      }
    }
  }

  const merged = applyDailyReset([...existing, ...imported]).keys;
  saveCfKeys(merged);

  if (typeof parsed.geminiApiKey === 'string' && parsed.geminiApiKey.trim()) {
    saveGeminiKey(parsed.geminiApiKey.trim());
  }

  return { cfKeys: merged, geminiKey: loadGeminiKey() };
}

function isQuotaOrRateLimitError(status: number, errorText: string): boolean {
  if (status === 429) return true;
  const lower = errorText.toLowerCase();
  return (
    lower.includes('quota') ||
    lower.includes('neuron') ||
    lower.includes('rate limit') ||
    lower.includes('daily limit') ||
    lower.includes('exhausted') ||
    lower.includes('limit exceeded') ||
    lower.includes('too many requests')
  );
}

function isAuthError(status: number, errorText: string): boolean {
  if (status === 401 || status === 403) return true;
  const lower = errorText.toLowerCase();
  return (
    lower.includes('authentication error') ||
    lower.includes('invalid access token') ||
    lower.includes('unauthorized')
  );
}

export interface CfRunResult {
  responseType: 'json' | 'binary';
  json?: unknown;
  blob?: Blob;
  contentType: string;
  keyLabel: string;
}

export async function runCfWithRotation(
  model: string,
  payload: unknown,
  onKeysUpdated?: (keys: CfKeyEntry[]) => void
): Promise<CfRunResult> {
  const allKeys = loadCfKeys();
  const activeKeys = allKeys
    .filter((k) => k.status === 'active')
    .sort((a, b) => a.estimatedNeuronsUsed - b.estimatedNeuronsUsed);

  if (activeKeys.length === 0) {
    throw new Error(
      'No active Cloudflare Workers AI keys available. Please add or reset a key in "API Keys & Settings".'
    );
  }

  let lastError = 'Unknown Cloudflare Workers AI error';

  for (const candidate of activeKeys) {
    let res: Response;
    try {
      res = await fetch('/api/cf-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          payload,
          accountId: candidate.accountId,
          apiToken: candidate.apiToken,
        }),
      });
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error calling /api/cf-run';
      continue;
    }

    const contentType = res.headers.get('Content-Type') || 'application/octet-stream';
    const isJson = contentType.includes('application/json') || contentType.includes('text/');

    if (!res.ok) {
      const errText = await res.text().catch(() => `HTTP ${res.status}`);
      lastError = `[${candidate.label}] HTTP ${res.status}: ${errText}`;

      const current = loadCfKeys();
      if (isQuotaOrRateLimitError(res.status, errText)) {
        const next = current.map((k) =>
          k.id === candidate.id ? { ...k, status: 'exhausted' as const } : k
        );
        saveCfKeys(next);
        onKeysUpdated?.(next);
        continue;
      }

      if (isAuthError(res.status, errText)) {
        const next = current.map((k) =>
          k.id === candidate.id ? { ...k, status: 'invalid' as const } : k
        );
        saveCfKeys(next);
        onKeysUpdated?.(next);
        continue;
      }

      throw new Error(lastError);
    }

    if (isJson) {
      const text = await res.text();
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        throw new Error(`Invalid JSON returned by ${model}: ${text.slice(0, 200)}`);
      }

      if (parsed.success === false) {
        const errMsg = JSON.stringify(parsed.errors || parsed);
        lastError = `[${candidate.label}] ${errMsg}`;
        const current = loadCfKeys();

        if (isQuotaOrRateLimitError(429, errMsg)) {
          const next = current.map((k) =>
            k.id === candidate.id ? { ...k, status: 'exhausted' as const } : k
          );
          saveCfKeys(next);
          onKeysUpdated?.(next);
          continue;
        }
        if (isAuthError(401, errMsg)) {
          const next = current.map((k) =>
            k.id === candidate.id ? { ...k, status: 'invalid' as const } : k
          );
          saveCfKeys(next);
          onKeysUpdated?.(next);
          continue;
        }
        throw new Error(lastError);
      }

      // Success: record estimated neurons
      const cost = MODEL_NEURON_ESTIMATES[model] ?? 200;
      const next = loadCfKeys().map((k) =>
        k.id === candidate.id
          ? { ...k, estimatedNeuronsUsed: k.estimatedNeuronsUsed + cost }
          : k
      );
      saveCfKeys(next);
      onKeysUpdated?.(next);

      return {
        responseType: 'json',
        json: parsed,
        contentType,
        keyLabel: candidate.label,
      };
    }

    // Binary success (FLUX PNG/JPEG or MeloTTS MP3/WAV)
    const blob = await res.blob();
    const cost = MODEL_NEURON_ESTIMATES[model] ?? 200;
    const next = loadCfKeys().map((k) =>
      k.id === candidate.id
        ? { ...k, estimatedNeuronsUsed: k.estimatedNeuronsUsed + cost }
        : k
    );
    saveCfKeys(next);
    onKeysUpdated?.(next);

    return {
      responseType: 'binary',
      blob,
      contentType,
      keyLabel: candidate.label,
    };
  }

  throw new Error(`All active Cloudflare keys failed or exhausted. Last error: ${lastError}`);
}

function extractCfErrorMessage(rawText: string, status: number): string {
  try {
    const parsed = JSON.parse(rawText) as {
      errors?: Array<{ code?: number; message?: string }>;
      messages?: Array<{ message?: string }>;
      error?: string;
      message?: string;
    };
    if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
      const formatted = parsed.errors
        .map((e) => (e.code ? `[${e.code}] ${e.message || ''}` : e.message || JSON.stringify(e)))
        .filter(Boolean)
        .join('; ');
      if (formatted) return `HTTP ${status}: ${formatted}`;
    }
    if (parsed.error) return `HTTP ${status}: ${parsed.error}`;
    if (parsed.message) return `HTTP ${status}: ${parsed.message}`;
  } catch {
    // Non-JSON response
  }
  return `HTTP ${status}: ${rawText.slice(0, 300) || 'Unknown error'}`;
}

export async function testCfKey(
  accountId: string,
  apiToken: string
): Promise<{ ok: boolean; message: string }> {
  const cleanAccountId = accountId.trim();
  const cleanApiToken = apiToken.trim();

  if (!cleanAccountId || !cleanApiToken) {
    return { ok: false, message: 'Account ID and API Token are required.' };
  }

  try {
    const res = await fetch('/api/cf-run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: '@cf/meta/llama-4-scout-17b-16e-instruct',
        payload: {
          messages: [{ role: 'user', content: 'hi' }],
          max_tokens: 5,
        },
        accountId: cleanAccountId,
        apiToken: cleanApiToken,
      }),
    });

    const text = await res.text().catch(() => '');

    if (res.ok) {
      try {
        const parsed = JSON.parse(text) as { success?: boolean };
        if (parsed.success === false) {
          return { ok: false, message: extractCfErrorMessage(text, res.status) };
        }
      } catch {
        // Non-JSON 200 OK
      }
      return { ok: true, message: 'Key verified & active!' };
    }

    return { ok: false, message: extractCfErrorMessage(text, res.status) };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Could not reach /api/cf-run',
    };
  }
}
