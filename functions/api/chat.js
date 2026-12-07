import { SIVA_SYSTEM_PROMPT, buildEvaluateUserPrompt } from '../_lib/prompt.js';
import { chatCompletion, upstreamErrorResponse } from '../_lib/openrouter.js';
import { parseJsonBody, validatePayload } from '../_lib/validate.js';

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

function buildMessages(mode, validated) {
    const system = { role: 'system', content: SIVA_SYSTEM_PROMPT };
    if (mode === 'chat') {
        return [system, ...validated.messages];
    }
    return [
        system,
        { role: 'user', content: buildEvaluateUserPrompt(validated.jobDescription) },
    ];
}

export async function onRequestPost(context) {
    const apiKey = context.env.OPENROUTER_API_KEY;
    if (!apiKey) {
        return jsonResponse({ error: 'API not configured' }, 500);
    }

    const rawBody = await context.request.text();
    const parsed = parseJsonBody(rawBody);
    if (parsed.error) {
        return jsonResponse({ error: parsed.error }, parsed.status);
    }

    const { body } = parsed;
    const mode = body.mode;
    if (mode !== 'chat' && mode !== 'evaluate') {
        return jsonResponse({ error: 'mode must be "chat" or "evaluate"' }, 400);
    }

    const validated = validatePayload(mode, body);
    if (validated.error) {
        return jsonResponse({ error: validated.error }, validated.status);
    }

    const messages = buildMessages(mode, validated);

    try {
        const { content, model } = await chatCompletion(apiKey, messages);
        if (!content) {
            return jsonResponse({ error: 'No content in model response' }, 502);
        }
        return jsonResponse({ content, model });
    } catch (err) {
        const { responseStatus, error } = upstreamErrorResponse(err);
        const logDetail = err && typeof err === 'object' && 'logDetail' in err ? err.logDetail : err;
        console.error('Chat API error:', logDetail);
        return jsonResponse({ error }, responseStatus);
    }
}