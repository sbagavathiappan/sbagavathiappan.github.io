const FILE_NAME = 'Sivachandar_Bagavathiappan_Resume.pdf';
const MARGIN = 0.55;
const PAGE_W = 8.5;
const PAGE_H = 11;
const CONTENT_W = PAGE_W - MARGIN * 2;
const CHROME_H = 0.11;
const FOOTER_Y = PAGE_H - 0.42;
const BODY_BOTTOM = FOOTER_Y - 0.28;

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

    if (pageNum === 2) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(255, 255, 255);
        doc.text('Sivachandar Bagavathiappan', MARGIN, 0.075);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...COLORS.accentLight);
        doc.text('Executive Resume', PAGE_W - MARGIN, 0.075, { align: 'right' });
    }
}

/** @param {import('jspdf').jsPDF} doc */
function drawFooter(doc, pageNum) {
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.line(MARGIN, FOOTER_Y - 0.1, PAGE_W - MARGIN, FOOTER_Y - 0.1);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text('Sivachandar Bagavathiappan | sivachandar.com', MARGIN, FOOTER_Y);
    doc.text(`Page ${pageNum} of 2`, PAGE_W - MARGIN, FOOTER_Y, { align: 'right' });
}

/** @param {import('jspdf').jsPDF} doc */
function sectionTitle(doc, label, y) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.25);
    doc.setTextColor(...COLORS.navy);
    doc.text(label.toUpperCase(), MARGIN, y);
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.03);
    doc.line(MARGIN, y + 0.055, MARGIN + 1.25, y + 0.055);
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.line(MARGIN + 1.28, y + 0.055, PAGE_W - MARGIN, y + 0.055);
    return y + 0.24;
}

/**
 * One contact line inside the right panel; fixed row height prevents overlap.
 * @param {import('jspdf').jsPDF} doc
 */
function drawContactLine(doc, label, value, x, y, width, url) {
    const rowH = 0.155;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.25);
    doc.setTextColor(...COLORS.muted);
    doc.text(`${label}:`, x, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.35);
    doc.setTextColor(...COLORS.body);
    const valueX = x + 0.62;
    const valueW = width - (valueX - x);
    const lines = doc.splitTextToSize(value, Math.max(valueW, 0.5));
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
    const lines = doc.splitTextToSize(text, width);
    return lines.length * lineHeight;
}

/** @param {import('jspdf').jsPDF} doc */
function drawExecutiveBanner(doc, data) {
    const top = MARGIN;
    const leftX = MARGIN + 0.12;
    const rightX = MARGIN + LEFT_COL_W + GUTTER;
    const textW = LEFT_COL_W - 0.16;

    const leftBlockH =
        0.2 +
        0.26 +
        0.18 +
        measureTextBlockHeight(doc, data.secondaryTitle, textW, 8.75, 0.118) +
        0.05 +
        measureTextBlockHeight(doc, data.tagline, textW, 7.5, 0.105) +
        0.04 +
        measureTextBlockHeight(doc, data.expertiseLine ?? '', textW, 7.5, 0.105);

    const panelTop = top + 0.12;
    const { email, phone, linkedIn, website, location } = data.contact;
    const contactRows = [
        ['Location', location, null],
        ['Email', email, email ? `mailto:${email}` : null],
        ['Phone', phone, phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : null],
        ['LinkedIn', 'linkedin.com/in/sivachandarb', linkedIn],
        ['Web', 'sivachandar.com', website],
    ].filter((row) => row[1]);

    const panelRowH = 0.155;
    const panelInnerH = contactRows.length * panelRowH + 0.14;
    const bannerH = Math.max(leftBlockH + 0.14, panelInnerH + 0.26);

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
    leftY = wrapText(doc, data.secondaryTitle, leftX, leftY, textW, 0.118);
    leftY += 0.05;

    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    leftY = wrapText(doc, data.tagline, leftX, leftY, textW, 0.105);
    leftY += 0.04;
    if (data.expertiseLine) {
        wrapText(doc, data.expertiseLine, leftX, leftY, textW, 0.105);
    }

    let contactY = panelTop + 0.1;
    const pad = 0.1;
    contactRows.forEach(([label, value, url]) => {
        contactY = drawContactLine(doc, label, value, rightX + pad, contactY, RIGHT_COL_W - pad * 2, url);
    });

    const stripY = top + bannerH + 0.1;
    const stripH = 0.38;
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
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text(item.value, cx, stripY + 0.15, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.25);
        doc.setTextColor(...COLORS.accentLight);
        const labelLines = doc.splitTextToSize(item.label.toUpperCase(), colW - 0.12);
        doc.text(labelLines[0] ?? '', cx, stripY + 0.27, { align: 'center' });
    });

    return stripY + stripH + 0.12;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    y = sectionTitle(doc, 'Core Competencies', y);
    const colW = CONTENT_W / columns.length;
    const startY = y;
    const colBottoms = [];

    columns.forEach((col, index) => {
        const x = MARGIN + index * colW;
        let cy = startY;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.slate);
        doc.text(col.title.toUpperCase(), x + 0.05, cy);
        cy += 0.14;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.85);
        doc.setTextColor(...COLORS.body);
        col.items.forEach((item) => {
            const lines = doc.splitTextToSize(`• ${item}`, colW - 0.12);
            lines.forEach((line) => {
                doc.text(line, x + 0.05, cy);
                cy += 0.115;
            });
        });
        colBottoms.push(cy);
    });

    const blockBottom = Math.max(...colBottoms);
    columns.forEach((_, index) => {
        if (index === 0) return;
        const x = MARGIN + index * colW;
        doc.setDrawColor(...COLORS.rule);
        doc.setLineWidth(0.006);
        doc.line(x, startY - 0.02, x, blockBottom);
    });

    return blockBottom + 0.08;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRole(doc, role, y, maxBullets) {
    if (y > BODY_BOTTOM - 0.5) return y;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.25);
    doc.setTextColor(...COLORS.navy);
    const titleLines = doc.splitTextToSize(role.title, CONTENT_W - 0.12);
    titleLines.forEach((line) => {
        doc.text(line, MARGIN + 0.08, y);
        y += 0.125;
    });

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.75);
    doc.setTextColor(...COLORS.muted);
    const meta = `${role.org} · ${role.location} · ${role.dates}`;
    y = wrapText(doc, meta, MARGIN + 0.08, y + 0.02, CONTENT_W - 0.12, 0.11);
    y += 0.04;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.body);
    for (const bullet of role.bullets.slice(0, maxBullets)) {
        if (y > BODY_BOTTOM - 0.1) break;
        y = wrapText(doc, `• ${bullet}`, MARGIN + 0.08, y, CONTENT_W - 0.14, 0.125);
        y += 0.02;
    }

    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.006);
    doc.line(MARGIN, y + 0.04, PAGE_W - MARGIN, y + 0.04);
    return y + 0.1;
}

export async function buildExecutiveResumePdf(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm');
    const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });

    drawPageChrome(doc, 1);
    let y = drawExecutiveBanner(doc, data);

    y = sectionTitle(doc, 'Executive Summary', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.75);
    doc.setTextColor(...COLORS.body);
    y = wrapText(doc, data.executiveSummary.join(' '), MARGIN, y, CONTENT_W, 0.135);
    y += 0.08;

    y = drawCompetencies(doc, data.competencyColumns, y);

    y = sectionTitle(doc, 'Professional Experience', y);
    const [aeo, fdSr, fdEarly, consulting, wipro] = data.roles;
    if (aeo) y = drawRole(doc, aeo, y, 4);
    if (fdSr && y < BODY_BOTTOM - 0.8) y = drawRole(doc, fdSr, y, 3);

    drawFooter(doc, 1);

    doc.addPage();
    drawPageChrome(doc, 2);
    y = MARGIN;
    y = sectionTitle(doc, 'Professional Experience (continued)', y);
    if (fdEarly) y = drawRole(doc, fdEarly, y, 3);
    if (consulting) y = drawRole(doc, consulting, y, 2);
    if (wipro) y = drawRole(doc, wipro, y, 2);

    y = sectionTitle(doc, 'Selected Achievements', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.body);
    data.achievements.slice(0, 5).forEach((item) => {
        if (y > BODY_BOTTOM - 0.15) return;
        y = wrapText(doc, `• ${item}`, MARGIN + 0.05, y, CONTENT_W - 0.08, 0.125);
        y += 0.02;
    });
    y += 0.04;

    y = sectionTitle(doc, 'Education & Certifications', y);
    doc.setFontSize(8.5);
    data.education.forEach((line) => {
        y = wrapText(doc, `• ${line}`, MARGIN + 0.05, y, CONTENT_W - 0.08, 0.125);
    });
    data.certifications.forEach((line) => {
        y = wrapText(doc, `• ${line}`, MARGIN + 0.05, y, CONTENT_W - 0.08, 0.125);
    });
    y += 0.04;

    if (y < BODY_BOTTOM - 0.45) {
        y = sectionTitle(doc, 'Technology Footprint', y);
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.muted);
        y = wrapText(doc, data.technologyFootprint, MARGIN, y, CONTENT_W, 0.115);
    }

    drawFooter(doc, 2);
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