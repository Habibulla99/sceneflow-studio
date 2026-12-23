/// <reference types="@cloudflare/workers-types" />

interface CfRunRequestBody {
  model: string;
  payload: unknown;
  accountId: string;
  apiToken: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

export const onRequestOptions: PagesFunction = async () => {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
};

export const onRequestPost: PagesFunction = async (context) => {
  let body: CfRunRequestBody;
  try {
    body = (await context.request.json()) as CfRunRequestBody;
  } catch {
    return jsonResponse({ success: false, errors: [{ message: 'Invalid JSON request body' }] }, 400);
  }

  const { model, payload, accountId, apiToken } = body ?? {};

  if (!model || typeof model !== 'string' || !accountId || typeof accountId !== 'string' || !apiToken || typeof apiToken !== 'string') {
    return jsonResponse(
      { success: false, errors: [{ message: 'Missing required fields: model, accountId, apiToken' }] },
      400
    );
  }

  const cleanModel = model.trim().replace(/^\/+/, '');
  const cleanAccountId = accountId.trim();
  const cleanApiToken = apiToken.trim();

  // Basic sanity check on model identifier and accountId to prevent SSRF / path traversal
  if (
    !/^@(cf|hf)\/[a-z0-9-]+\/[a-z0-9._/-]+$/i.test(cleanModel) ||
    cleanModel.includes('..') ||
    cleanModel.endsWith('/')
  ) {
    return jsonResponse({ success: false, errors: [{ message: 'Invalid model identifier' }] }, 400);
  }
  if (!/^[a-f0-9]{16,64}$/i.test(cleanAccountId)) {
    return jsonResponse({ success: false, errors: [{ message: 'Invalid Cloudflare Account ID format' }] }, 400);
  }

  const targetUrl = `https://api.cloudflare.com/client/v4/accounts/${cleanAccountId}/ai/run/${cleanModel}`;
  console.log('[cf-run] Fetching:', targetUrl);

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cleanApiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload ?? {}),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream fetch failed';
    return jsonResponse(
      { success: false, errors: [{ message: `${message} [URL: /ai/run/${cleanModel}]` }] },
      502
    );
  }

  const contentType = upstreamRes.headers.get('Content-Type') || 'application/octet-stream';

  // Forward JSON responses (including 429 / quota / auth errors) directly with status code preserved
  if (contentType.includes('application/json') || contentType.includes('text/')) {
    const text = await upstreamRes.text();
    if (!upstreamRes.ok) {
      try {
        const parsed = JSON.parse(text) as {
          success?: boolean;
          errors?: Array<{ code?: number; message?: string }>;
          message?: string;
        };
        if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
          parsed.errors = parsed.errors.map((e) => ({
            ...e,
            message: `${e.message || 'Cloudflare API error'} [URL: /ai/run/${cleanModel}]`,
          }));
        } else {
          parsed.errors = [
            {
              message: `${parsed.message || text || `HTTP ${upstreamRes.status}`} [URL: /ai/run/${cleanModel}]`,
            },
          ];
        }
        return jsonResponse(parsed, upstreamRes.status);
      } catch {
        return jsonResponse(
          {
            success: false,
            errors: [{ message: `${text || `HTTP ${upstreamRes.status}`} [URL: /ai/run/${cleanModel}]` }],
          },
          upstreamRes.status
        );
      }
    }

    return new Response(text, {
      status: upstreamRes.status,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': contentType,
      },
    });
  }

  // Forward binary responses (e.g., FLUX PNG/JPEG bytes, MeloTTS MP3/WAV bytes)
  if (!upstreamRes.ok) {
    return jsonResponse(
      {
        success: false,
        errors: [{ message: `HTTP ${upstreamRes.status} binary error [URL: /ai/run/${cleanModel}]` }],
      },
      upstreamRes.status
    );
  }

  const buffer = await upstreamRes.arrayBuffer();
  return new Response(buffer, {
    status: upstreamRes.status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': contentType,
    },
  });
};
