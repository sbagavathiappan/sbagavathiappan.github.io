/**
 * Executive resume PDF — two-page boardroom layout with vertical fit and single alignment grid.
 */
const FILE_NAME = 'Sivachandar_Bagavathiappan_Resume.pdf';

const PAGE_W = 8.5;
const PAGE_H = 11;
const MARGIN = 0.58;
const CONTENT_X = MARGIN;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TEXT_RIGHT = CONTENT_X + CONTENT_W;

const DATE_COL_W = 1.26;
const TITLE_W = CONTENT_W - DATE_COL_W - 0.08;
const BULLET_HANG = 0.12;
const BULLET_TEXT_W = CONTENT_W - BULLET_HANG;

const BODY_TOP = 0.58;
const FOOTER_RULE_Y = PAGE_H - 0.4;
const BODY_BOTTOM_BASE = FOOTER_RULE_Y - 0.12;
const PAGE2_BODY_TOP = 0.76;

const FONT = { display: 'times', body: 'helvetica' };

const C = {
    ink: [10, 10, 10],
    charcoal: [20, 24, 32],
    accent: [184, 149, 106],
    muted: [107, 107, 111],
    rule: [228, 224, 216],
    faint: [160, 160, 166],
};

/** @type {number} Vertical density multiplier (set per render for two-page fit). */
let layoutScale = 1;

function v(amount) {
    return amount * layoutScale;
}

function bodyBottom() {
    return BODY_BOTTOM_BASE + (1 - layoutScale) * 0.35;
}

function lineHeights() {
    return {
        display: v(0.124),
        subtitle: v(0.112),
        body: v(0.116),
        bullet: v(0.111),
        compact: v(0.105),
    };
}

function sectionRhythm() {
    return { before: v(0.12), after: v(0.07), roleGap: v(0.08) };
}

function bulletFontSize() {
    return layoutScale < 0.94 ? 7.85 : layoutScale > 1.04 ? 8.2 : 8.05;
}

/** @param {import('jspdf').jsPDF} doc */
function wrapText(doc, text, x, y, maxWidth, lineHeight) {
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach((line) => {
        doc.text(line, x, y);
        y += lineHeight;
    });
    return y;
}

/** @param {import('jspdf').jsPDF} doc */
function measureLines(doc, text, width, fontSize) {
    doc.setFontSize(fontSize);
    return doc.splitTextToSize(text, width).length;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRule(doc, y, width = CONTENT_W, accentPortion = 1.12) {
    doc.setDrawColor(...C.accent);
    doc.setLineWidth(0.02);
    doc.line(CONTENT_X, y, CONTENT_X + Math.min(accentPortion, width), y);
    doc.setDrawColor(...C.rule);
    doc.setLineWidth(0.006);
    doc.line(CONTENT_X + accentPortion + 0.04, y, CONTENT_X + width, y);
}

/** @param {import('jspdf').jsPDF} doc */
function sectionHeading(doc, label, y) {
    const rhythm = sectionRhythm();
    y += rhythm.before;
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...C.charcoal);
    doc.text(label.toUpperCase(), CONTENT_X, y);
    drawRule(doc, y + v(0.065));
    return y + v(0.065) + rhythm.after + v(0.05);
}

/** @param {import('jspdf').jsPDF} doc */
function drawRunningHead(doc, pageNum, totalPages) {
    if (pageNum === 1) return;
    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C.charcoal);
    doc.text('Sivachandar Bagavathiappan', CONTENT_X, 0.46);
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...C.muted);
    doc.text('Executive Profile', TEXT_RIGHT, 0.46, { align: 'right' });
    drawRule(doc, 0.54, CONTENT_W, 0.82);
}

function formatContactLocation(location) {
    if (!location) return '';
    if (/new york city metropolitan/i.test(location)) return 'New York City Metropolitan Area, NY';
    return location;
}

function formatPhoneDisplay(phone) {
    if (!phone) return '';
    const digits = phone.replace(/\D/g, '').replace(/^1/, '');
    if (digits.length === 10) {
        return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    }
    return phone;
}

/** @param {import('jspdf').jsPDF} doc */
function drawMastheadContactLine(doc, contact, y) {
    const { email, phone, linkedIn, website, location } = contact;
    const parts = [
        { text: formatContactLocation(location), url: null },
        { text: email, url: email ? `mailto:${email}` : null },
        {
            text: formatPhoneDisplay(phone),
            url: phone ? `tel:+1${phone.replace(/\D/g, '').replace(/^1/, '')}` : null,
        },
        { text: 'linkedin.com/in/sivachandarb', url: linkedIn },
        { text: 'sivachandar.com', url: website },
    ].filter((p) => p.text);

    doc.setFont(FONT.body, 'normal');
    doc.setTextColor(...C.muted);
    const sep = ' \u00b7 ';
    let fontSize = 7.05;
    while (fontSize >= 6.35) {
        doc.setFontSize(fontSize);
        const totalW = parts.reduce(
            (sum, part, index) =>
                sum + (index > 0 ? doc.getTextWidth(sep) : 0) + doc.getTextWidth(part.text),
            0
        );
        if (totalW <= CONTENT_W) break;
        fontSize -= 0.12;
    }
    return drawContactRow(doc, parts, y + v(0.1), { singleLine: true });
}

/** @param {import('jspdf').jsPDF} doc */
function drawContactRow(doc, parts, y, opts = {}) {
    const LH = lineHeights();
    const sep = opts.singleLine ? ' \u00b7 ' : '   \u00b7   ';
    let x = CONTENT_X;
    const allowWrap = !opts.singleLine;

    parts.forEach((part, index) => {
        if (index > 0) {
            doc.setTextColor(...C.faint);
            const sepW = doc.getTextWidth(sep);
            if (allowWrap && x + sepW > TEXT_RIGHT) {
                y += LH.compact;
                x = CONTENT_X;
            } else {
                doc.text(sep, x, y);
                x += sepW;
            }
        }
        doc.setTextColor(...C.charcoal);
        const textW = doc.getTextWidth(part.text);
        if (allowWrap && x + textW > TEXT_RIGHT) {
            y += LH.compact;
            x = CONTENT_X;
        }
        if (part.url) doc.textWithLink(part.text, x, y, { url: part.url });
        else doc.text(part.text, x, y);
        x += textW;
    });
    return y + LH.compact;
}

/** @param {import('jspdf').jsPDF} doc */
function drawMasthead(doc, data) {
    const LH = lineHeights();
    let y = BODY_TOP;

    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(21);
    doc.setTextColor(...C.ink);
    doc.text(data.name, CONTENT_X, y);
    y += v(0.3);

    y = drawMastheadContactLine(doc, data.contact, y);
    y += v(0.05);

    doc.setFont(FONT.display, 'italic');
    doc.setFontSize(10.25);
    doc.setTextColor(...C.accent);
    doc.text(data.primaryTitle, CONTENT_X, y);
    y += v(0.18);

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...C.charcoal);
    y = wrapText(doc, data.secondaryTitle, CONTENT_X, y, CONTENT_W, LH.subtitle);
    y += v(0.08);

    drawRule(doc, y, CONTENT_W, 1.35);
    y += v(0.14);

    const highlights = data.headerHighlights ?? [];
    if (highlights.length > 0) {
        const metricColW = CONTENT_W / highlights.length;
        doc.setFont(FONT.body, 'bold');
        doc.setFontSize(9);
        highlights.forEach((item, index) => {
            const cx = CONTENT_X + index * metricColW + metricColW / 2;
            doc.setTextColor(...C.accent);
            doc.text(item.value, cx, y, { align: 'center' });
            doc.setFont(FONT.body, 'normal');
            doc.setFontSize(6.25);
            doc.setTextColor(...C.muted);
            doc.text(
                (doc.splitTextToSize(item.label.toUpperCase(), metricColW - 0.1)[0] ?? ''),
                cx,
                y + v(0.1),
                { align: 'center' }
            );
            doc.setFont(FONT.body, 'bold');
            doc.setFontSize(9);
            if (index > 0) {
                doc.setDrawColor(...C.rule);
                doc.setLineWidth(0.005);
                doc.line(CONTENT_X + index * metricColW, y - v(0.05), CONTENT_X + index * metricColW, y + v(0.18));
            }
        });
        y += v(0.25);
    }

    if (data.tagline) {
        doc.setFont(FONT.display, 'italic');
        doc.setFontSize(7.95);
        doc.setTextColor(...C.muted);
        y = wrapText(doc, data.tagline, CONTENT_X, y, CONTENT_W, LH.body);
        y += v(0.04);
    }

    drawRule(doc, y, CONTENT_W, 0.62);
    return y + v(0.1);
}

/** @param {import('jspdf').jsPDF} doc */
function drawSummary(doc, paragraphs, y) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    y = sectionHeading(doc, 'Executive Summary', y);
    doc.setFont(FONT.display, 'normal');
    doc.setFontSize(8.85);
    doc.setTextColor(...C.charcoal);
    paragraphs.forEach((para, index) => {
        y = wrapText(doc, para, CONTENT_X, y, CONTENT_W, LH.body);
        if (index < paragraphs.length - 1) y += v(0.05);
    });
    return y + rhythm.after;
}

/** @param {import('jspdf').jsPDF} doc */
function measureCompetencyColumn(doc, col, colW) {
    const LH = lineHeights();
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(7.25);
    let h = doc.splitTextToSize(col.title.toUpperCase(), colW).length * v(0.09) + v(0.04);
    doc.setFontSize(7.15);
    col.items.forEach((item) => {
        h += measureLines(doc, item, colW - BULLET_HANG, 7.15) * LH.compact + v(0.015);
    });
    return h;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    y = sectionHeading(doc, 'Core Competencies', y);

    const n = columns.length;
    const gutter = 0.12;
    const colW = (CONTENT_W - gutter * (n - 1)) / n;
    const colHeights = columns.map((col) => measureCompetencyColumn(doc, col, colW));

    columns.forEach((col, index) => {
        const colX = CONTENT_X + index * (colW + gutter);
        let cy = y;

        doc.setFont(FONT.body, 'bold');
        doc.setFontSize(7.25);
        doc.setTextColor(...C.accent);
        doc.splitTextToSize(col.title.toUpperCase(), colW).forEach((line) => {
            doc.text(line, colX, cy);
            cy += v(0.09);
        });
        cy += v(0.04);

        doc.setFont(FONT.body, 'normal');
        doc.setFontSize(7.15);
        col.items.forEach((item) => {
            doc.splitTextToSize(item, colW - BULLET_HANG).forEach((line, li) => {
                if (li === 0) {
                    doc.setTextColor(...C.faint);
                    doc.text('\u2013', colX, cy);
                }
                doc.setTextColor(...C.charcoal);
                doc.text(line, colX + BULLET_HANG, cy);
                cy += LH.compact;
            });
            cy += v(0.015);
        });
    });

    return y + Math.max(...colHeights) + rhythm.after;
}

/** @param {import('jspdf').jsPDF} doc */
function drawBullet(doc, text, y) {
    const LH = lineHeights();
    const size = bulletFontSize();
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...C.charcoal);
    doc.splitTextToSize(text, BULLET_TEXT_W).forEach((line, index) => {
        if (index === 0) {
            doc.setTextColor(...C.accent);
            doc.text('\u2013', CONTENT_X, y);
            doc.setTextColor(...C.charcoal);
            doc.text(line, CONTENT_X + BULLET_HANG, y);
        } else {
            doc.text(line, CONTENT_X + BULLET_HANG, y);
        }
        y += LH.bullet;
    });
    return y;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRoleHeader(doc, role, y) {
    const LH = lineHeights();
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(7.05);
    doc.setTextColor(...C.accent);
    doc.text(role.dates, TEXT_RIGHT, y, { align: 'right' });

    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...C.ink);
    const titleLines = doc.splitTextToSize(role.title, TITLE_W);
    titleLines.forEach((line, i) => {
        doc.text(line, CONTENT_X, y + i * LH.display);
    });
    y += titleLines.length * LH.display + v(0.035);

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.35);
    doc.setTextColor(...C.muted);
    doc.text(`${role.org}  \u00b7  ${role.location}`, CONTENT_X, y);
    return y + LH.compact + v(0.025);
}

/** @param {import('jspdf').jsPDF} doc */
function measureRoleBlock(doc, role, bulletCount) {
    const LH = lineHeights();
    const size = bulletFontSize();
    doc.setFontSize(9.5);
    let h = measureLines(doc, role.title, TITLE_W, 9.5) * LH.display + v(0.035) + LH.compact + v(0.025);
    doc.setFontSize(size);
    const n = Math.min(bulletCount, role.bullets.length);
    for (let i = 0; i < n; i += 1) {
        h += measureLines(doc, role.bullets[i], BULLET_TEXT_W, size) * LH.bullet;
    }
    return h;
}

/** @param {import('jspdf').jsPDF} doc */
function newBodyPage(doc) {
    doc.addPage();
    return PAGE2_BODY_TOP;
}

/** @param {import('jspdf').jsPDF} doc */
function ensureSpace(doc, y, needed) {
    if (y + needed <= bodyBottom()) return y;
    return newBodyPage(doc);
}

/**
 * @returns {{ y: number, roleIndex: number, bulletIndex: number, complete: boolean }}
 */
function drawExperienceFlow(doc, roles, startY, startRoleIndex, startBulletIndex) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    const bottom = bodyBottom();
    let y = startY;
    let roleIndex = startRoleIndex;
    let bulletIndex = startBulletIndex;

    while (roleIndex < roles.length) {
        const role = roles[roleIndex];
        const continuing = bulletIndex > 0;

        if (!continuing) {
            if (y + measureRoleBlock(doc, role, 1) > bottom) break;
            y = drawRoleHeader(doc, role, y);
        } else {
            doc.setFont(FONT.body, 'italic');
            doc.setFontSize(7.05);
            doc.setTextColor(...C.muted);
            y = wrapText(
                doc,
                `${role.title} — ${role.org} (continued)`,
                CONTENT_X,
                y,
                CONTENT_W,
                LH.compact
            );
            y += v(0.025);
        }

        while (bulletIndex < role.bullets.length) {
            const size = bulletFontSize();
            const lines = measureLines(doc, role.bullets[bulletIndex], BULLET_TEXT_W, size);
            if (y + lines * LH.bullet > bottom) {
                return { y, roleIndex, bulletIndex, complete: false };
            }
            y = drawBullet(doc, role.bullets[bulletIndex], y);
            bulletIndex += 1;
        }

        if (roleIndex < roles.length - 1) y += rhythm.roleGap;
        roleIndex += 1;
        bulletIndex = 0;
    }

    return { y, roleIndex, bulletIndex: 0, complete: roleIndex >= roles.length };
}

/** @param {import('jspdf').jsPDF} doc */
function drawBulletList(doc, items, y) {
    const LH = lineHeights();
    const size = bulletFontSize();
    items.forEach((item) => {
        const need = measureLines(doc, item, BULLET_TEXT_W, size) * LH.bullet;
        y = ensureSpace(doc, y, need);
        y = drawBullet(doc, item, y);
    });
    return y;
}

/** @param {import('jspdf').jsPDF} doc */
function drawFooter(doc, pageNum, totalPages) {
    drawRule(doc, FOOTER_RULE_Y, CONTENT_W, 0.52);
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...C.muted);
    doc.text('Sivachandar Bagavathiappan', CONTENT_X, FOOTER_RULE_Y + v(0.12));
    doc.setTextColor(...C.faint);
    doc.text('sivachandar.com', CONTENT_X + 2.02, FOOTER_RULE_Y + v(0.12));
    doc.text(`Page ${pageNum} of ${totalPages}`, TEXT_RIGHT, FOOTER_RULE_Y + v(0.12), { align: 'right' });
}

/** Merge select roles to preserve bullets while saving header space for a tighter two-page fit. */
export function preparePdfRoles(roles) {
    const out = [];
    let i = 0;
    while (i < roles.length) {
        const role = roles[i];
        const next = roles[i + 1];

        if (role.org === 'FreshDirect' && next?.org === 'FreshDirect') {
            out.push({
                title: 'Manager & Lead Developer, Application Development',
                org: 'FreshDirect',
                location: 'New York City Metropolitan Area',
                dates: '2007 – 2016',
                bullets: [...next.bullets, ...role.bullets],
            });
            i += 2;
            continue;
        }

        if (role.org === 'Bahwan CyberTek Inc.' && next?.org === 'Covansys') {
            out.push({
                title: 'Senior Consultant',
                org: 'Bahwan CyberTek Inc. / Covansys',
                location: 'Albany, NY · Dubai, UAE',
                dates: '2005 – 2007',
                bullets: [...role.bullets, ...next.bullets],
            });
            i += 2;
            continue;
        }

        out.push(role);
        i += 1;
    }
    return out;
}

export function buildSummaryParagraphs(data) {
    const parts = [...(data.executiveSummary ?? [])];
    if (data.expertiseLine && !parts.some((p) => p === data.expertiseLine)) {
        parts.push(data.expertiseLine);
    }
    return parts.filter(Boolean);
}

export function preparePdfData(data) {
    return {
        ...data,
        summaryParagraphs: buildSummaryParagraphs(data),
        roles: preparePdfRoles(data.roles ?? []),
        achievements: data.achievements ?? [],
    };
}

/** @param {import('jspdf').jsPDF} doc */
export function renderExecutiveResume(doc, data, scale = 1) {
    layoutScale = scale;
    const pdfData = preparePdfData(data);
    const rhythm = sectionRhythm();

    let y = drawMasthead(doc, pdfData);
    y = drawSummary(doc, pdfData.summaryParagraphs, y);
    y = drawCompetencies(doc, pdfData.competencyColumns, y);

    y = sectionHeading(doc, 'Professional Experience', y);
    let exp = drawExperienceFlow(doc, pdfData.roles, y, 0, 0);

    while (!exp.complete) {
        y = sectionHeading(doc, 'Professional Experience (continued)', newBodyPage(doc));
        exp = drawExperienceFlow(doc, pdfData.roles, y, exp.roleIndex, exp.bulletIndex);
    }

    y = exp.y + rhythm.before;
    y = ensureSpace(doc, y, v(0.32));
    y = sectionHeading(doc, 'Selected Achievements', y);
    y = drawBulletList(doc, pdfData.achievements, y);

    y += rhythm.before;
    y = ensureSpace(doc, y, v(0.28));
    y = sectionHeading(doc, 'Education & Certifications', y);
    y = drawBulletList(doc, [...(pdfData.education ?? []), ...(pdfData.certifications ?? [])], y);

    y += rhythm.before;
    y = ensureSpace(doc, y, v(0.22));
    y = sectionHeading(doc, 'Technology Footprint', y);
    const LH = lineHeights();
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.25);
    doc.setTextColor(...C.muted);
    doc.splitTextToSize(pdfData.technologyFootprint ?? '', CONTENT_W).forEach((line) => {
        y = ensureSpace(doc, y, LH.compact);
        doc.text(line, CONTENT_X, y);
        y += LH.compact;
    });

    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p += 1) {
        doc.setPage(p);
        drawRunningHead(doc, p, totalPages);
        drawFooter(doc, p, totalPages);
    }
}

export async function buildExecutiveResumePdf(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm');
    let scale = 1.02;
    let buffer = null;

    for (let attempt = 0; attempt < 18; attempt += 1) {
        const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });
        renderExecutiveResume(doc, data, scale);
        const pages = doc.getNumberOfPages();
        buffer = doc.output('arraybuffer');

        if (pages === 2) break;
        if (pages > 2) scale -= 0.018;
        else scale += 0.022;

        if (scale < 0.82 || scale > 1.14) break;
    }

    return buffer;
}

export async function downloadExecutiveResume(data) {
    const bytes = await buildExecutiveResumePdf(data);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = FILE_NAME;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
}