import { SIVA_SYSTEM_PROMPT, buildEvaluateUserPrompt } from '../_lib/prompt.js';
import { chatCompletion } from '../_lib/openrouter.js';
import {
    parseJsonBody,
    validateChatPayload,
    validateEvaluatePayload,
} from '../_lib/validate.js';

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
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
    let messages;

    if (body.mode === 'chat') {
        const validated = validateChatPayload(body);
        if (validated.error) {
            return jsonResponse({ error: validated.error }, validated.status);
        }
        messages = [
            { role: 'system', content: SIVA_SYSTEM_PROMPT },
            ...validated.messages,
        ];
    } else if (body.mode === 'evaluate') {
        const validated = validateEvaluatePayload(body);
        if (validated.error) {
            return jsonResponse({ error: validated.error }, validated.status);
        }
        messages = [
            { role: 'system', content: SIVA_SYSTEM_PROMPT },
            { role: 'user', content: buildEvaluateUserPrompt(validated.jobDescription) },
        ];
    } else {
        return jsonResponse({ error: 'mode must be "chat" or "evaluate"' }, 400);
    }

    try {
        const content = await chatCompletion(apiKey, messages);
        if (!content) {
            return jsonResponse({ error: 'No content in model response' }, 502);
        }
        return jsonResponse({ content });
    } catch (err) {
        console.error('Chat API error:', err);
        return jsonResponse({ error: 'Failed to generate response' }, 500);
    }
}