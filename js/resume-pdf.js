/**
 * Executive resume PDF — two-page boardroom layout with single alignment grid,
 * orphan-safe section breaks, structured credentials/stack, and balanced Page 2 fill.
 */
export const RESUME_FILE_NAME = 'Sivachandar_Bagavathiappan_Resume.pdf';

const PAGE_W = 8.5;
const PAGE_H = 11;
const MARGIN = 0.56;
const CONTENT_X = MARGIN;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TEXT_RIGHT = CONTENT_X + CONTENT_W;

const DATE_COL_W = 1.38;
const TITLE_W = CONTENT_W - DATE_COL_W - 0.12;
const BULLET_HANG = 0.13;
const BULLET_TEXT_W = CONTENT_W - BULLET_HANG;

const BODY_TOP = 0.56;
const FOOTER_RULE_Y = PAGE_H - 0.44;
const BODY_BOTTOM_BASE = FOOTER_RULE_Y - 0.16;
const PAGE2_BODY_TOP = 0.78;

const FONT = { display: 'times', body: 'helvetica' };

const C = {
    ink: [10, 10, 10],
    charcoal: [24, 28, 36],
    accent: [168, 128, 78],
    muted: [102, 104, 110],
    rule: [226, 221, 212],
    faint: [152, 154, 160],
    bandBg: [248, 246, 241],
};

/** @type {number} Vertical density multiplier (tuned per render for optimal 2-page fill). */
let layoutScale = 1;

function v(amount) {
    return amount * layoutScale;
}

function bodyBottom() {
    return BODY_BOTTOM_BASE + (1 - layoutScale) * 0.22;
}

function lineHeights() {
    return {
        display: v(0.145),
        subtitle: v(0.122),
        summary: v(0.134),
        body: v(0.122),
        bullet: v(0.118),
        compact: v(0.112),
    };
}

function sectionRhythm() {
    return {
        before: v(0.14),
        after: v(0.08),
        roleGap: v(0.1),
        bulletGap: v(0.028),
    };
}

function bulletFontSize() {
    return layoutScale < 0.92 ? 8.0 : layoutScale > 1.05 ? 8.45 : 8.2;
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
function drawRule(doc, y, width = CONTENT_W, accentPortion = 1.05) {
    const accentEnd = CONTENT_X + Math.min(accentPortion, width);
    doc.setDrawColor(...C.accent);
    doc.setLineWidth(0.02);
    doc.line(CONTENT_X, y, accentEnd, y);

    const ruleStart = accentEnd + 0.04;
    const ruleEnd = CONTENT_X + width;
    if (ruleStart < ruleEnd) {
        doc.setDrawColor(...C.rule);
        doc.setLineWidth(0.006);
        doc.line(ruleStart, y, ruleEnd, y);
    }
}

function sectionHeadingHeight() {
    const rhythm = sectionRhythm();
    return rhythm.before + v(0.07) + rhythm.after + v(0.06);
}

/** @param {import('jspdf').jsPDF} doc */
function sectionHeading(doc, label, y) {
    const rhythm = sectionRhythm();
    y += rhythm.before;
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(8.15);
    doc.setTextColor(...C.charcoal);
    doc.text(label.toUpperCase(), CONTENT_X, y);
    drawRule(doc, y + v(0.07));
    return y + v(0.07) + rhythm.after + v(0.06);
}

/** @param {import('jspdf').jsPDF} doc */
function drawRunningHead(doc, pageNum) {
    if (pageNum === 1) return;
    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...C.charcoal);
    doc.text('Sivachandar Bagavathiappan', CONTENT_X, 0.45);
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...C.muted);
    doc.text('Executive Resume', TEXT_RIGHT, 0.45, { align: 'right' });
    drawRule(doc, 0.53, CONTENT_W, 0.9);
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
    const sep = '  \u00b7  ';
    let fontSize = 7.45;
    while (fontSize >= 6.4) {
        doc.setFontSize(fontSize);
        const totalW = parts.reduce(
            (sum, part, index) =>
                sum + (index > 0 ? doc.getTextWidth(sep) : 0) + doc.getTextWidth(part.text),
            0
        );
        if (totalW <= CONTENT_W) break;
        fontSize -= 0.12;
    }

    let x = CONTENT_X;
    parts.forEach((part, index) => {
        if (index > 0) {
            doc.setTextColor(...C.faint);
            doc.text(sep, x, y);
            x += doc.getTextWidth(sep);
        }
        doc.setTextColor(...C.charcoal);
        if (part.url) doc.textWithLink(part.text, x, y, { url: part.url });
        else doc.text(part.text, x, y);
        x += doc.getTextWidth(part.text);
    });

    return y + v(0.155);
}

/** @param {import('jspdf').jsPDF} doc */
function drawMasthead(doc, data) {
    const LH = lineHeights();
    let y = BODY_TOP;

    // Name
    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...C.ink);
    doc.text(data.name, CONTENT_X, y);
    y += v(0.22);

    // Contact row directly beneath name
    y = drawMastheadContactLine(doc, data.contact, y);
    y += v(0.04);

    // Executive title & current mandate
    doc.setFont(FONT.display, 'italic');
    doc.setFontSize(10.5);
    doc.setTextColor(...C.accent);
    doc.text(data.primaryTitle, CONTENT_X, y);
    y += v(0.165);

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...C.charcoal);
    y = wrapText(doc, data.secondaryTitle, CONTENT_X, y, CONTENT_W, LH.subtitle);
    y += v(0.05);

    // Framed 5-column KPI highlights band
    const highlights = data.headerHighlights ?? [];
    if (highlights.length > 0) {
        const bandTop = y;
        const bandH = v(0.42);
        doc.setFillColor(...C.bandBg);
        doc.setDrawColor(...C.rule);
        doc.setLineWidth(0.008);
        doc.rect(CONTENT_X, bandTop, CONTENT_W, bandH, 'FD');

        // Top gold accent strip across KPI band
        doc.setDrawColor(...C.accent);
        doc.setLineWidth(0.018);
        doc.line(CONTENT_X, bandTop, CONTENT_X + 1.35, bandTop);

        const metricColW = CONTENT_W / highlights.length;
        const valY = bandTop + bandH * 0.45;
        const lblY = bandTop + bandH * 0.77;

        highlights.forEach((item, index) => {
            const cx = CONTENT_X + index * metricColW + metricColW / 2;
            doc.setFont(FONT.display, 'bold');
            doc.setFontSize(10.25);
            doc.setTextColor(...C.accent);
            doc.text(item.value, cx, valY, { align: 'center' });

            doc.setFont(FONT.body, 'normal');
            doc.setFontSize(6.2);
            doc.setTextColor(...C.muted);
            const labelLine = doc.splitTextToSize(item.label.toUpperCase(), metricColW - 0.1)[0] ?? '';
            doc.text(labelLine, cx, lblY, { align: 'center' });

            if (index > 0) {
                const divX = CONTENT_X + index * metricColW;
                doc.setDrawColor(...C.rule);
                doc.setLineWidth(0.006);
                doc.line(divX, bandTop + v(0.07), divX, bandTop + bandH - v(0.07));
            }
        });

        y = bandTop + bandH + v(0.06);
    } else {
        drawRule(doc, y, CONTENT_W, 1.35);
        y += v(0.08);
    }

    return y;
}

/** @param {import('jspdf').jsPDF} doc */
function drawSummary(doc, paragraphs, y) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    y = sectionHeading(doc, 'Executive Summary', y);
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(8.45);
    doc.setTextColor(...C.charcoal);
    paragraphs.forEach((para, index) => {
        y = wrapText(doc, para, CONTENT_X, y, CONTENT_W, LH.summary);
        if (index < paragraphs.length - 1) y += v(0.055);
    });
    return y + rhythm.after;
}

/** @param {import('jspdf').jsPDF} doc */
function measureCompetencyColumn(doc, col, colW) {
    const LH = lineHeights();
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(7.35);
    let h = doc.splitTextToSize(col.title.toUpperCase(), colW).length * v(0.1) + v(0.045);
    doc.setFontSize(7.35);
    col.items.forEach((item) => {
        h += measureLines(doc, item, colW - BULLET_HANG, 7.35) * LH.compact + v(0.028);
    });
    return h;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    y = sectionHeading(doc, 'Core Competencies', y);

    const n = columns.length;
    const gutter = 0.16;
    const colW = (CONTENT_W - gutter * (n - 1)) / n;
    const colHeights = columns.map((col) => measureCompetencyColumn(doc, col, colW));
    const maxColH = Math.max(...colHeights);

    columns.forEach((col, index) => {
        const colX = CONTENT_X + index * (colW + gutter);
        let cy = y;

        doc.setFont(FONT.body, 'bold');
        doc.setFontSize(7.35);
        doc.setTextColor(...C.accent);
        doc.splitTextToSize(col.title.toUpperCase(), colW).forEach((line) => {
            doc.text(line, colX, cy);
            cy += v(0.1);
        });
        cy += v(0.045);

        doc.setFont(FONT.body, 'normal');
        doc.setFontSize(7.35);
        col.items.forEach((item) => {
            doc.splitTextToSize(item, colW - BULLET_HANG).forEach((line, li) => {
                if (li === 0) {
                    doc.setTextColor(...C.accent);
                    doc.text('\u2013', colX, cy);
                }
                doc.setTextColor(...C.charcoal);
                doc.text(line, colX + BULLET_HANG, cy);
                cy += LH.compact;
            });
            cy += v(0.028);
        });

        // Hairline column divider
        if (index > 0) {
            const divX = colX - gutter / 2;
            doc.setDrawColor(...C.rule);
            doc.setLineWidth(0.005);
            doc.line(divX, y - v(0.06), divX, y + maxColH - v(0.06));
        }
    });

    return y + maxColH + rhythm.after;
}

/** @param {import('jspdf').jsPDF} doc */
function drawBullet(doc, text, y) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    const size = bulletFontSize();
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(size);
    doc.splitTextToSize(text, BULLET_TEXT_W).forEach((line, index) => {
        if (index === 0) {
            doc.setTextColor(...C.accent);
            doc.text('\u2013', CONTENT_X, y);
        }
        doc.setTextColor(...C.charcoal);
        doc.text(line, CONTENT_X + BULLET_HANG, y);
        y += LH.bullet;
    });
    return y + rhythm.bulletGap;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRoleHeader(doc, role, y) {
    const LH = lineHeights();
    doc.setFont(FONT.body, 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...C.accent);
    doc.text(role.dates, TEXT_RIGHT, y, { align: 'right' });

    doc.setFont(FONT.display, 'bold');
    doc.setFontSize(9.75);
    doc.setTextColor(...C.ink);
    const titleLines = doc.splitTextToSize(role.title, TITLE_W);
    titleLines.forEach((line, i) => {
        doc.text(line, CONTENT_X, y + i * LH.display);
    });
    y += titleLines.length * LH.display + v(0.025);

    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7.55);
    doc.setTextColor(...C.muted);
    y = wrapText(doc, `${role.org}  \u00b7  ${role.location}`, CONTENT_X, y, TITLE_W, LH.compact);
    return y + v(0.04);
}

/** @param {import('jspdf').jsPDF} doc */
function measureRoleBlock(doc, role, bulletCount) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    const size = bulletFontSize();
    doc.setFont(FONT.display, 'bold');
    let h = measureLines(doc, role.title, TITLE_W, 9.75) * LH.display + v(0.025);
    doc.setFont(FONT.body, 'normal');
    h += measureLines(doc, `${role.org}  \u00b7  ${role.location}`, TITLE_W, 7.55) * LH.compact + v(0.04);
    doc.setFontSize(size);
    const n = Math.min(bulletCount, role.bullets.length);
    for (let i = 0; i < n; i += 1) {
        h += measureLines(doc, role.bullets[i], BULLET_TEXT_W, size) * LH.bullet + rhythm.bulletGap;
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
            doc.setFontSize(7.25);
            doc.setTextColor(...C.muted);
            y = wrapText(
                doc,
                `${role.title} — ${role.org} (continued)`,
                CONTENT_X,
                y,
                CONTENT_W,
                LH.compact
            );
            y += v(0.035);
        }

        while (bulletIndex < role.bullets.length) {
            const size = bulletFontSize();
            doc.setFont(FONT.body, 'normal');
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
    const rhythm = sectionRhythm();
    const size = bulletFontSize();
    items.forEach((item) => {
        doc.setFont(FONT.body, 'normal');
        const need = measureLines(doc, item, BULLET_TEXT_W, size) * LH.bullet + rhythm.bulletGap;
        y = ensureSpace(doc, y, need);
        y = drawBullet(doc, item, y);
    });
    return y;
}

/** @param {import('jspdf').jsPDF} doc */
function drawEducationAndCerts(doc, education, certifications, y) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    const gutter = 0.24;
    const colW = (CONTENT_W - gutter) / 2;

    const measureCol = (heading, items) => {
        let h = v(0.11) + v(0.035);
        doc.setFont(FONT.body, 'normal');
        items.forEach((item) => {
            h += measureLines(doc, item, colW - BULLET_HANG, 7.65) * LH.compact + v(0.03);
        });
        return h;
    };

    const leftH = measureCol('Education', education);
    const rightH = measureCol('Certifications', certifications);
    const blockH = Math.max(leftH, rightH);

    y = ensureSpace(doc, y, sectionHeadingHeight() + blockH);
    y = sectionHeading(doc, 'Education & Credentials', y);

    const drawCol = (heading, items, colX) => {
        let cy = y;
        doc.setFont(FONT.body, 'bold');
        doc.setFontSize(7.25);
        doc.setTextColor(...C.accent);
        doc.text(heading.toUpperCase(), colX, cy);
        cy += v(0.115);

        doc.setFont(FONT.body, 'normal');
        doc.setFontSize(7.65);
        items.forEach((item) => {
            doc.splitTextToSize(item, colW - BULLET_HANG).forEach((line, li) => {
                if (li === 0) {
                    doc.setTextColor(...C.accent);
                    doc.text('\u2013', colX, cy);
                }
                doc.setTextColor(...C.charcoal);
                doc.text(line, colX + BULLET_HANG, cy);
                cy += LH.compact;
            });
            cy += v(0.03);
        });
    };

    drawCol('Education', education, CONTENT_X);
    const rightX = CONTENT_X + colW + gutter;
    doc.setDrawColor(...C.rule);
    doc.setLineWidth(0.005);
    doc.line(CONTENT_X + colW + gutter / 2, y - v(0.05), CONTENT_X + colW + gutter / 2, y + blockH - v(0.06));
    drawCol('Certifications', certifications, rightX);

    return y + blockH + rhythm.after;
}

/** @param {import('jspdf').jsPDF} doc */
function drawTechnologyFootprint(doc, footprintText, y) {
    const LH = lineHeights();
    const rhythm = sectionRhythm();
    if (!footprintText) return y;

    // Split "Category: items." sentences into scannable categorized rows
    const rows = footprintText
        .split(/\.\s+(?=[A-Z][A-Za-z/& ]+:)/)
        .map((segment) => segment.replace(/\.$/, '').trim())
        .filter(Boolean)
        .map((segment) => {
            const idx = segment.indexOf(':');
            if (idx === -1) return { label: '', text: segment };
            return {
                label: segment.slice(0, idx + 1),
                text: segment.slice(idx + 1).trim(),
            };
        });

    const labelColW = 1.08;
    const textColW = CONTENT_W - labelColW;

    const measureRows = () => {
        doc.setFont(FONT.body, 'normal');
        return rows.reduce((sum, row) => {
            const lines = measureLines(doc, row.text, row.label ? textColW : CONTENT_W, 7.45);
            return sum + lines * LH.compact + v(0.032);
        }, 0);
    };

    y = ensureSpace(doc, y, sectionHeadingHeight() + Math.min(measureRows(), v(0.45)));
    y = sectionHeading(doc, 'Technology Footprint', y);

    rows.forEach((row) => {
        doc.setFont(FONT.body, 'normal');
        const lines = doc.splitTextToSize(row.text, row.label ? textColW : CONTENT_W);
        const need = lines.length * LH.compact + v(0.032);
        y = ensureSpace(doc, y, need);

        if (row.label) {
            doc.setFont(FONT.body, 'bold');
            doc.setFontSize(7.35);
            doc.setTextColor(...C.charcoal);
            doc.text(row.label, CONTENT_X, y);
        }

        doc.setFont(FONT.body, 'normal');
        doc.setFontSize(7.45);
        doc.setTextColor(...C.muted);
        const x = row.label ? CONTENT_X + labelColW : CONTENT_X;
        lines.forEach((line) => {
            doc.text(line, x, y);
            y += LH.compact;
        });
        y += v(0.032);
    });

    return y + rhythm.after;
}

/** @param {import('jspdf').jsPDF} doc */
function drawFooter(doc, pageNum, totalPages) {
    drawRule(doc, FOOTER_RULE_Y, CONTENT_W, 0.55);
    const footerY = FOOTER_RULE_Y + 0.14;
    doc.setFont(FONT.body, 'normal');
    doc.setFontSize(7);

    const nameText = 'Sivachandar Bagavathiappan';
    doc.setTextColor(...C.muted);
    doc.text(nameText, CONTENT_X, footerY);

    const sep = '  \u00b7  ';
    const xAfterName = CONTENT_X + doc.getTextWidth(nameText);
    doc.setTextColor(...C.faint);
    doc.text(sep, xAfterName, footerY);

    const siteX = xAfterName + doc.getTextWidth(sep);
    doc.setTextColor(...C.accent);
    doc.textWithLink('sivachandar.com', siteX, footerY, { url: 'https://www.sivachandar.com/' });

    doc.setTextColor(...C.muted);
    doc.text(`Page ${pageNum} of ${totalPages}`, TEXT_RIGHT, footerY, { align: 'right' });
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
                bullets: [...role.bullets, ...next.bullets],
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

    if (pdfData.roles.length > 0) {
        const firstRoleMin = sectionHeadingHeight() + measureRoleBlock(doc, pdfData.roles[0], 1);
        y = ensureSpace(doc, y, firstRoleMin);
    }
    y = sectionHeading(doc, 'Professional Experience', y);
    let exp = drawExperienceFlow(doc, pdfData.roles, y, 0, 0);

    while (!exp.complete) {
        y = sectionHeading(doc, 'Professional Experience (continued)', newBodyPage(doc));
        exp = drawExperienceFlow(doc, pdfData.roles, y, exp.roleIndex, exp.bulletIndex);
    }

    y = exp.y + rhythm.before;
    if (pdfData.achievements.length > 0) {
        const firstAchLines = measureLines(doc, pdfData.achievements[0], BULLET_TEXT_W, bulletFontSize());
        const firstAchNeed = sectionHeadingHeight() + firstAchLines * lineHeights().bullet + rhythm.bulletGap;
        y = ensureSpace(doc, y, firstAchNeed);
        y = sectionHeading(doc, 'Selected Achievements', y);
        y = drawBulletList(doc, pdfData.achievements, y);
    }

    y += rhythm.before;
    y = drawEducationAndCerts(
        doc,
        pdfData.education ?? [],
        pdfData.certifications ?? [],
        y
    );

    y += rhythm.before;
    y = drawTechnologyFootprint(doc, pdfData.technologyFootprint ?? '', y);

    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p += 1) {
        doc.setPage(p);
        drawRunningHead(doc, p);
        drawFooter(doc, p, totalPages);
    }

    return { pages: totalPages, endY: y };
}

export async function buildExecutiveResumePdf(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm');
    const TARGET_PAGE2_MIN = 8.5;
    const TARGET_PAGE2_MAX = 9.85;

    let low = 0.84;
    let high = 1.18;
    let bestDoc = null;
    let bestDiff = Infinity;

    // Sample across density range to hit exact 2 pages with balanced Page 2 fill
    for (let step = 0; step <= 14; step += 1) {
        const scale = low + ((high - low) * step) / 14;
        const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });
        const { pages, endY } = renderExecutiveResume(doc, data, scale);

        if (pages === 2) {
            const targetMid = (TARGET_PAGE2_MIN + TARGET_PAGE2_MAX) / 2;
            const inRange = endY >= TARGET_PAGE2_MIN && endY <= TARGET_PAGE2_MAX;
            const diff = inRange ? Math.abs(endY - targetMid) * 0.25 : Math.abs(endY - targetMid) + 2;
            if (diff < bestDiff) {
                bestDiff = diff;
                bestDoc = doc;
            }
        } else if (!bestDoc && pages <= 2) {
            bestDoc = doc;
        }
    }

    if (!bestDoc) {
        const fallback = new jsPDF({ unit: 'in', format: 'letter', compress: true });
        renderExecutiveResume(fallback, data, 0.92);
        bestDoc = fallback;
    }

    return bestDoc.output('arraybuffer');
}

export async function downloadExecutiveResume(data) {
    const bytes = await buildExecutiveResumePdf(data);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = RESUME_FILE_NAME;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    return { url, fileName: RESUME_FILE_NAME };
}
