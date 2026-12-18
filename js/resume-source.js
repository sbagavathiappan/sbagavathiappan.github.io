import { LINKEDIN_EXECUTIVE_PROFILE, LINKEDIN_PROFILE_URL } from './resume-linkedin-profile.js';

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

/** Resume copy from master profile (resume-linkedin-profile.js); overlay live site contact fields. */
export function collectResumeData() {
    const graph = readJsonLdGraph();
    const person = graph ? graphNode(graph, '#person') : null;
    const outcomesList = graph ? graphNode(graph, '#key-outcomes') : null;

    const phoneFromDom = document.querySelector('a[href^="tel:"] .contact-link-value')?.textContent?.trim();
    const emailFromDom =
        document.querySelector('a[href^="mailto:"] .contact-link-value')?.textContent?.trim() ??
        person?.contactPoint?.email ??
        '';

    const achievements = LINKEDIN_EXECUTIVE_PROFILE.achievements?.length
        ? [...LINKEDIN_EXECUTIVE_PROFILE.achievements]
        : (outcomesList?.itemListElement ?? []).map((item) => item.name).filter(Boolean);

    const location =
        [person?.address?.addressLocality, person?.address?.addressRegion].filter(Boolean).join(', ') ||
        'New York City Metropolitan Area';

    return {
        name: person?.name ?? 'Sivachandar Bagavathiappan',
        title: LINKEDIN_EXECUTIVE_PROFILE.headline,
        primaryTitle: LINKEDIN_EXECUTIVE_PROFILE.primaryTitle,
        secondaryTitle: LINKEDIN_EXECUTIVE_PROFILE.secondaryTitle,
        tagline: LINKEDIN_EXECUTIVE_PROFILE.tagline,
        expertiseLine: LINKEDIN_EXECUTIVE_PROFILE.expertiseLine,
        headerHighlights: LINKEDIN_EXECUTIVE_PROFILE.headerHighlights,
        contact: {
            email: emailFromDom,
            phone: phoneFromDom ?? person?.contactPoint?.telephone ?? '',
            linkedIn: LINKEDIN_PROFILE_URL,
            website: person?.url ?? 'https://www.sivachandar.com/',
            location,
        },
        executiveSummary: [
            ...LINKEDIN_EXECUTIVE_PROFILE.executiveSummary,
            LINKEDIN_EXECUTIVE_PROFILE.expertiseLine,
        ].filter(Boolean),
        competencyColumns: LINKEDIN_EXECUTIVE_PROFILE.competencyColumns,
        roles: LINKEDIN_EXECUTIVE_PROFILE.roles,
        achievements,
        education: LINKEDIN_EXECUTIVE_PROFILE.education,
        certifications: LINKEDIN_EXECUTIVE_PROFILE.certifications,
        technologyFootprint: LINKEDIN_EXECUTIVE_PROFILE.technologyFootprint,
    };
}