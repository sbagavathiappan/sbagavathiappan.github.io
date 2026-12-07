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

function validateChatMessages(messages) {
    if (!Array.isArray(messages) || messages.length === 0) {
        return { error: 'messages array is required', status: 400 };
    }
    if (messages.length > MAX_MESSAGES) {
        return { error: 'Too many messages', status: 400 };
    }
    for (const msg of messages) {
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
    return { messages };
}

function validateJobDescription(jobDescription) {
    if (typeof jobDescription !== 'string' || !jobDescription.trim()) {
        return { error: 'jobDescription is required', status: 400 };
    }
    if (jobDescription.length > MAX_JOB_DESCRIPTION) {
        return { error: 'Job description too long', status: 400 };
    }
    return { jobDescription: jobDescription.trim() };
}

/** @param {'chat' | 'evaluate'} mode */
export function validatePayload(mode, body) {
    if (mode === 'chat') {
        return validateChatMessages(body.messages);
    }
    if (mode === 'evaluate') {
        return validateJobDescription(body.jobDescription);
    }
    return { error: 'mode must be "chat" or "evaluate"', status: 400 };
}