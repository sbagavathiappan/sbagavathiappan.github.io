// AI Chat Module — calls same-origin /api/chat (Cloudflare Pages Function)
(function() {
    'use strict';

    const API_CHAT = '/api/chat';

    const AVATAR_BASE = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs shadow-md';
    const BUBBLE_BASE = 'p-4 rounded-xl shadow-sm text-sm font-light max-w-[85%]';

    /** @type {{ role: 'user' | 'assistant', content: string }[]} */
    let conversationHistory = [];

    function setTextWithLineBreaks(element, text) {
        element.textContent = '';
        const parts = text.split('\n');
        parts.forEach((part, index) => {
            if (index > 0) {
                element.appendChild(document.createElement('br'));
            }
            element.appendChild(document.createTextNode(part));
        });
    }

    function setEvaluationParagraphs(container, text) {
        container.textContent = '';
        const blocks = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
        if (blocks.length === 0) {
            const p = document.createElement('p');
            p.textContent = text.trim() || 'Analysis complete, but no text was generated.';
            container.appendChild(p);
            return;
        }
        blocks.forEach((block) => {
            const p = document.createElement('p');
            setTextWithLineBreaks(p, block);
            container.appendChild(p);
        });
    }

    function getChatMessagesEl() {
        return document.getElementById('chat-messages');
    }

    function scrollChatToBottom(chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function createTypingIndicatorMarkup() {
        return '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    }

    function setChatModelStatus(model) {
        const status = document.getElementById('chat-model-status');
        if (!status || !model) return;
        status.textContent = 'Using ' + model;
    }

    /**
     * @param {{ variant: 'user' | 'assistant' | 'error' | 'typing', text?: string, model?: string }} options
     * @returns {string | null} row element id when variant is typing
     */
    function appendChatRow(options) {
        const chatMessages = getChatMessagesEl();
        if (!chatMessages) return null;

        const { variant, text = '', model } = options;
        const isUser = variant === 'user';

        const msgDiv = document.createElement('div');
        if (variant === 'typing') {
            msgDiv.id = 'typing-' + Date.now();
        }
        msgDiv.className = `flex gap-4 ${isUser ? 'flex-row-reverse' : ''}`;

        const avatar = document.createElement('div');
        avatar.className = `${AVATAR_BASE} ${
            isUser ? 'bg-brand-accent text-white font-medium' : 'bg-brand-ink text-brand-accent'
        }`;
        avatar.innerHTML = isUser ? 'You' : '<i class="fas fa-robot"></i>';

        const bubble = document.createElement('div');
        if (variant === 'typing') {
            bubble.className = `${BUBBLE_BASE} bg-white border border-black/5 text-brand-ink rounded-tl-sm flex items-center`;
            bubble.innerHTML = createTypingIndicatorMarkup();
        } else if (variant === 'error') {
            bubble.className = `${BUBBLE_BASE} rounded-tl-sm border border-black/5 text-brand-ink`;
            const span = document.createElement('span');
            span.className = 'text-red-500';
            span.textContent = text;
            bubble.appendChild(span);
        } else {
            bubble.className = `${BUBBLE_BASE} leading-relaxed ${
                isUser
                    ? 'bg-brand-ink text-white rounded-tr-sm'
                    : 'bg-white border border-black/5 text-brand-ink rounded-tl-sm'
            }`;
            setTextWithLineBreaks(bubble, text);
            if (!isUser && model) {
                setChatModelStatus(model);
            }
        }

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        chatMessages.appendChild(msgDiv);
        scrollChatToBottom(chatMessages);

        return variant === 'typing' ? msgDiv.id : null;
    }

    function openChatModal() {
        const modal = document.getElementById('ai-modal');
        const modalContent = document.getElementById('ai-modal-content');
        if (!modal || !modalContent) return;

        modal.classList.remove('hidden');
        modal.classList.add('flex');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        void modal.offsetWidth;
        modal.classList.remove('opacity-0');
        modalContent.classList.remove('scale-95', 'translate-y-4');

        const chatInput = document.getElementById('chat-input');
        if (chatInput) chatInput.focus();
    }

    function closeChatModal() {
        const modal = document.getElementById('ai-modal');
        const modalContent = document.getElementById('ai-modal-content');
        if (!modal || !modalContent) return;

        modal.classList.add('opacity-0');
        modalContent.classList.add('scale-95', 'translate-y-4');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
        }, 400);
    }

    async function postChat(body) {
        const response = await fetch(API_CHAT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || `Request failed (${response.status})`);
        }
        return {
            content: data.content,
            model: typeof data.model === 'string' ? data.model : '',
        };
    }

    async function sendMessage(message) {
        conversationHistory.push({ role: 'user', content: message });

        const result = await postChat({
            mode: 'chat',
            messages: conversationHistory,
        });

        if (result.content) {
            conversationHistory.push({ role: 'assistant', content: result.content });
        }

        return result;
    }

    async function handleChatSubmit(e) {
        e.preventDefault();
        const chatInput = document.getElementById('chat-input');
        if (!chatInput) return;

        const message = chatInput.value.trim();
        if (!message) return;

        appendChatRow({ variant: 'user', text: message });
        chatInput.value = '';
        const typingId = appendChatRow({ variant: 'typing' });

        try {
            const { content, model } = await sendMessage(message);
            if (typingId) document.getElementById(typingId)?.remove();

            if (content) {
                appendChatRow({ variant: 'assistant', text: content, model });
            } else {
                appendChatRow({ variant: 'error', text: 'No response received.' });
            }
        } catch (error) {
            if (typingId) document.getElementById(typingId)?.remove();
            appendChatRow({
                variant: 'error',
                text: 'Error: ' + (error.message || 'Unknown error'),
            });
            conversationHistory.pop();
            console.error(error);
        }
    }

    async function evaluateFit() {
        const jdInput = document.getElementById('jd-input')?.value.trim();
        const btn = document.getElementById('evaluate-btn');
        const resultBox = document.getElementById('evaluation-result');
        const resultContent = document.getElementById('evaluation-content');

        if (!jdInput || !btn || !resultBox || !resultContent) return;

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Analyzing…</span>';
        btn.classList.add('opacity-75', 'cursor-not-allowed');

        resultBox.classList.remove('hidden');
        resultContent.textContent = '';
        const loader = document.createElement('div');
        loader.className = 'my-2';
        loader.innerHTML = createTypingIndicatorMarkup();
        resultContent.appendChild(loader);

        try {
            const { content } = await postChat({
                mode: 'evaluate',
                jobDescription: jdInput,
            });
            resultContent.textContent = '';
            setEvaluationParagraphs(resultContent, content || '');
        } catch {
            resultContent.textContent = '';
            const p = document.createElement('p');
            p.className = 'text-red-500';
            p.textContent = 'Error generating analysis. Please try again.';
            resultContent.appendChild(p);
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-magic text-brand-accent group-hover:rotate-12 transition-transform" aria-hidden="true"></i><span>Generate Brief</span>';
            btn.classList.remove('opacity-75', 'cursor-not-allowed');
        }
    }

    function initChatActions() {
        document.addEventListener('click', (event) => {
            const modal = document.getElementById('ai-modal');
            if (modal && event.target === modal) {
                closeChatModal();
                return;
            }

            const trigger = event.target.closest('[data-action]');
            if (!trigger) return;

            const action = trigger.getAttribute('data-action');
            if (action === 'open-chat') {
                openChatModal();
            } else if (action === 'close-chat') {
                closeChatModal();
            } else if (action === 'evaluate-fit') {
                evaluateFit();
            }
        });

        const chatForm = document.getElementById('chat-form');
        if (chatForm) {
            chatForm.addEventListener('submit', handleChatSubmit);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChatActions);
    } else {
        initChatActions();
    }
})();