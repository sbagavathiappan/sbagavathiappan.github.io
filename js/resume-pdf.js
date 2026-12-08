const FILE_NAME = 'Sivachandar_Bagavathiappan_Executive_Resume.pdf';
const MARGIN = 0.55;
const PAGE_W = 8.5;
const PAGE_H = 11;
const CONTENT_W = PAGE_W - MARGIN * 2;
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
    doc.rect(0, 0, PAGE_W, 0.09, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(0, 0.09, PAGE_W, 0.018, 'F');
    if (pageNum === 2) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.slate);
        doc.text('Sivachandar Bagavathiappan', MARGIN, MARGIN - 0.06);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...COLORS.muted);
        doc.text('Executive Resume — Page 2', PAGE_W - MARGIN, MARGIN - 0.06, { align: 'right' });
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
    doc.line(MARGIN, y + 0.055, MARGIN + 1.35, y + 0.055);
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.line(MARGIN + 1.38, y + 0.055, PAGE_W - MARGIN, y + 0.055);
    return y + 0.26;
}

/** @param {import('jspdf').jsPDF} doc */
function drawContactRow(doc, label, value, x, y, width, url) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.75);
    doc.setTextColor(...COLORS.muted);
    doc.text(label.toUpperCase(), x, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.25);
    doc.setTextColor(...COLORS.body);
    const valueY = y + 0.11;
    const lines = doc.splitTextToSize(value, width - 0.04);
    if (url && lines.length === 1) {
        doc.textWithLink(lines[0], x, valueY, { url });
    } else {
        lines.forEach((line, index) => {
            const lineY = valueY + index * 0.11;
            if (url && index === 0) {
                doc.textWithLink(line, x, lineY, { url });
            } else {
                doc.text(line, x, lineY);
            }
        });
    }
    return valueY + lines.length * 0.1 + 0.04;
}

/** @param {import('jspdf').jsPDF} doc */
function drawExecutiveBanner(doc, data) {
    const top = MARGIN + 0.08;
    const bannerH = 1.38;
    const leftW = CONTENT_W * 0.56;
    const rightW = CONTENT_W * 0.4;
    const leftX = MARGIN + 0.14;
    const rightX = MARGIN + leftW + 0.08;

    doc.setFillColor(...COLORS.pearl);
    doc.rect(MARGIN, top, CONTENT_W, bannerH, 'F');
    doc.setFillColor(...COLORS.accent);
    doc.rect(MARGIN, top, 0.07, bannerH, 'F');
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.rect(MARGIN, top, CONTENT_W, bannerH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...COLORS.navy);
    doc.text(data.name, leftX, top + 0.26);

    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.accent);
    doc.text(data.primaryTitle, leftX, top + 0.44);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.25);
    doc.setTextColor(...COLORS.slate);
    wrapText(doc, data.secondaryTitle, leftX, top + 0.58, leftW - 0.2, 0.125);

    doc.setFontSize(7.75);
    doc.setTextColor(...COLORS.muted);
    wrapText(doc, data.tagline, leftX, top + 0.96, leftW - 0.2, 0.11);

    const panelPad = 0.12;
    doc.setFillColor(255, 255, 255);
    doc.rect(rightX, top + 0.1, rightW, bannerH - 0.2, 'F');
    doc.setDrawColor(...COLORS.accentLight);
    doc.setLineWidth(0.015);
    doc.rect(rightX, top + 0.1, rightW, bannerH - 0.2);

    const { email, phone, linkedIn, website, location } = data.contact;
    let cy = top + 0.22;
    cy = drawContactRow(doc, 'Location', location, rightX + panelPad, cy, rightW - panelPad * 2);
    if (email) {
        cy = drawContactRow(doc, 'Email', email, rightX + panelPad, cy, rightW - panelPad * 2, `mailto:${email}`);
    }
    if (phone) {
        const tel = phone.replace(/[^\d+]/g, '');
        cy = drawContactRow(doc, 'Phone', phone, rightX + panelPad, cy, rightW - panelPad * 2, `tel:${tel}`);
    }
    cy = drawContactRow(
        doc,
        'LinkedIn',
        'linkedin.com/in/sivachandarb',
        rightX + panelPad,
        cy,
        rightW - panelPad * 2,
        linkedIn
    );
    drawContactRow(
        doc,
        'Portfolio',
        'www.sivachandar.com',
        rightX + panelPad,
        cy,
        rightW - panelPad * 2,
        website
    );

    const stripY = top + bannerH + 0.14;
    const highlights = data.headerHighlights ?? [];
    const colW = CONTENT_W / highlights.length;

    doc.setFillColor(...COLORS.navy);
    doc.rect(MARGIN, stripY, CONTENT_W, 0.42, 'F');
    highlights.forEach((item, index) => {
        const x = MARGIN + index * colW + colW / 2;
        if (index > 0) {
            doc.setDrawColor(255, 255, 255);
            doc.setLineWidth(0.008);
            doc.line(MARGIN + index * colW, stripY + 0.08, MARGIN + index * colW, stripY + 0.34);
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        doc.text(item.value, x, stripY + 0.18, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.75);
        doc.setTextColor(...COLORS.accentLight);
        doc.text(item.label.toUpperCase(), x, stripY + 0.3, { align: 'center' });
    });

    return stripY + 0.52;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    y = sectionTitle(doc, 'Core Competencies', y);
    const colW = CONTENT_W / columns.length;
    const startY = y;
    let maxColHeight = 0;

    columns.forEach((col, index) => {
        const x = MARGIN + index * colW;
        if (index > 0) {
            doc.setDrawColor(...COLORS.rule);
            doc.setLineWidth(0.008);
            doc.line(x, startY - 0.02, x, startY + 0.68);
        }
        let cy = startY;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.25);
        doc.setTextColor(...COLORS.slate);
        doc.text(col.title.toUpperCase(), x + 0.06, cy);
        cy += 0.16;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.body);
        col.items.forEach((item) => {
            const lines = doc.splitTextToSize(`• ${item}`, colW - 0.14);
            lines.forEach((line) => {
                doc.text(line, x + 0.06, cy);
                cy += 0.12;
            });
        });
        maxColHeight = Math.max(maxColHeight, cy - startY);
    });

    return startY + Math.max(maxColHeight, 0.62) + 0.06;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRole(doc, role, y, maxBullets) {
    if (y > BODY_BOTTOM - 0.55) return y;

    doc.setFillColor(...COLORS.pearl);
    doc.rect(MARGIN, y - 0.06, 0.04, 0.38, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(role.title, MARGIN + 0.1, y);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    const meta = `${role.org}   ·   ${role.location}   ·   ${role.dates}`;
    doc.text(meta, MARGIN + 0.1, y + 0.15);
    y += 0.31;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.75);
    doc.setTextColor(...COLORS.body);
    for (const bullet of role.bullets.slice(0, maxBullets)) {
        if (y > BODY_BOTTOM - 0.12) break;
        const lines = doc.splitTextToSize(`• ${bullet}`, CONTENT_W - 0.14);
        lines.forEach((line) => {
            doc.text(line, MARGIN + 0.08, y);
            y += 0.132;
        });
        y += 0.025;
    }
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.008);
    doc.line(MARGIN, y + 0.02, PAGE_W - MARGIN, y + 0.02);
    return y + 0.1;
}

export async function buildExecutiveResumePdf(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm');
    const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });

    drawPageChrome(doc, 1);
    let y = drawExecutiveBanner(doc, data);

    y = sectionTitle(doc, 'Executive Summary', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.body);
    const summaryText = data.executiveSummary.join(' ');
    y = wrapText(doc, summaryText, MARGIN, y, CONTENT_W, 0.142);
    y += 0.06;

    y = drawCompetencies(doc, data.competencyColumns, y);

    y = sectionTitle(doc, 'Professional Experience', y);
    const [aeo, fdSr, fdEarly, consulting, wipro] = data.roles;
    if (aeo) y = drawRole(doc, aeo, y, 4);
    if (fdSr) y = drawRole(doc, fdSr, y, 4);

    drawFooter(doc, 1);

    doc.addPage();
    drawPageChrome(doc, 2);
    y = MARGIN + 0.06;
    y = sectionTitle(doc, 'Professional Experience (continued)', y);
    if (fdEarly) y = drawRole(doc, fdEarly, y, 3);
    if (consulting) y = drawRole(doc, consulting, y, 2);
    if (wipro) y = drawRole(doc, wipro, y, 2);

    y = sectionTitle(doc, 'Selected Achievements', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.75);
    doc.setTextColor(...COLORS.body);
    data.achievements.slice(0, 5).forEach((item) => {
        y = wrapText(doc, `• ${item}`, MARGIN + 0.05, y, CONTENT_W - 0.08, 0.132);
        y += 0.02;
    });
    y += 0.04;

    y = sectionTitle(doc, 'Education & Certifications', y);
    doc.setFontSize(8.75);
    data.education.forEach((line) => {
        doc.text(`• ${line}`, MARGIN + 0.05, y);
        y += 0.135;
    });
    data.certifications.forEach((line) => {
        doc.text(`• ${line}`, MARGIN + 0.05, y);
        y += 0.135;
    });
    y += 0.05;

    if (y < BODY_BOTTOM - 0.5) {
        y = sectionTitle(doc, 'Technology Footprint', y);
        doc.setFontSize(8.25);
        doc.setTextColor(...COLORS.muted);
        wrapText(doc, data.technologyFootprint, MARGIN, y, CONTENT_W, 0.118);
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