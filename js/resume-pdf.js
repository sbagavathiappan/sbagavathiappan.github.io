/**
 * Executive resume PDF — boardroom layout: serif nameplate, single alignment grid,
 * minimal rules, no tinted panels. Typography aligned to site brand tokens.
 */
const FILE_NAME = 'Sivachandar_Bagavathiappan_Resume.pdf';

const PAGE_W = 8.5;
const PAGE_H = 11;
const MARGIN = 0.62;
const CONTENT_X = MARGIN;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TEXT_RIGHT = CONTENT_X + CONTENT_W;

const DATE_COL_W = 1.28;
const TITLE_W = CONTENT_W - DATE_COL_W - 0.1;
const BULLET_HANG = 0.14;
const BULLET_TEXT_W = CONTENT_W - BULLET_HANG;

const BODY_TOP = 0.62;
const FOOTER_RULE_Y = PAGE_H - 0.42;
const BODY_BOTTOM = FOOTER_RULE_Y - 0.14;

const SECTION_BEFORE = 0.14;
const SECTION_AFTER = 0.08;
const ROLE_GAP = 0.1;

const FONT = {
    display: 'times',
    body: 'helvetica',
};

/** Brand-aligned palette (see css/styles.css :root) */
const C = {
    ink: [10, 10, 10],
    charcoal: [20, 24, 32],
    accent: [184, 149, 106],
    muted: [107, 107, 111],
    rule: [228, 224, 216],
    faint: [160, 160, 166],
};

const LH = {
    display: 0.128,
    subtitle: 0.115,
    body: 0.118,
    bullet: 0.114,
    compact: 0.108,
};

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
function drawRule(doc, y, width = CONTENT_W, accentPortion = 1.15) {
    doc.setDrawColor(...C.accent);
    doc.setLineWidth(0.02);
    doc.line(CONTENT_X, y, CONTENT_X + Math.min(accentPortion, width), y);
    doc.setDrawColor(...C.rule);
    doc.setLineWidth(0.006);
    doc.line(CONTENT_X + accentPortion + 0.05, y, CONTENT_X + width, y);
}

/** @param {import('jspdf').jsPDF} doc */
function sectionHeading(doc, label, y) {
    y += SECTION_BEFORE;
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...C.charcoal);
    doc.text(label.toUpperCase(), CONTENT_X, y);

    const ruleY = y + 0.07;
    drawRule(doc, ruleY);
    return ruleY + SECTION_AFTER + 0.06;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRunningHead(doc, pageNum, totalPages) {
    if (pageNum === 1) return;

    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...C.charcoal);
    doc.text('Sivachandar Bagavathiappan', CONTENT_X, 0.48);

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.25);
    doc.setTextColor(...C.muted);
    doc.text('Executive Profile', TEXT_RIGHT, 0.48, { align: 'right' });

    drawRule(doc, 0.56, CONTENT_W, 0.85);

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(6.75);
    doc.setTextColor(...C.faint);
    doc.text(`Page ${pageNum} of ${totalPages}`, TEXT_RIGHT, FOOTER_RULE_Y + 0.14, { align: 'right' });
}

/**
 * Page-one masthead: name, titles, contact, impact metrics — one vertical grid at CONTENT_X.
 * @param {import('jspdf').jsPDF} doc
 */
function formatContactLocation(location) {
    if (!location) return '';
    if (/new york city metropolitan/i.test(location)) {
        return 'New York City Metropolitan Area, NY';
    }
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
        { text: formatPhoneDisplay(phone), url: phone ? `tel:+1${phone.replace(/\D/g, '').replace(/^1/, '')}` : null },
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
    return drawContactRow(doc, parts, y + 0.11, { singleLine: true });
}

function drawMasthead(doc, data) {
    let y = BODY_TOP;

    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(21.5);
    doc.setTextColor(...C.ink);
    doc.text(data.name, CONTENT_X, y);
    y += 0.32;

    y = drawMastheadContactLine(doc, data.contact, y);
    y += 0.06;

    doc.setFont(FONT.display, 'italic');
    doc.setFontSize(10.5);
    doc.setTextColor(...C.accent);
    doc.text(data.primaryTitle, CONTENT_X, y);
    y += 0.2;

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(8.75);
    doc.setTextColor(...C.charcoal);
    y = wrapText(doc, data.secondaryTitle, CONTENT_X, y, CONTENT_W, LH.subtitle);
    y += 0.1;

    drawRule(doc, y, CONTENT_W, 1.4);
    y += 0.16;
    const highlights = data.headerHighlights ?? [];
    if (highlights.length > 0) {
        const metricColW = CONTENT_W / highlights.length;
        doc.setFont(FONT.body, 'bold');
        doc.setFontSize(9.25);
        highlights.forEach((item, index) => {
            const cx = CONTENT_X + index * metricColW + metricColW / 2;
            doc.setTextColor(...C.accent);
            doc.text(item.value, cx, y, { align: 'center' });
            doc.setFont(FONT.body, 'normal');
            doc.setFontSize(6.35);
            doc.setTextColor(...C.muted);
            const lbl = doc.splitTextToSize(item.label.toUpperCase(), metricColW - 0.08);
            doc.text(lbl[0] ?? '', cx, y + 0.11, { align: 'center' });
            doc.setFont(FONT.body, 'bold');
            doc.setFontSize(9.25);
            if (index > 0) {
                doc.setDrawColor(...C.rule);
                doc.setLineWidth(0.005);
                const vx = CONTENT_X + index * metricColW;
                doc.line(vx, y - 0.06, vx, y + 0.2);
            }
        });
        y += 0.28;
    }

    if (data.tagline) {
        doc.setFont(FONT.display, 'italic');
        doc.setFontSize(8.1);
        doc.setTextColor(...C.muted);
        y = wrapText(doc, data.tagline, CONTENT_X, y, CONTENT_W, LH.body);
        y += 0.05;
    }

    drawRule(doc, y, CONTENT_W, 0.65);
    return y + 0.12;
}

/**
 * @param {import('jspdf').jsPDF} doc
 * @param {{ singleLine?: boolean }} [opts]
 */
function drawContactRow(doc, parts, y, opts = {}) {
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
        if (part.url) {
            doc.textWithLink(part.text, x, y, { url: part.url });
        } else {
            doc.text(part.text, x, y);
        }
        x += textW;
    });
    return y + LH.compact;
}

/** @param {import('jspdf').jsPDF} doc */
function drawSummary(doc, text, y) {
    y = sectionHeading(doc, 'Executive Summary', y);
    doc.setFont(FONT.display, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...C.charcoal);
    return wrapText(doc, text, CONTENT_X, y, CONTENT_W, LH.body) + SECTION_AFTER;
}

/** @param {import('jspdf').jsPDF} doc */
function measureCompetencyColumn(doc, col, colW) {
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(7.35);
    let h = doc.splitTextToSize(col.title.toUpperCase(), colW).length * 0.095 + 0.045;
    doc.setFontSize(7.25);
    col.items.forEach((item) => {
        h += measureLines(doc, item, colW - 0.06, 7.25) * LH.compact + 0.02;
    });
    return h;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    y = sectionHeading(doc, 'Core Competencies', y);

    const n = columns.length;
    const gutter = 0.14;
    const colW = (CONTENT_W - gutter * (n - 1)) / n;
    const colHeights = columns.map((col) => measureCompetencyColumn(doc, col, colW));

    columns.forEach((col, index) => {
        const colX = CONTENT_X + index * (colW + gutter);
        let cy = y;

        doc.setFont(FONT.body, 'bold');
        doc.setFontSize(7.35);
        doc.setTextColor(...C.accent);
        doc.splitTextToSize(col.title.toUpperCase(), colW).forEach((line) => {
            doc.text(line, colX, cy);
            cy += 0.095;
        });
        cy += 0.045;

        doc.setFont(FONT.body, 'normal');
        doc.setFontSize(7.25);
        col.items.forEach((item) => {
            doc.splitTextToSize(item, colW - 0.06).forEach((line, li) => {
                if (li === 0) {
                    doc.setTextColor(...C.faint);
                    doc.text('\u2013', colX, cy);
                }
                doc.setTextColor(...C.charcoal);
                doc.text(line, colX + 0.08, cy);
                cy += LH.compact;
            });
            cy += 0.02;
        });
    });

    return y + Math.max(...colHeights) + SECTION_AFTER;
}

/** @param {import('jspdf').jsPDF} doc */
function drawBullet(doc, text, y) {
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(8.15);
    doc.setTextColor(...C.charcoal);
    const lines = doc.splitTextToSize(text, BULLET_TEXT_W);
    lines.forEach((line, index) => {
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
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(7.15);
    doc.setTextColor(...C.accent);
    doc.text(role.dates, TEXT_RIGHT, y, { align: 'right' });

    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(9.75);
    doc.setTextColor(...C.ink);
    const titleLines = doc.splitTextToSize(role.title, TITLE_W);
    titleLines.forEach((line, i) => {
        doc.text(line, CONTENT_X, y + i * LH.display);
    });
    y += titleLines.length * LH.display + 0.04;

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...C.muted);
    doc.text(`${role.org}  \u00b7  ${role.location}`, CONTENT_X, y);
    return y + LH.compact + 0.03;
}

/** @param {import('jspdf').jsPDF} doc */
function measureRoleBlock(doc, role, bulletCount) {
    doc.setFontSize(9.75);
    let h = measureLines(doc, role.title, TITLE_W, 9.75) * LH.display + 0.04 + LH.compact + 0.03;
    doc.setFontSize(8.15);
    const n = Math.min(bulletCount, role.bullets.length);
    for (let i = 0; i < n; i += 1) {
        h += measureLines(doc, role.bullets[i], BULLET_TEXT_W, 8.15) * LH.bullet;
    }
    return h;
}

/** @param {import('jspdf').jsPDF} doc */
function ensureSpace(doc, y, needed) {
    if (y + needed <= BODY_BOTTOM) return y;
    doc.addPage();
    return 0.78;
}

/**
 * @returns {{ y: number, roleIndex: number, bulletIndex: number, complete: boolean }}
 */
function drawExperienceFlow(doc, roles, startY, startRoleIndex, startBulletIndex) {
    let y = startY;
    let roleIndex = startRoleIndex;
    let bulletIndex = startBulletIndex;

    while (roleIndex < roles.length) {
        const role = roles[roleIndex];
        const continuing = bulletIndex > 0;

        if (!continuing) {
            if (y + measureRoleBlock(doc, role, 1) > BODY_BOTTOM) break;
            y = drawRoleHeader(doc, role, y);
        } else {
            doc.setFont(FONT.body, 'italic');
            doc.setFontSize(7.15);
            doc.setTextColor(...C.muted);
            y = wrapText(
                doc,
                `${role.title} — ${role.org} (continued)`,
                CONTENT_X,
                y,
                CONTENT_W,
                LH.compact
            );
            y += 0.03;
        }

        while (bulletIndex < role.bullets.length) {
            const lines = measureLines(doc, role.bullets[bulletIndex], BULLET_TEXT_W, 8.15);
            if (y + lines * LH.bullet > BODY_BOTTOM) {
                return { y, roleIndex, bulletIndex, complete: false };
            }
            y = drawBullet(doc, role.bullets[bulletIndex], y);
            bulletIndex += 1;
        }

        if (roleIndex < roles.length - 1) {
            y += ROLE_GAP;
        }

        roleIndex += 1;
        bulletIndex = 0;
    }

    return { y, roleIndex, bulletIndex: 0, complete: roleIndex >= roles.length };
}

/** @param {import('jspdf').jsPDF} doc */
function drawFooter(doc, pageNum, totalPages) {
    drawRule(doc, FOOTER_RULE_Y, CONTENT_W, 0.55);
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(6.85);
    doc.setTextColor(...C.muted);
    doc.text('Sivachandar Bagavathiappan', CONTENT_X, FOOTER_RULE_Y + 0.14);
    doc.setTextColor(...C.faint);
    doc.text('sivachandar.com', CONTENT_X + 2.05, FOOTER_RULE_Y + 0.14);
    if (pageNum === 1) {
        doc.text(`Page ${pageNum} of ${totalPages}`, TEXT_RIGHT, FOOTER_RULE_Y + 0.14, { align: 'right' });
    }
}

/** @param {import('jspdf').jsPDF} doc */
export function renderExecutiveResume(doc, data) {
    const summaryText =
        data.executiveSummary.length === 1
            ? data.executiveSummary[0]
            : data.executiveSummary.join(' ');

    let y = drawMasthead(doc, data);
    y = drawSummary(doc, summaryText, y);
    y = drawCompetencies(doc, data.competencyColumns, y);

    y = sectionHeading(doc, 'Professional Experience', y);
    let exp = drawExperienceFlow(doc, data.roles, y, 0, 0);

    while (!exp.complete) {
        doc.addPage();
        y = sectionHeading(doc, 'Professional Experience (continued)', 0.72);
        exp = drawExperienceFlow(doc, data.roles, y, exp.roleIndex, exp.bulletIndex);
    }

    y = exp.y + SECTION_BEFORE;

    y = ensureSpace(doc, y, 0.35);
    y = sectionHeading(doc, 'Selected Achievements', y);
    data.achievements.slice(0, 5).forEach((item) => {
        const need = measureLines(doc, item, BULLET_TEXT_W, 8.15) * LH.bullet;
        y = ensureSpace(doc, y, need);
        y = drawBullet(doc, item, y);
    });

    y += SECTION_BEFORE;
    y = ensureSpace(doc, y, 0.3);
    y = sectionHeading(doc, 'Education & Certifications', y);
    [...data.education, ...data.certifications].forEach((item) => {
        const need = measureLines(doc, item, BULLET_TEXT_W, 8.15) * LH.bullet;
        y = ensureSpace(doc, y, need);
        y = drawBullet(doc, item, y);
    });

    y += SECTION_BEFORE;
    y = ensureSpace(doc, y, 0.25);
    y = sectionHeading(doc, 'Technology Footprint', y);
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.35);
    doc.setTextColor(...C.muted);
    const footLines = doc.splitTextToSize(data.technologyFootprint, CONTENT_W);
    footLines.forEach((line) => {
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
    const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });
    renderExecutiveResume(doc, data);
    return doc.output('arraybuffer');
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