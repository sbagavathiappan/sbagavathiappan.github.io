const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const SITE_URL = 'https://www.sivachandar.com';

// Free Models Router. OpenRouter picks an available free model per request
// and returns that slug in the response `model` field. Do not add a paid fallback.
const FREE_MODEL = 'openrouter/free';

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

function clientMessageForUpstreamStatus(status) {
    switch (status) {
        case 401:
            return 'AI provider rejected credentials';
        case 402:
            return 'AI provider credits required';
        case 404:
            return 'AI model unavailable';
        case 429:
            return 'Rate limited; try again shortly';
        default:
            return 'AI provider unavailable';
    }
}

function httpStatusForUpstream(upstreamStatus) {
    switch (upstreamStatus) {
        case 429:
            return 429;
        case 402:
            return 503;
        default:
            return 502;
    }
}

/** @returns {{ responseStatus: number, error: string }} */
export function upstreamErrorResponse(err) {
    if (err instanceof UpstreamError) {
        return {
            responseStatus: httpStatusForUpstream(err.upstreamStatus),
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
        const clientMessage = clientMessageForUpstreamStatus(status);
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
        throw new UpstreamError(status, clientMessage, logDetail);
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