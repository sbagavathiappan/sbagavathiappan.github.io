// AI Chat Module — calls same-origin /api/chat (Cloudflare Pages Function)
(function() {
    'use strict';

    const API_CHAT = '/api/chat';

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
            p.className = '';
            setTextWithLineBreaks(p, block);
            container.appendChild(p);
        });
    }

    window.openChatModal = function() {
        const modal = document.getElementById('ai-modal');
        const modalContent = document.getElementById('ai-modal-content');
        if (!modal || !modalContent) return;

        modal.classList.remove('hidden');
        document.body.classList.add('modal-open');
        void modal.offsetWidth;
        modal.classList.remove('opacity-0');
        modalContent.classList.remove('scale-95', 'translate-y-4');

        const chatInput = document.getElementById('chat-input');
        if (chatInput) chatInput.focus();
    };

    window.closeChatModal = function() {
        const modal = document.getElementById('ai-modal');
        const modalContent = document.getElementById('ai-modal-content');
        if (!modal || !modalContent) return;

        modal.classList.add('opacity-0');
        modalContent.classList.add('scale-95', 'translate-y-4');
        setTimeout(() => {
            modal.classList.add('hidden');
            document.body.classList.remove('modal-open');
        }, 400);
    };

    function setChatModelStatus(model) {
        const status = document.getElementById('chat-model-status');
        if (!status || !model) return;
        status.textContent = 'Using ' + model;
    }

    function appendMessage(role, text, model) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const isUser = role === 'user';
        const msgDiv = document.createElement('div');
        msgDiv.className = `flex gap-4 ${isUser ? 'flex-row-reverse' : ''}`;

        const avatar = document.createElement('div');
        avatar.className = `w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs shadow-md ${isUser ? 'bg-brand-accent text-white font-medium' : 'bg-brand-ink text-brand-accent'}`;
        avatar.innerHTML = isUser ? 'You' : '<i class="fas fa-robot"></i>';

        const bubble = document.createElement('div');
        bubble.className = `p-4 rounded-xl shadow-sm text-sm font-light leading-relaxed max-w-[85%] ${isUser ? 'bg-brand-ink text-white rounded-tr-sm' : 'bg-white border border-black/5 text-brand-ink rounded-tl-sm'}`;
        setTextWithLineBreaks(bubble, text);

        if (!isUser && model) {
            const note = document.createElement('p');
            note.className = 'mt-3 text-[10px] uppercase tracking-widest text-brand-muted';
            note.textContent = 'Model in use: ' + model;
            bubble.appendChild(note);
            setChatModelStatus(model);
        }

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function appendErrorMessage(message) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return;

        const msgDiv = document.createElement('div');
        msgDiv.className = 'flex gap-4';

        const avatar = document.createElement('div');
        avatar.className = 'w-8 h-8 rounded-full bg-brand-ink text-brand-accent flex items-center justify-center flex-shrink-0 text-xs shadow-md';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';

        const bubble = document.createElement('div');
        bubble.className = 'p-4 rounded-xl rounded-tl-sm shadow-sm border border-black/5 text-brand-ink max-w-[85%] text-sm font-light';
        const span = document.createElement('span');
        span.className = 'text-red-500';
        span.textContent = message;

        bubble.appendChild(span);
        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function appendTypingIndicator() {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return null;

        const id = 'typing-' + Date.now();
        const msgDiv = document.createElement('div');
        msgDiv.id = id;
        msgDiv.className = 'flex gap-4';
        msgDiv.innerHTML = `
            <div class="w-8 h-8 rounded-full bg-brand-ink text-brand-accent flex items-center justify-center flex-shrink-0 text-xs shadow-md">
                <i class="fas fa-robot"></i>
            </div>
            <div class="bg-white p-4 rounded-xl rounded-tl-sm shadow-sm border border-black/5 text-brand-ink max-w-[85%] flex items-center">
                <div class="typing-indicator"><span></span><span></span><span></span></div>
            </div>
        `;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return id;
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

    window.handleChatSubmit = async function(e) {
        e.preventDefault();
        const chatInput = document.getElementById('chat-input');
        if (!chatInput) return;

        const message = chatInput.value.trim();
        if (!message) return;

        appendMessage('user', message);
        chatInput.value = '';
        const typingId = appendTypingIndicator();

        try {
            const { content, model } = await sendMessage(message);
            if (typingId) document.getElementById(typingId)?.remove();

            if (content) {
                appendMessage('assistant', content, model);
            } else {
                appendErrorMessage('No response received.');
            }
        } catch (error) {
            if (typingId) document.getElementById(typingId)?.remove();
            appendErrorMessage('Error: ' + (error.message || 'Unknown error'));
            conversationHistory.pop();
            console.error(error);
        }
    };

    window.evaluateFit = async function() {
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
        loader.className = 'typing-indicator my-2';
        loader.innerHTML = '<span></span><span></span><span></span>';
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
    };

    document.addEventListener('DOMContentLoaded', () => {
        const chatForm = document.getElementById('chat-form');
        if (chatForm) {
            chatForm.addEventListener('submit', window.handleChatSubmit);
        }
    });
})();