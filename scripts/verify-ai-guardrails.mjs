#!/usr/bin/env node
/**
 * Fast, deterministic checks for AI/coding guardrails (no network).
 * Exit code 1 on violation — intended for agents and CI.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

/** @type {string[]} */
const violations = [];

function read(file) {
    return fs.readFileSync(path.join(root, file), 'utf8');
}

function walk(dir, acc = []) {
    const full = path.join(root, dir);
    if (!fs.existsSync(full)) return acc;
    for (const name of fs.readdirSync(full)) {
        const p = path.join(full, name);
        const st = fs.statSync(p);
        if (st.isDirectory()) walk(path.relative(root, p).replace(/\\/g, '/'), acc);
        else if (/\.(js|html|mjs|cjs)$/i.test(name)) acc.push(path.relative(root, p).replace(/\\/g, '/'));
    }
    return acc;
}

const clientFiles = ['index.html', ...walk('js')];

const secretPatterns = [
    { re: /OPENROUTER_API_KEY\s*=/i, msg: 'OPENROUTER_API_KEY assignment in client file' },
    { re: /\bsk-or-[a-zA-Z0-9]{8,}/i, msg: 'Possible OpenRouter key literal' },
    { re: /Bearer\s+sk-/i, msg: 'Bearer token with sk- prefix in client file' },
];

for (const file of clientFiles) {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) continue;
    const text = read(file);
    for (const { re, msg } of secretPatterns) {
        if (re.test(text)) violations.push(`${file}: ${msg}`);
    }
    if (/from\s+['"].*functions\//.test(text) || /from\s+['"].*_lib\/prompt/.test(text)) {
        violations.push(`${file}: imports server/functions module from client`);
    }
}

const prompt = read('functions/_lib/prompt.js');
if (!prompt.includes('SIVA_SYSTEM_PROMPT')) {
    violations.push('functions/_lib/prompt.js: missing SIVA_SYSTEM_PROMPT');
}

if (read('js/chat.js').includes('openrouter.ai') || read('index.html').includes('openrouter.ai')) {
    violations.push('Client references openrouter.ai directly — use /api/chat only');
}

if (violations.length > 0) {
    console.error('Guardrail violations:\n');
    violations.forEach((v) => console.error(`  - ${v}`));
    process.exit(1);
}

console.log('verify-ai-guardrails: OK');