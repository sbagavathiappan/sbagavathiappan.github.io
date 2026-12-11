const FILE_NAME = 'Sivachandar_Bagavathiappan_Resume.pdf';
const MARGIN = 0.55;
const PAGE_W = 8.5;
const PAGE_H = 11;
const CONTENT_X = MARGIN;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TEXT_RIGHT = CONTENT_X + CONTENT_W;

const PANEL_ACCENT_W = 0.04;
/** Shared left edge for body copy (panels + experience) so columns line up visually */
const CONTENT_TEXT_X = CONTENT_X + PANEL_ACCENT_W + 0.085;
const CONTENT_TEXT_W = TEXT_RIGHT - CONTENT_TEXT_X;
const BULLET_GAP = 0.11;
const BULLET_TEXT_X = CONTENT_TEXT_X + BULLET_GAP;
const BULLET_TEXT_W = TEXT_RIGHT - BULLET_TEXT_X;

const DATE_COL_W = 1.34;
const TITLE_TEXT_W = CONTENT_TEXT_W - DATE_COL_W - 0.08;

const CHROME_H = 0.12;
const BODY_TOP = CHROME_H + 0.14;
const FOOTER_Y = PAGE_H - 0.38;
const BODY_BOTTOM = FOOTER_Y - 0.18;

const SECTION_GAP = 0.09;
const PANEL_PAD_Y = 0.1;
const BANNER_COL_GAP = 0.12;
const CONTACT_LABEL_W = 0.54;
const CONTACT_PAD = 0.11;
const CONTACT_ROW_H = 0.142;
const COL_GUTTER = 0.11;

const COLORS = {
    navy: [19, 32, 72],
    navySoft: [32, 44, 82],
    slate: [38, 48, 68],
    accent: [168, 132, 82],
    accentLight: [230, 218, 198],
    pearl: [250, 248, 244],
    body: [34, 34, 38],
    muted: [98, 98, 104],
    rule: [210, 210, 214],
};

const LH = {
    title: 0.116,
    body: 0.114,
    bullet: 0.112,
    meta: 0.1,
    tight: 0.106,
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
function drawBulletLine(doc, text, x, y, textWidth, lineHeight = LH.bullet) {
    const lines = doc.splitTextToSize(text, textWidth);
    lines.forEach((line, index) => {
        if (index === 0) {
            doc.setFillColor(...COLORS.accent);
            doc.circle(x - 0.075, y - 0.026, 0.014, 'F');
        }
        doc.text(line, x, y);
        y += lineHeight;
    });
    return y;
}

/** @param {import('jspdf').jsPDF} doc */
function wrapBullet(doc, text, y) {
    return drawBulletLine(doc, text, BULLET_TEXT_X, y, BULLET_TEXT_W);
}

/** @param {import('jspdf').jsPDF} doc */
function drawPageChrome(doc, pageNum) {
    doc.setFillColor(...COLORS.navy);
    doc.rect(0, 0, PAGE_W, CHROME_H - 0.02, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(0, CHROME_H - 0.02, PAGE_W, 0.02, 'F');

    if (pageNum > 1) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        doc.text('Sivachandar Bagavathiappan', CONTENT_TEXT_X, 0.078);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.text('Resume', TEXT_RIGHT, 0.075, { align: 'right' });
        doc.setFontSize(6.65);
        doc.setTextColor(...COLORS.accentLight);
        doc.text('Senior Technology Executive', TEXT_RIGHT, 0.102, { align: 'right' });
    }
}

/** @param {import('jspdf').jsPDF} doc */
function sectionTitle(doc, label, y) {
    y += 0.03;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(label.toUpperCase(), CONTENT_X, y);
    const ruleY = y + 0.055;
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.032);
    doc.line(CONTENT_X, ruleY, CONTENT_X + 0.92, ruleY);
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.008);
    doc.line(CONTENT_X + 0.97, ruleY, TEXT_RIGHT, ruleY);
    return y + 0.19;
}

/** @param {import('jspdf').jsPDF} doc */
function drawTintedPanel(doc, y, h) {
    doc.setFillColor(...COLORS.pearl);
    doc.rect(CONTENT_X, y, CONTENT_W, h, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(CONTENT_X, y, PANEL_ACCENT_W, h, 'F');
    doc.setDrawColor(...COLORS.accentLight);
    doc.setLineWidth(0.01);
    doc.rect(CONTENT_X, y, CONTENT_W, h, 'S');
}

/** @param {import('jspdf').jsPDF} doc */
function drawContactLine(doc, label, value, x, y, width, url) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.15);
    doc.setTextColor(...COLORS.muted);
    doc.text(label, x, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLORS.body);
    const valueX = x + CONTACT_LABEL_W;
    const valueMaxW = width - CONTACT_LABEL_W;
    const lines = doc.splitTextToSize(value, valueMaxW);
    const display = lines[0] ?? '';
    if (url) {
        doc.textWithLink(display, valueX, y, { url });
    } else {
        doc.text(display, valueX, y);
    }
    return y + CONTACT_ROW_H;
}

/** @param {import('jspdf').jsPDF} doc */
function measureTextBlockHeight(doc, text, width, fontSize, lineHeight) {
    doc.setFontSize(fontSize);
    return doc.splitTextToSize(text, width).length * lineHeight;
}

/** @param {import('jspdf').jsPDF} doc */
function competencyLayout(doc, columns) {
    const n = columns.length;
    const gutters = COL_GUTTER * Math.max(n - 1, 0);
    const colW = (CONTENT_TEXT_W - gutters) / n;
    const itemW = colW - BULLET_GAP;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    const heights = columns.map((col) => {
        let h = 0.11;
        col.items.forEach((item) => {
            h += doc.splitTextToSize(item, itemW).length * LH.tight + 0.016;
        });
        return h;
    });
    return { colW, itemW, heights, panelH: Math.max(...heights) + PANEL_PAD_Y * 2 };
}

/** @param {import('jspdf').jsPDF} doc */
function drawExecutiveBanner(doc, data) {
    const top = BODY_TOP;
    const leftX = CONTENT_TEXT_X;
    const panelW = CONTENT_W * 0.44;
    const panelX = TEXT_RIGHT - panelW;
    const leftTextW = panelX - BANNER_COL_GAP - leftX;

    const leftBlockH =
        0.21 +
        0.23 +
        0.16 +
        measureTextBlockHeight(doc, data.secondaryTitle, leftTextW, 8.35, LH.title) +
        0.04 +
        measureTextBlockHeight(doc, data.tagline, leftTextW, 7.05, LH.tight) +
        0.03 +
        measureTextBlockHeight(doc, data.expertiseLine ?? '', leftTextW, 7.05, LH.tight);

    const { email, phone, linkedIn, website, location } = data.contact;
    const contactRows = [
        ['Location', location, null],
        ['Email', email, email ? `mailto:${email}` : null],
        ['Phone', phone, phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : null],
        ['LinkedIn', 'linkedin.com/in/sivachandarb', linkedIn],
        ['Web', 'sivachandar.com', website],
    ].filter((row) => row[1]);

    const panelInnerH = contactRows.length * CONTACT_ROW_H + CONTACT_PAD;
    const bannerH = Math.max(leftBlockH + 0.12, panelInnerH + 0.2);
    const panelTop = top + (bannerH - panelInnerH) / 2;

    drawTintedPanel(doc, top, bannerH);

    doc.setFillColor(255, 255, 255);
    doc.rect(panelX, panelTop, panelW, panelInnerH, 'F');
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.rect(panelX, panelTop, panelW, panelInnerH);

    let leftY = top + 0.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...COLORS.navy);
    doc.text(data.name, leftX, leftY);
    leftY += 0.23;

    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.accent);
    doc.text(data.primaryTitle, leftX, leftY);
    leftY += 0.16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.35);
    doc.setTextColor(...COLORS.slate);
    leftY = wrapText(doc, data.secondaryTitle, leftX, leftY, leftTextW, LH.title);
    leftY += 0.04;

    doc.setFontSize(7.05);
    doc.setTextColor(...COLORS.muted);
    leftY = wrapText(doc, data.tagline, leftX, leftY, leftTextW, LH.tight);
    leftY += 0.03;
    if (data.expertiseLine) {
        wrapText(doc, data.expertiseLine, leftX, leftY, leftTextW, LH.tight);
    }

    let contactY = panelTop + CONTACT_PAD / 2;
    const innerW = panelW - CONTACT_PAD * 2;
    contactRows.forEach(([label, value, url]) => {
        contactY = drawContactLine(doc, label, value, panelX + CONTACT_PAD, contactY, innerW, url);
    });

    const stripY = top + bannerH + 0.08;
    const stripH = 0.33;
    const highlights = data.headerHighlights ?? [];
    const colW = CONTENT_W / Math.max(highlights.length, 1);

    doc.setFillColor(...COLORS.navySoft);
    doc.rect(CONTENT_X, stripY, CONTENT_W, stripH, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(CONTENT_X, stripY, CONTENT_W, 0.016, 'F');

    highlights.forEach((item, index) => {
        const cx = CONTENT_X + index * colW + colW / 2;
        if (index > 0) {
            doc.setDrawColor(255, 255, 255);
            doc.setLineWidth(0.005);
            doc.line(CONTENT_X + index * colW, stripY + 0.055, CONTENT_X + index * colW, stripY + stripH - 0.05);
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.35);
        doc.setTextColor(255, 255, 255);
        doc.text(item.value, cx, stripY + 0.125, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.1);
        doc.setTextColor(...COLORS.accentLight);
        const labelLines = doc.splitTextToSize(item.label.toUpperCase(), colW - 0.14);
        doc.text(labelLines[0] ?? '', cx, stripY + 0.23, { align: 'center' });
    });

    return stripY + stripH + SECTION_GAP;
}

/** @param {import('jspdf').jsPDF} doc */
function drawExecutiveSummary(doc, text, y) {
    y = sectionTitle(doc, 'Executive Summary', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.55);
    const lines = doc.splitTextToSize(text, CONTENT_TEXT_W);
    const blockH = lines.length * LH.body + PANEL_PAD_Y * 2;
    const panelY = y;
    drawTintedPanel(doc, panelY, blockH);
    doc.setTextColor(...COLORS.body);
    let ty = panelY + PANEL_PAD_Y + 0.015;
    lines.forEach((line) => {
        doc.text(line, CONTENT_TEXT_X, ty);
        ty += LH.body;
    });
    return panelY + blockH + SECTION_GAP;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    y = sectionTitle(doc, 'Core Competencies', y);
    const { colW, itemW, panelH } = competencyLayout(doc, columns);
    const panelY = y;
    drawTintedPanel(doc, panelY, panelH);
    const startY = panelY + PANEL_PAD_Y;

    columns.forEach((col, index) => {
        const colX = CONTENT_TEXT_X + index * (colW + COL_GUTTER);
        let cy = startY;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.55);
        doc.setTextColor(...COLORS.navy);
        const titleLines = doc.splitTextToSize(col.title.toUpperCase(), colW);
        titleLines.forEach((line) => {
            doc.text(line, colX, cy);
            cy += 0.1;
        });
        cy += 0.04;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        doc.setTextColor(...COLORS.body);
        col.items.forEach((item) => {
            cy = drawBulletLine(doc, item, colX + BULLET_GAP, cy, itemW, LH.tight) + 0.016;
        });
    });

    return panelY + panelH + SECTION_GAP;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRoleHeader(doc, role, y) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.95);
    doc.setTextColor(...COLORS.navy);
    const titleLines = doc.splitTextToSize(role.title, TITLE_TEXT_W);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.accent);
    doc.text(role.dates, TEXT_RIGHT, y, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.95);
    doc.setTextColor(...COLORS.navy);
    titleLines.forEach((line, index) => {
        doc.text(line, CONTENT_TEXT_X, y + index * LH.title);
    });
    y += titleLines.length * LH.title + 0.035;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.35);
    doc.setTextColor(...COLORS.muted);
    const meta = `${role.org}  ·  ${role.location}`;
    y = wrapText(doc, meta, CONTENT_TEXT_X, y, CONTENT_TEXT_W, LH.meta);
    return y + 0.02;
}

/** @param {import('jspdf').jsPDF} doc */
function measureExperienceRoleBlock(doc, role, bulletCount) {
    doc.setFontSize(8.95);
    const titleLines = doc.splitTextToSize(role.title, TITLE_TEXT_W).length;
    let h = titleLines * LH.title + 0.035 + 0.02;
    doc.setFontSize(7.35);
    h += doc.splitTextToSize(`${role.org}  ·  ${role.location}`, CONTENT_TEXT_W).length * LH.meta;
    doc.setFontSize(8.25);
    const count = Math.min(bulletCount, role.bullets.length);
    for (let i = 0; i < count; i += 1) {
        h += doc.splitTextToSize(role.bullets[i], BULLET_TEXT_W).length * LH.bullet + 0.012;
    }
    return h;
}

/** @param {import('jspdf').jsPDF} doc */
function startContinuationPage(doc, sectionLabel) {
    doc.addPage();
    const pageNum = doc.getNumberOfPages();
    drawPageChrome(doc, pageNum);
    return sectionLabel ? sectionTitle(doc, sectionLabel, BODY_TOP) : BODY_TOP;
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
        const isContinuation = bulletIndex > 0;

        if (!isContinuation) {
            const need = measureExperienceRoleBlock(doc, role, 1);
            if (y + need > BODY_BOTTOM) break;

            y = drawRoleHeader(doc, role, y);
        } else {
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(7.25);
            doc.setTextColor(...COLORS.muted);
            y = wrapText(
                doc,
                `${role.org} — ${role.title} (continued)`,
                CONTENT_TEXT_X,
                y,
                CONTENT_TEXT_W,
                LH.meta
            );
            y += 0.025;
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.25);
        doc.setTextColor(...COLORS.body);

        while (bulletIndex < role.bullets.length) {
            const bulletH =
                doc.splitTextToSize(role.bullets[bulletIndex], BULLET_TEXT_W).length * LH.bullet + 0.02;
            if (y + bulletH > BODY_BOTTOM) {
                return { y, roleIndex, bulletIndex, complete: false };
            }
            y = wrapBullet(doc, role.bullets[bulletIndex], y);
            y += 0.012;
            bulletIndex += 1;
        }

        if (roleIndex < roles.length - 1) {
            doc.setDrawColor(...COLORS.rule);
            doc.setLineWidth(0.006);
            doc.line(CONTENT_TEXT_X, y + 0.028, TEXT_RIGHT, y + 0.028);
            y += 0.065;
        }

        roleIndex += 1;
        bulletIndex = 0;
    }

    return { y, roleIndex, bulletIndex: 0, complete: roleIndex >= roles.length };
}

/** @param {import('jspdf').jsPDF} doc */
function ensureSpace(doc, y, needed, continuationTitle) {
    if (y + needed <= BODY_BOTTOM) return y;
    return startContinuationPage(doc, continuationTitle);
}

/** @param {import('jspdf').jsPDF} doc */
function drawBulletSection(doc, items, y, fontSize = 8.2) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...COLORS.body);
    items.forEach((item) => {
        const lines = doc.splitTextToSize(item, BULLET_TEXT_W).length;
        const need = lines * LH.bullet + 0.02;
        y = ensureSpace(doc, y, need);
        y = wrapBullet(doc, item, y);
        y += 0.01;
    });
    return y;
}

/** @param {import('jspdf').jsPDF} doc */
function drawFooterDynamic(doc, pageNum, totalPages) {
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.014);
    doc.line(CONTENT_X, FOOTER_Y - 0.1, CONTENT_X + 0.34, FOOTER_Y - 0.1);
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.008);
    doc.line(CONTENT_X + 0.37, FOOTER_Y - 0.1, TEXT_RIGHT, FOOTER_Y - 0.1);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.15);
    doc.setTextColor(...COLORS.muted);
    doc.text('Sivachandar Bagavathiappan  ·  sivachandar.com', CONTENT_X, FOOTER_Y);
    doc.text(`Page ${pageNum} of ${totalPages}`, TEXT_RIGHT, FOOTER_Y, { align: 'right' });
}

/** @param {import('jspdf').jsPDF} doc */
export function renderExecutiveResume(doc, data) {
    const summaryText =
        data.executiveSummary.length === 1
            ? data.executiveSummary[0]
            : data.executiveSummary.join(' ');

    drawPageChrome(doc, 1);
    let y = drawExecutiveBanner(doc, data);
    y = drawExecutiveSummary(doc, summaryText, y);
    y = drawCompetencies(doc, data.competencyColumns, y);

    y = sectionTitle(doc, 'Professional Experience', y);
    let experience = drawExperienceFlow(doc, data.roles, y, 0, 0);

    while (!experience.complete) {
        y = startContinuationPage(doc, 'Professional Experience (continued)');
        experience = drawExperienceFlow(
            doc,
            data.roles,
            y,
            experience.roleIndex,
            experience.bulletIndex
        );
    }

    y = experience.y + SECTION_GAP;

    y = ensureSpace(doc, y, 0.45);
    y = sectionTitle(doc, 'Selected Achievements', y);
    y = drawBulletSection(doc, data.achievements.slice(0, 5), y);

    y += 0.02;
    y = ensureSpace(doc, y, 0.35);
    y = sectionTitle(doc, 'Education & Certifications', y);
    y = drawBulletSection(doc, [...data.education, ...data.certifications], y);

    y += 0.02;
    y = ensureSpace(doc, y, 0.3);
    y = sectionTitle(doc, 'Technology Footprint', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.65);
    doc.setTextColor(...COLORS.muted);
    const footLines = doc.splitTextToSize(data.technologyFootprint, CONTENT_TEXT_W);
    footLines.forEach((line) => {
        y = ensureSpace(doc, y, LH.tight);
        doc.text(line, CONTENT_TEXT_X, y);
        y += LH.tight;
    });

    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p += 1) {
        doc.setPage(p);
        drawFooterDynamic(doc, p, totalPages);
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