const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const SITE_URL = 'https://www.sivachandar.com';

// Free Models Router. OpenRouter picks an available free model per request
// and returns that slug in the response `model` field. Do not add a paid fallback.
const FREE_MODEL = 'openrouter/free';

const UPSTREAM_STATUS = {
    401: { client: 'AI provider rejected credentials', http: 502 },
    402: { client: 'AI provider credits required', http: 503 },
    404: { client: 'AI model unavailable', http: 502 },
    429: { client: 'Rate limited; try again shortly', http: 429 },
};

const DEFAULT_UPSTREAM = { client: 'AI provider unavailable', http: 502 };

export class UpstreamError extends Error {
    /**
     * @param {number} upstreamStatus HTTP status from OpenRouter
     * @param {string} clientMessage Safe message for API clients
     * @param {string} [logDetail] Full detail for server logs only
     */
    constructor(upstreamStatus, clientMessage, logDetail) {
        super(clientMessage);
        this.name = 'UpstreamError';
        this.upstreamStatus = upstreamStatus;
        this.clientMessage = clientMessage;
        this.logDetail = logDetail ?? clientMessage;
    }
}

/** @returns {{ responseStatus: number, error: string }} */
export function upstreamErrorResponse(err) {
    if (err instanceof UpstreamError) {
        const mapped = UPSTREAM_STATUS[err.upstreamStatus] ?? DEFAULT_UPSTREAM;
        return {
            responseStatus: mapped.http,
            error: err.clientMessage,
        };
    }
    return {
        responseStatus: 502,
        error: 'AI provider unreachable',
    };
}

export async function chatCompletion(apiKey, messages) {
    let response;
    try {
        response = await fetch(OPENROUTER_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': SITE_URL,
                'X-Title': 'Sivachandar Resume',
            },
            body: JSON.stringify({
                model: FREE_MODEL,
                messages,
            }),
        });
    } catch (fetchErr) {
        const detail = fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
        throw new UpstreamError(0, 'AI provider unreachable', `OpenRouter fetch failed: ${detail}`);
    }

    if (!response.ok) {
        const errorText = await response.text();
        const status = response.status;
        const mapped = UPSTREAM_STATUS[status] ?? DEFAULT_UPSTREAM;
        let logDetail = `OpenRouter error ${status}: ${errorText.slice(0, 500)}`;
        try {
            const parsed = JSON.parse(errorText);
            const msg =
                parsed?.error?.message ??
                parsed?.message ??
                (typeof parsed?.error === 'string' ? parsed.error : null);
            if (msg) {
                logDetail = `OpenRouter error ${status}: ${msg}`;
            }
        } catch {
            // keep logDetail from raw body
        }
        console.error(logDetail);
        throw new UpstreamError(status, mapped.client, logDetail);
    }

    let data;
    try {
        data = await response.json();
    } catch (parseErr) {
        const detail = parseErr instanceof Error ? parseErr.message : String(parseErr);
        throw new UpstreamError(0, 'AI provider unavailable', `OpenRouter invalid JSON: ${detail}`);
    }

    const model = typeof data.model === 'string' ? data.model : '';
    if (model) {
        console.log('OpenRouter served model:', model);
    }
    return {
        content: data.choices?.[0]?.message?.content ?? '',
        model,
    };
}