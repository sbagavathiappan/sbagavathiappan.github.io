/** @returns {object | null} */
function readJsonLdGraph() {
    const script = document.querySelector('script[type="application/ld+json"]');
    if (!script?.textContent) return null;
    try {
        const data = JSON.parse(script.textContent);
        return data['@graph'] ?? null;
    } catch {
        return null;
    }
}

function graphNode(graph, suffix) {
    return graph?.find((node) => typeof node['@id'] === 'string' && node['@id'].endsWith(suffix));
}

function stripHtmlText(text) {
    return text.replace(/\s+/g, ' ').trim();
}

/** Builds resume payload from live portfolio markup and structured data. */
export function collectResumeData() {
    const graph = readJsonLdGraph();
    const person = graph ? graphNode(graph, '#person') : null;
    const outcomesList = graph ? graphNode(graph, '#key-outcomes') : null;

    const milestones = [...document.querySelectorAll('.milestone-card')].map((card) => ({
        dates: card.querySelector('.milestone-dates')?.textContent?.trim() ?? '',
        title: card.querySelector('.milestone-title')?.textContent?.trim() ?? '',
        org: card.querySelector('.milestone-org')?.textContent?.trim() ?? '',
        bullets: [...card.querySelectorAll('.milestone-points li')].map((li) =>
            stripHtmlText(li.textContent ?? '')
        ),
    }));

    const summaryParts = [
        document.querySelector('.hero-lede')?.textContent?.trim(),
        ...[...document.querySelectorAll('#about-detail p')].map((p) => p.textContent?.trim()),
    ].filter(Boolean);

    const competencyTags = [...document.querySelectorAll('#visuals .tag')].map((el) =>
        el.textContent?.trim()
    ).filter(Boolean);

    const deliveryItems = [...document.querySelectorAll('#visuals .grid.grid-cols-2 > div')].map((el) =>
        stripHtmlText(el.textContent ?? '')
    ).filter(Boolean);

    const education = [...document.querySelectorAll('#resume-education li')].map((li) =>
        stripHtmlText(li.textContent ?? '')
    );

    const achievements = (outcomesList?.itemListElement ?? []).map((item) => item.name).filter(Boolean);

    const phoneFromDom = document.querySelector('a[href^="tel:"] .contact-link-value')?.textContent?.trim();
    const contact = {
        email: person?.contactPoint?.email ?? document.querySelector('a[href^="mailto:"]')?.textContent?.trim() ?? '',
        phone: phoneFromDom ?? person?.contactPoint?.telephone ?? '',
        linkedIn: person?.sameAs?.find((url) => url.includes('linkedin.com')) ?? 'https://www.linkedin.com/in/sivaatwork',
        website: person?.url ?? 'https://www.sivachandar.com/',
        location: [
            person?.address?.addressLocality,
            person?.address?.addressRegion,
        ].filter(Boolean).join(', ') || 'Plainsboro, NJ',
    };

    const knowsAbout = person?.knowsAbout ?? [];

    return {
        name: person?.name ?? 'Sivachandar Bagavathiappan',
        title: document.querySelector('#home .eyebrow')?.textContent?.trim() ?? 'Senior Technology Executive',
        contact,
        summaryParts,
        competencyTags,
        deliveryItems,
        milestones,
        achievements,
        education,
        knowsAbout,
    };
}