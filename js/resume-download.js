import { collectResumeData } from './resume-source.js';
import { downloadExecutiveResume } from './resume-pdf.js';

const LOADING_LABEL = 'Generating PDF…';

function setButtonsLoading(loading) {
    document.querySelectorAll('[data-action="download-resume"]').forEach((button) => {
        button.disabled = loading;
        button.setAttribute('aria-busy', loading ? 'true' : 'false');
        const compact = button.classList.contains('nav-resume-cta--compact');
        const defaultLabel = compact ? 'Resume' : 'Download Resume';
        const icon = '<i class="fas fa-download" aria-hidden="true"></i>';
        const spinner = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
        const label = loading ? LOADING_LABEL : defaultLabel;
        button.innerHTML = `${loading ? spinner : icon}<span>${label}</span>`;
    });
}

let downloadInFlight = false;

async function handleDownloadClick() {
    if (downloadInFlight) return;
    downloadInFlight = true;
    setButtonsLoading(true);
    try {
        const data = collectResumeData();
        await downloadExecutiveResume(data);
    } catch (err) {
        console.error('Resume PDF generation failed:', err);
        window.alert('Unable to generate the resume PDF. Please try again in a moment.');
    } finally {
        setButtonsLoading(false);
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