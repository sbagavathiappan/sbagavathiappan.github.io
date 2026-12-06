const MAX_BODY_BYTES = 16384;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_MESSAGES = 24;
const MAX_JOB_DESCRIPTION = 12000;
const ALLOWED_ROLES = new Set(['user', 'assistant']);

export function parseJsonBody(rawBody) {
    if (!rawBody || rawBody.length > MAX_BODY_BYTES) {
        return { error: 'Request body too large', status: 413 };
    }
    let body;
    try {
        body = JSON.parse(rawBody);
    } catch {
        return { error: 'Invalid JSON body', status: 400 };
    }
    return { body };
}

export function validateChatPayload(body) {
    if (body.mode !== 'chat') {
        return { error: 'Invalid mode', status: 400 };
    }
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return { error: 'messages array is required', status: 400 };
    }
    if (body.messages.length > MAX_MESSAGES) {
        return { error: 'Too many messages', status: 400 };
    }
    for (const msg of body.messages) {
        if (!msg || typeof msg !== 'object') {
            return { error: 'Invalid message entry', status: 400 };
        }
        if (!ALLOWED_ROLES.has(msg.role)) {
            return { error: 'Invalid message role', status: 400 };
        }
        if (typeof msg.content !== 'string' || !msg.content.trim()) {
            return { error: 'Message content required', status: 400 };
        }
        if (msg.content.length > MAX_MESSAGE_LENGTH) {
            return { error: 'Message too long', status: 400 };
        }
    }
    return { messages: body.messages };
}

export function validateEvaluatePayload(body) {
    if (body.mode !== 'evaluate') {
        return { error: 'Invalid mode', status: 400 };
    }
    if (typeof body.jobDescription !== 'string' || !body.jobDescription.trim()) {
        return { error: 'jobDescription is required', status: 400 };
    }
    if (body.jobDescription.length > MAX_JOB_DESCRIPTION) {
        return { error: 'Job description too long', status: 400 };
    }
    return { jobDescription: body.jobDescription.trim() };
}