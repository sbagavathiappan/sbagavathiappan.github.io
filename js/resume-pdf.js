const FILE_NAME = 'Sivachandar_Bagavathiappan_Resume.pdf';
const MARGIN = 0.55;
const PAGE_W = 8.5;
const PAGE_H = 11;
const CONTENT_W = PAGE_W - MARGIN * 2;
const TEXT_X = MARGIN + 0.06;
const TEXT_W = CONTENT_W - 0.12;
const CHROME_H = 0.11;
const FOOTER_Y = PAGE_H - 0.42;
const BODY_BOTTOM = FOOTER_Y - 0.22;

const COLORS = {
    navy: [19, 32, 72],
    slate: [38, 48, 68],
    accent: [168, 132, 82],
    accentLight: [230, 218, 198],
    pearl: [250, 248, 244],
    body: [42, 42, 42],
    muted: [102, 102, 102],
    rule: [218, 218, 218],
};

const LEFT_COL_W = CONTENT_W * 0.53;
const RIGHT_COL_W = CONTENT_W * 0.43;
const GUTTER = CONTENT_W - LEFT_COL_W - RIGHT_COL_W;
const TEXT_RIGHT = TEXT_X + TEXT_W;
const CONTACT_LABEL_W = 0.58;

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
function drawPageChrome(doc, pageNum) {
    doc.setFillColor(...COLORS.navy);
    doc.rect(0, 0, PAGE_W, CHROME_H - 0.02, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(0, CHROME_H - 0.02, PAGE_W, 0.02, 'F');

    if (pageNum > 1) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        doc.text('Sivachandar Bagavathiappan', TEXT_X, 0.075);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...COLORS.accentLight);
        doc.text('Resume', TEXT_RIGHT, 0.075, { align: 'right' });
    }
}

/** @param {import('jspdf').jsPDF} doc */
function sectionTitle(doc, label, y) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.25);
    doc.setTextColor(...COLORS.navy);
    doc.text(label.toUpperCase(), TEXT_X, y);
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.03);
    doc.line(TEXT_X, y + 0.055, TEXT_X + 1.2, y + 0.055);
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.line(TEXT_X + 1.23, y + 0.055, TEXT_RIGHT, y + 0.055);
    return y + 0.22;
}

/** @param {import('jspdf').jsPDF} doc */
function drawContactLine(doc, label, value, x, y, width, url) {
    const rowH = 0.152;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.25);
    doc.setTextColor(...COLORS.muted);
    doc.text(`${label}:`, x, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.35);
    doc.setTextColor(...COLORS.body);
    const valueX = x + CONTACT_LABEL_W;
    const lines = doc.splitTextToSize(value, width - CONTACT_LABEL_W - 0.06);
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
function drawExecutiveBanner(doc, data) {
    const top = MARGIN;
    const leftX = TEXT_X;
    const rightX = MARGIN + LEFT_COL_W + GUTTER;
    const leftTextW = MARGIN + LEFT_COL_W - TEXT_X - 0.12;

    const leftBlockH =
        0.2 +
        0.26 +
        0.18 +
        measureTextBlockHeight(doc, data.secondaryTitle, leftTextW, 8.75, 0.116) +
        0.05 +
        measureTextBlockHeight(doc, data.tagline, leftTextW, 7.35, 0.102) +
        0.04 +
        measureTextBlockHeight(doc, data.expertiseLine ?? '', leftTextW, 7.35, 0.102);

    const { email, phone, linkedIn, website, location } = data.contact;
    const contactRows = [
        ['Location', location, null],
        ['Email', email, email ? `mailto:${email}` : null],
        ['Phone', phone, phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : null],
        ['LinkedIn', 'linkedin.com/in/sivachandarb', linkedIn],
        ['Web', 'sivachandar.com', website],
    ].filter((row) => row[1]);

    const panelRowH = 0.152;
    const panelInnerH = contactRows.length * panelRowH + 0.12;
    const bannerH = Math.max(leftBlockH + 0.12, panelInnerH + 0.2);
    const panelTop = top + (bannerH - panelInnerH) / 2;

    doc.setFillColor(...COLORS.pearl);
    doc.rect(MARGIN, top, CONTENT_W, bannerH, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(MARGIN, top, 0.06, bannerH, 'F');
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.rect(MARGIN, top, CONTENT_W, bannerH);

    doc.setFillColor(255, 255, 255);
    doc.rect(rightX, panelTop, RIGHT_COL_W, panelInnerH, 'F');
    doc.setDrawColor(...COLORS.accentLight);
    doc.setLineWidth(0.012);
    doc.rect(rightX, panelTop, RIGHT_COL_W, panelInnerH);

    let leftY = top + 0.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(21);
    doc.setTextColor(...COLORS.navy);
    doc.text(data.name, leftX, leftY);
    leftY += 0.26;

    doc.setFontSize(10);
    doc.setTextColor(...COLORS.accent);
    doc.text(data.primaryTitle, leftX, leftY);
    leftY += 0.18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.75);
    doc.setTextColor(...COLORS.slate);
    leftY = wrapText(doc, data.secondaryTitle, leftX, leftY, leftTextW, 0.116);
    leftY += 0.05;

    doc.setFontSize(7.35);
    doc.setTextColor(...COLORS.muted);
    leftY = wrapText(doc, data.tagline, leftX, leftY, leftTextW, 0.102);
    leftY += 0.04;
    if (data.expertiseLine) {
        wrapText(doc, data.expertiseLine, leftX, leftY, leftTextW, 0.102);
    }

    let contactY = panelTop + 0.08;
    const pad = 0.1;
    contactRows.forEach(([label, value, url]) => {
        contactY = drawContactLine(doc, label, value, rightX + pad, contactY, RIGHT_COL_W - pad * 2, url);
    });

    const stripY = top + bannerH + 0.1;
    const stripH = 0.36;
    const highlights = data.headerHighlights ?? [];
    const colW = CONTENT_W / Math.max(highlights.length, 1);

    doc.setFillColor(...COLORS.navy);
    doc.rect(MARGIN, stripY, CONTENT_W, stripH, 'F');
    highlights.forEach((item, index) => {
        const cx = MARGIN + index * colW + colW / 2;
        if (index > 0) {
            doc.setDrawColor(255, 255, 255);
            doc.setLineWidth(0.006);
            doc.line(MARGIN + index * colW, stripY + 0.07, MARGIN + index * colW, stripY + stripH - 0.07);
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.75);
        doc.setTextColor(255, 255, 255);
        doc.text(item.value, cx, stripY + 0.14, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.25);
        doc.setTextColor(...COLORS.accentLight);
        const labelLines = doc.splitTextToSize(item.label.toUpperCase(), colW - 0.14);
        doc.text(labelLines[0] ?? '', cx, stripY + 0.26, { align: 'center' });
    });

    return stripY + stripH + 0.1;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    y = sectionTitle(doc, 'Core Competencies', y);
    const colW = TEXT_W / columns.length;
    const startY = y;
    const colBottoms = [];

    columns.forEach((col, index) => {
        const x = TEXT_X + index * colW;
        let cy = startY;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.85);
        doc.setTextColor(...COLORS.slate);
        doc.text(col.title.toUpperCase(), x, cy);
        cy += 0.13;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.65);
        doc.setTextColor(...COLORS.body);
        col.items.forEach((item) => {
            cy = wrapText(doc, `• ${item}`, x, cy, colW - 0.08, 0.11);
        });
        colBottoms.push(cy);
    });

    const blockBottom = Math.max(...colBottoms);
    columns.forEach((_, index) => {
        if (index === 0) return;
        const x = TEXT_X + index * colW;
        doc.setDrawColor(...COLORS.rule);
        doc.setLineWidth(0.006);
        doc.line(x, startY - 0.02, x, blockBottom);
    });

    return blockBottom + 0.06;
}

/** @param {import('jspdf').jsPDF} doc */
function measureExperienceRoleBlock(doc, role, bulletCount) {
    doc.setFontSize(9.1);
    const titleLines = doc.splitTextToSize(role.title, TEXT_W).length;
    doc.setFontSize(7.65);
    const metaLines = doc
        .splitTextToSize(`${role.org} · ${role.location} · ${role.dates}`, TEXT_W).length;
    let h = titleLines * 0.12 + metaLines * 0.105 + 0.04;
    doc.setFontSize(8.35);
    const count = Math.min(bulletCount, role.bullets.length);
    for (let i = 0; i < count; i += 1) {
        h += doc.splitTextToSize(`• ${role.bullets[i]}`, TEXT_W).length * 0.118 + 0.015;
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
            doc.setFontSize(9.1);
            doc.setTextColor(...COLORS.navy);
            y = wrapText(doc, role.title, TEXT_X, y, TEXT_W, 0.12);

            doc.setFont('helvetica', 'italic');
            doc.setFontSize(7.65);
            doc.setTextColor(...COLORS.muted);
            y = wrapText(
                doc,
                `${role.org} · ${role.location} · ${role.dates}`,
                TEXT_X,
                y + 0.01,
                TEXT_W,
                0.105
            );
            y += 0.03;
        } else {
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(7.5);
            doc.setTextColor(...COLORS.muted);
            y = wrapText(doc, `${role.org} (continued)`, TEXT_X, y, TEXT_W, 0.105);
            y += 0.02;
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.35);
        doc.setTextColor(...COLORS.body);

        while (bulletIndex < role.bullets.length) {
            if (y > BODY_BOTTOM - 0.06) {
                return { y, roleIndex, bulletIndex, complete: false };
            }
            y = wrapText(doc, `• ${role.bullets[bulletIndex]}`, TEXT_X, y, TEXT_W, 0.118);
            y += 0.012;
            bulletIndex += 1;
        }

        const hasMoreRoles = roleIndex < roles.length - 1;
        if (hasMoreRoles) {
            doc.setDrawColor(...COLORS.rule);
            doc.setLineWidth(0.006);
            doc.line(TEXT_X, y + 0.025, TEXT_RIGHT, y + 0.025);
            y += 0.075;
        }

        roleIndex += 1;
        bulletIndex = 0;
    }

    return { y, roleIndex, bulletIndex: 0, complete: roleIndex >= roles.length };
}

/** @param {import('jspdf').jsPDF} doc */
function drawFooterDynamic(doc, pageNum, totalPages) {
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.line(TEXT_X, FOOTER_Y - 0.1, TEXT_RIGHT, FOOTER_Y - 0.1);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text('Sivachandar Bagavathiappan | sivachandar.com', TEXT_X, FOOTER_Y);
    doc.text(`Page ${pageNum} of ${totalPages}`, TEXT_RIGHT, FOOTER_Y, { align: 'right' });
}

export async function buildExecutiveResumePdf(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm');
    const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });

    const summaryText =
        data.executiveSummary.length === 1
            ? data.executiveSummary[0]
            : data.executiveSummary.join(' ');

    drawPageChrome(doc, 1);
    let y = drawExecutiveBanner(doc, data);

    y = sectionTitle(doc, 'Executive Summary', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.55);
    doc.setTextColor(...COLORS.body);
    y = wrapText(doc, summaryText, TEXT_X, y, TEXT_W, 0.122);
    y += 0.06;

    y = sectionTitle(doc, 'Professional Experience', y);
    let experience = drawExperienceFlow(doc, data.roles, y, 0, 0);

    while (!experience.complete) {
        doc.addPage();
        drawPageChrome(doc, doc.getNumberOfPages());
        y = MARGIN + 0.02;
        y = sectionTitle(doc, 'Professional Experience (continued)', y);
        experience = drawExperienceFlow(
            doc,
            data.roles,
            y,
            experience.roleIndex,
            experience.bulletIndex
        );
    }

    y = experience.y + 0.05;

    if (y > BODY_BOTTOM - 0.35) {
        doc.addPage();
        drawPageChrome(doc, doc.getNumberOfPages());
        y = MARGIN + 0.02;
    }

    if (y < BODY_BOTTOM - 0.95) {
        y = drawCompetencies(doc, data.competencyColumns, y);
    }

    if (y < BODY_BOTTOM - 0.7) {
        y = sectionTitle(doc, 'Selected Achievements', y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.35);
        doc.setTextColor(...COLORS.body);
        data.achievements.slice(0, 5).forEach((item) => {
            if (y > BODY_BOTTOM - 0.1) return;
            y = wrapText(doc, `• ${item}`, TEXT_X, y, TEXT_W, 0.116);
        });
        y += 0.02;
    }

    if (y < BODY_BOTTOM - 0.5) {
        y = sectionTitle(doc, 'Education & Certifications', y);
        doc.setFontSize(8.35);
        data.education.forEach((line) => {
            if (y > BODY_BOTTOM - 0.08) return;
            y = wrapText(doc, `• ${line}`, TEXT_X, y, TEXT_W, 0.116);
        });
        data.certifications.forEach((line) => {
            if (y > BODY_BOTTOM - 0.08) return;
            y = wrapText(doc, `• ${line}`, TEXT_X, y, TEXT_W, 0.116);
        });
        y += 0.02;
    }

    if (y < BODY_BOTTOM - 0.28) {
        y = sectionTitle(doc, 'Technology Footprint', y);
        doc.setFontSize(7.85);
        doc.setTextColor(...COLORS.muted);
        wrapText(doc, data.technologyFootprint, TEXT_X, y, TEXT_W, 0.108);
    }

    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p += 1) {
        doc.setPage(p);
        drawFooterDynamic(doc, p, totalPages);
    }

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