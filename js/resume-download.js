import { collectResumeData } from './resume-source.js';
import { downloadExecutiveResume } from './resume-pdf.js';

const LOADING_LABEL = 'Generating PDF…';
const LOADING_LABEL_COMPACT = 'PDF…';
const DONE_LABEL = 'Downloaded';
const DONE_LABEL_COMPACT = 'Saved';

let downloadInFlight = false;
let activeToastTimer = 0;
let activeBlobUrl = '';

function setButtonsState(state) {
    document.querySelectorAll('[data-action="download-resume"]').forEach((button) => {
        const compact = button.classList.contains('nav-resume-cta--compact');
        const isLoading = state === 'loading';
        const isDone = state === 'done';

        button.disabled = isLoading;
        button.setAttribute('aria-busy', isLoading ? 'true' : 'false');

        let iconHtml = '<i class="fas fa-download" aria-hidden="true"></i>';
        let label = compact ? 'Resume' : 'Download Resume';

        if (isLoading) {
            iconHtml = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
            label = compact ? LOADING_LABEL_COMPACT : LOADING_LABEL;
        } else if (isDone) {
            iconHtml = '<i class="fas fa-check" aria-hidden="true"></i>';
            label = compact ? DONE_LABEL_COMPACT : DONE_LABEL;
        }

        button.innerHTML = `${iconHtml}<span>${label}</span>`;
    });
}

function dismissToast() {
    const existing = document.getElementById('resume-toast');
    if (existing) existing.remove();
    if (activeToastTimer) {
        clearTimeout(activeToastTimer);
        activeToastTimer = 0;
    }
    if (activeBlobUrl) {
        const urlToRevoke = activeBlobUrl;
        activeBlobUrl = '';
        setTimeout(() => URL.revokeObjectURL(urlToRevoke), 1000);
    }
}

function showResumeToast({ variant, title, message, previewUrl }) {
    dismissToast();
    if (previewUrl) activeBlobUrl = previewUrl;

    const toast = document.createElement('div');
    toast.id = 'resume-toast';
    toast.className = `resume-toast ${variant === 'error' ? 'resume-toast--error' : ''}`;
    toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
    toast.setAttribute('aria-live', 'polite');

    const iconWrap = document.createElement('span');
    iconWrap.className = 'resume-toast-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = variant === 'error'
        ? '<i class="fas fa-circle-exclamation"></i>'
        : '<i class="fas fa-file-pdf"></i>';

    const body = document.createElement('div');
    body.className = 'resume-toast-body';

    const titleEl = document.createElement('p');
    titleEl.className = 'resume-toast-title';
    titleEl.textContent = title;

    const msgEl = document.createElement('p');
    msgEl.className = 'resume-toast-msg';
    msgEl.textContent = message;

    body.appendChild(titleEl);
    body.appendChild(msgEl);

    if (previewUrl) {
        const actions = document.createElement('div');
        actions.className = 'resume-toast-actions';
        const link = document.createElement('a');
        link.href = previewUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'resume-toast-link';
        link.textContent = 'Open preview';
        actions.appendChild(link);
        body.appendChild(actions);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'resume-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';
    closeBtn.addEventListener('click', dismissToast);

    toast.appendChild(iconWrap);
    toast.appendChild(body);
    toast.appendChild(closeBtn);
    document.body.appendChild(toast);

    activeToastTimer = window.setTimeout(dismissToast, previewUrl ? 12000 : 7000);
}

async function handleDownloadClick() {
    if (downloadInFlight) return;
    downloadInFlight = true;
    setButtonsState('loading');
    try {
        const data = collectResumeData();
        const { url, fileName } = await downloadExecutiveResume(data);
        setButtonsState('done');
        showResumeToast({
            variant: 'success',
            title: '2-Page Executive Resume Ready',
            message: `${fileName} downloaded.`,
            previewUrl: url,
        });
        window.setTimeout(() => {
            if (!downloadInFlight) setButtonsState('idle');
        }, 1800);
    } catch (err) {
        console.error('Resume PDF generation failed:', err);
        setButtonsState('idle');
        showResumeToast({
            variant: 'error',
            title: 'PDF Generation Unavailable',
            message: 'Unable to generate the resume PDF right now. Check connection and try again.',
        });
    } finally {
        downloadInFlight = false;
    }
}

function bindResumeButtons() {
    document.querySelectorAll('[data-action="download-resume"]').forEach((button) => {
        button.addEventListener('click', handleDownloadClick);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindResumeButtons);
} else {
    bindResumeButtons();
}
