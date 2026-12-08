const FILE_NAME = 'Sivachandar_Bagavathiappan_Resume.pdf';
const MARGIN = 0.58;
const PAGE_W = 8.5;
const PAGE_H = 11;
const CONTENT_X = MARGIN;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TEXT_X = CONTENT_X;
const TEXT_W = CONTENT_W;
const TEXT_RIGHT = TEXT_X + TEXT_W;
const BODY_TEXT_X = CONTENT_X;
const BODY_TEXT_W = CONTENT_W;
const PANEL_ACCENT_W = 0.045;
const INSET_L = 0.14;
const INSET_R = 0.08;
const PANEL_TEXT_X = CONTENT_X + INSET_L;
const PANEL_TEXT_W = CONTENT_W - INSET_L - INSET_R;
const BULLET_INDENT = 0.13;
const CHROME_H = 0.12;
const BODY_TOP_P1 = CHROME_H + 0.14;
const BODY_TOP_CONT = BODY_TOP_P1;
const FOOTER_Y = PAGE_H - 0.4;
const BODY_BOTTOM = FOOTER_Y - 0.2;
const SECTION_GAP = 0.08;
const PANEL_PAD_Y = 0.11;
const BANNER_COL_GAP = 0.1;

const COLORS = {
    navy: [19, 32, 72],
    navySoft: [32, 44, 82],
    slate: [38, 48, 68],
    accent: [168, 132, 82],
    accentLight: [230, 218, 198],
    pearl: [250, 248, 244],
    pearlDeep: [242, 238, 232],
    body: [34, 34, 38],
    muted: [98, 98, 104],
    rule: [210, 210, 214],
};

const LEFT_COL_W = CONTENT_W * 0.52;
const RIGHT_COL_W = CONTENT_W * 0.44;
const CONTACT_LABEL_W = 0.56;
const CONTACT_PAD = 0.12;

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
function wrapBullet(doc, text, y, lineHeight = 0.117) {
    const textX = TEXT_X + BULLET_INDENT;
    const textW = TEXT_W - BULLET_INDENT;
    const lines = doc.splitTextToSize(text, textW);
    lines.forEach((line, index) => {
        if (index === 0) {
            doc.setFillColor(...COLORS.accent);
            doc.circle(TEXT_X + 0.035, y - 0.028, 0.016, 'F');
        }
        doc.text(line, textX, y);
        y += lineHeight;
    });
    return y;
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
        doc.text('Sivachandar Bagavathiappan', BODY_TEXT_X, 0.078);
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
    y += 0.04;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(label.toUpperCase(), TEXT_X, y);
    const ruleY = y + 0.06;
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.035);
    doc.line(TEXT_X, ruleY, TEXT_X + 0.95, ruleY);
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.008);
    doc.line(TEXT_X + 1.0, ruleY, TEXT_RIGHT, ruleY);
    return y + 0.2;
}

/** @param {import('jspdf').jsPDF} doc */
function drawTintedPanel(doc, x, y, w, h) {
    doc.setFillColor(...COLORS.pearl);
    doc.rect(x, y, w, h, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(x, y, PANEL_ACCENT_W, h, 'F');
    doc.setDrawColor(...COLORS.accentLight);
    doc.setLineWidth(0.01);
    doc.rect(x, y, w, h, 'S');
}

/** @param {import('jspdf').jsPDF} doc */
function drawContactLine(doc, label, value, x, y, width, url) {
    const rowH = 0.148;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(...COLORS.muted);
    doc.text(`${label}`, x, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.body);
    const valueX = x + CONTACT_LABEL_W;
    const lines = doc.splitTextToSize(value, width - CONTACT_LABEL_W - 0.04);
    const display = lines[0] ?? '';
    if (url) {
        doc.textWithLink(display, valueX, y, { url });
    } else {
        doc.text(display, valueX, y);
    }
    return y + rowH;
}

/** @param {import('jspdf').jsPDF} doc */
function measureTextBlockHeight(doc, text, width, fontSize, lineHeight) {
    doc.setFontSize(fontSize);
    return doc.splitTextToSize(text, width).length * lineHeight;
}

/** @param {import('jspdf').jsPDF} doc */
function measureColumnBlock(doc, col, colW) {
    const itemW = colW - 0.12;
    let h = 0.24;
    doc.setFontSize(7.45);
    col.items.forEach((item) => {
        h += doc.splitTextToSize(item, itemW).length * 0.108 + 0.02;
    });
    return h;
}

/** @param {import('jspdf').jsPDF} doc */
function drawExecutiveBanner(doc, data) {
    const top = BODY_TOP_P1;
    const leftX = PANEL_TEXT_X;
    const leftTextW = CONTENT_X + LEFT_COL_W - leftX - BANNER_COL_GAP;
    const panelW = RIGHT_COL_W;
    const panelX = TEXT_RIGHT - panelW;

    const leftBlockH =
        0.22 +
        0.24 +
        0.17 +
        measureTextBlockHeight(doc, data.secondaryTitle, leftTextW, 8.5, 0.112) +
        0.045 +
        measureTextBlockHeight(doc, data.tagline, leftTextW, 7.15, 0.1) +
        0.035 +
        measureTextBlockHeight(doc, data.expertiseLine ?? '', leftTextW, 7.15, 0.1);

    const { email, phone, linkedIn, website, location } = data.contact;
    const contactRows = [
        ['Location', location, null],
        ['Email', email, email ? `mailto:${email}` : null],
        ['Phone', phone, phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : null],
        ['LinkedIn', 'linkedin.com/in/sivachandarb', linkedIn],
        ['Web', 'sivachandar.com', website],
    ].filter((row) => row[1]);

    const panelRowH = 0.148;
    const panelInnerH = contactRows.length * panelRowH + CONTACT_PAD;
    const bannerH = Math.max(leftBlockH + 0.14, panelInnerH + 0.22);
    const panelTop = top + (bannerH - panelInnerH) / 2;

    drawTintedPanel(doc, CONTENT_X, top, CONTENT_W, bannerH);

    doc.setFillColor(255, 255, 255);
    doc.rect(panelX, panelTop, panelW, panelInnerH, 'F');
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.rect(panelX, panelTop, panelW, panelInnerH);

    let leftY = top + 0.22;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(data.name, leftX, leftY);
    leftY += 0.24;

    doc.setFontSize(9.75);
    doc.setTextColor(...COLORS.accent);
    doc.text(data.primaryTitle, leftX, leftY);
    leftY += 0.17;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.slate);
    leftY = wrapText(doc, data.secondaryTitle, leftX, leftY, leftTextW, 0.112);
    leftY += 0.045;

    doc.setFontSize(7.15);
    doc.setTextColor(...COLORS.muted);
    leftY = wrapText(doc, data.tagline, leftX, leftY, leftTextW, 0.1);
    leftY += 0.035;
    if (data.expertiseLine) {
        wrapText(doc, data.expertiseLine, leftX, leftY, leftTextW, 0.1);
    }

    let contactY = panelTop + CONTACT_PAD / 2;
    const innerW = panelW - CONTACT_PAD * 2;
    contactRows.forEach(([label, value, url]) => {
        contactY = drawContactLine(
            doc,
            label,
            value,
            panelX + CONTACT_PAD,
            contactY,
            innerW,
            url
        );
    });

    const stripY = top + bannerH + 0.09;
    const stripH = 0.34;
    const highlights = data.headerHighlights ?? [];
    const colW = CONTENT_W / Math.max(highlights.length, 1);

    doc.setFillColor(...COLORS.navySoft);
    doc.rect(CONTENT_X, stripY, CONTENT_W, stripH, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(CONTENT_X, stripY, CONTENT_W, 0.018, 'F');

    highlights.forEach((item, index) => {
        const cx = CONTENT_X + index * colW + colW / 2;
        if (index > 0) {
            doc.setDrawColor(255, 255, 255);
            doc.setLineWidth(0.005);
            doc.line(CONTENT_X + index * colW, stripY + 0.06, CONTENT_X + index * colW, stripY + stripH - 0.05);
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(255, 255, 255);
        doc.text(item.value, cx, stripY + 0.13, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.15);
        doc.setTextColor(...COLORS.accentLight);
        const labelLines = doc.splitTextToSize(item.label.toUpperCase(), colW - 0.12);
        doc.text(labelLines[0] ?? '', cx, stripY + 0.24, { align: 'center' });
    });

    return stripY + stripH + SECTION_GAP + 0.03;
}

/** @param {import('jspdf').jsPDF} doc */
function drawExecutiveSummary(doc, text, y) {
    y = sectionTitle(doc, 'Executive Summary', y);
    const lineH = 0.121;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    const lines = doc.splitTextToSize(text, PANEL_TEXT_W);
    const blockH = lines.length * lineH + PANEL_PAD_Y * 2;
    drawTintedPanel(doc, CONTENT_X, y, CONTENT_W, blockH);
    doc.setTextColor(...COLORS.body);
    let ty = y + PANEL_PAD_Y + 0.02;
    lines.forEach((line) => {
        doc.text(line, PANEL_TEXT_X, ty);
        ty += lineH;
    });
    return y + blockH + SECTION_GAP;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    y = sectionTitle(doc, 'Core Competencies', y);
    const colW = PANEL_TEXT_W / columns.length;
    const itemW = colW - 0.12;
    const panelY = y;
    const startY = panelY + PANEL_PAD_Y;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.45);
    const colContentH = Math.max(...columns.map((col) => measureColumnBlock(doc, col, colW)));
    drawTintedPanel(doc, CONTENT_X, panelY, CONTENT_W, colContentH + PANEL_PAD_Y * 2);

    const colBottoms = [];
    columns.forEach((col, index) => {
        const colX = PANEL_TEXT_X + index * colW;
        let cy = startY;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.65);
        doc.setTextColor(...COLORS.navy);
        doc.text(col.title.toUpperCase(), colX, cy);
        cy += 0.12;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.45);
        doc.setTextColor(...COLORS.body);
        col.items.forEach((item) => {
            const lines = doc.splitTextToSize(item, itemW);
            lines.forEach((line, li) => {
                if (li === 0) {
                    doc.setFillColor(...COLORS.accent);
                    doc.circle(colX + 0.02, cy - 0.024, 0.012, 'F');
                }
                doc.text(line, colX + 0.1, cy);
                cy += 0.108;
            });
            cy += 0.02;
        });
        colBottoms.push(cy);
    });

    return Math.max(...colBottoms) + SECTION_GAP + 0.02;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRoleMeta(doc, role, y) {
    const dateW = 1.28;
    const metaLineH = 0.102;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.25);
    doc.setTextColor(...COLORS.accent);
    doc.text(role.dates, TEXT_RIGHT, y, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.muted);
    const meta = `${role.org}  ·  ${role.location}`;
    const metaLines = doc.splitTextToSize(meta, BODY_TEXT_W - dateW - 0.08);
    metaLines.forEach((line, index) => {
        doc.text(line, BODY_TEXT_X, y + index * metaLineH);
    });
    return y + metaLineH * metaLines.length + 0.02;
}

/** @param {import('jspdf').jsPDF} doc */
function measureExperienceRoleBlock(doc, role, bulletCount) {
    doc.setFontSize(9);
    const titleLines = doc.splitTextToSize(role.title, TEXT_W).length;
    let h = titleLines * 0.118 + 0.115 + 0.04;
    doc.setFontSize(8.3);
    const count = Math.min(bulletCount, role.bullets.length);
    for (let i = 0; i < count; i += 1) {
        h +=
            doc.splitTextToSize(role.bullets[i], TEXT_W - BULLET_INDENT).length * 0.117 +
            0.01;
    }
    return h;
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

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(...COLORS.navy);
            y = wrapText(doc, role.title, TEXT_X, y, TEXT_W, 0.118);
            y = drawRoleMeta(doc, role, y + 0.01);
        } else {
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(7.35);
            doc.setTextColor(...COLORS.muted);
            y = wrapText(doc, `${role.org} (continued)`, TEXT_X, y, TEXT_W, 0.102);
            y += 0.02;
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.3);
        doc.setTextColor(...COLORS.body);

        while (bulletIndex < role.bullets.length) {
            if (y > BODY_BOTTOM - 0.05) {
                return { y, roleIndex, bulletIndex, complete: false };
            }
            y = wrapBullet(doc, role.bullets[bulletIndex], y);
            y += 0.01;
            bulletIndex += 1;
        }

        const hasMoreRoles = roleIndex < roles.length - 1;
        if (hasMoreRoles) {
            doc.setDrawColor(...COLORS.rule);
            doc.setLineWidth(0.006);
            doc.line(TEXT_X, y + 0.03, TEXT_RIGHT, y + 0.03);
            y += 0.07;
        }

        roleIndex += 1;
        bulletIndex = 0;
    }

    return { y, roleIndex, bulletIndex: 0, complete: roleIndex >= roles.length };
}

/** @param {import('jspdf').jsPDF} doc */
function drawFooterDynamic(doc, pageNum, totalPages) {
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.014);
    doc.line(TEXT_X, FOOTER_Y - 0.11, TEXT_X + 0.35, FOOTER_Y - 0.11);
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.008);
    doc.line(TEXT_X + 0.38, FOOTER_Y - 0.11, TEXT_RIGHT, FOOTER_Y - 0.11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.25);
    doc.setTextColor(...COLORS.muted);
    doc.text('Sivachandar Bagavathiappan  ·  sivachandar.com', TEXT_X, FOOTER_Y);
    doc.text(`Page ${pageNum} of ${totalPages}`, TEXT_RIGHT, FOOTER_Y, { align: 'right' });
}

/** @param {import('jspdf').jsPDF} doc */
function startContinuationPage(doc) {
    doc.addPage();
    const pageNum = doc.getNumberOfPages();
    drawPageChrome(doc, pageNum);
    return BODY_TOP_CONT;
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

    y = sectionTitle(doc, 'Professional Experience', y);
    let experience = drawExperienceFlow(doc, data.roles, y, 0, 0);

    while (!experience.complete) {
        y = startContinuationPage(doc);
        y = sectionTitle(doc, 'Professional Experience (continued)', y);
        experience = drawExperienceFlow(
            doc,
            data.roles,
            y,
            experience.roleIndex,
            experience.bulletIndex
        );
    }

    y = experience.y + 0.06;

    if (y > BODY_BOTTOM - 0.32) {
        y = startContinuationPage(doc);
    }

    if (y < BODY_BOTTOM - 0.92) {
        y = drawCompetencies(doc, data.competencyColumns, y);
    }

    if (y < BODY_BOTTOM - 0.68) {
        y = sectionTitle(doc, 'Selected Achievements', y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.25);
        doc.setTextColor(...COLORS.body);
        data.achievements.slice(0, 5).forEach((item) => {
            if (y > BODY_BOTTOM - 0.08) return;
            y = wrapBullet(doc, item, y);
        });
        y += 0.03;
    }

    if (y < BODY_BOTTOM - 0.48) {
        y = sectionTitle(doc, 'Education & Certifications', y);
        doc.setFontSize(8.25);
        doc.setTextColor(...COLORS.body);
        data.education.forEach((line) => {
            if (y > BODY_BOTTOM - 0.06) return;
            y = wrapBullet(doc, line, y);
        });
        data.certifications.forEach((line) => {
            if (y > BODY_BOTTOM - 0.06) return;
            y = wrapBullet(doc, line, y);
        });
        y += 0.02;
    }

    if (y < BODY_BOTTOM - 0.26) {
        y = sectionTitle(doc, 'Technology Footprint', y);
        doc.setFontSize(7.75);
        doc.setTextColor(...COLORS.muted);
        wrapText(doc, data.technologyFootprint, TEXT_X, y, TEXT_W, 0.106);
    }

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