const FILE_NAME = 'Sivachandar_Bagavathiappan_Executive_Resume.pdf';
const MARGIN = 0.55;
const PAGE_W = 8.5;
const PAGE_H = 11;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_Y = PAGE_H - 0.42;
const BODY_BOTTOM = FOOTER_Y - 0.28;

const COLORS = {
    navy: [23, 37, 84],
    slate: [30, 41, 59],
    accent: [180, 140, 90],
    body: [45, 45, 45],
    muted: [95, 95, 95],
    rule: [210, 210, 210],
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
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(label.toUpperCase(), MARGIN, y);
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.025);
    doc.line(MARGIN, y + 0.05, PAGE_W - MARGIN, y + 0.05);
    return y + 0.26;
}

/** @param {import('jspdf').jsPDF} doc */
function drawHeader(doc, data) {
    let y = MARGIN;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(21);
    doc.setTextColor(...COLORS.navy);
    doc.text(data.name, MARGIN, y);
    y += 0.32;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.slate);
    y = wrapText(doc, data.title, MARGIN, y, CONTENT_W, 0.15);
    y += 0.04;

    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text(data.tagline, MARGIN, y);
    y += 0.2;

    const { email, phone, linkedIn, website, location } = data.contact;
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.body);
    const lineOne = [location, email, phone].filter(Boolean).join('   |   ');
    y = wrapText(doc, lineOne, MARGIN, y, CONTENT_W, 0.13);
    const linkY = y;
    doc.setTextColor(...COLORS.navy);
    doc.textWithLink('linkedin.com/in/sivachandarb', MARGIN, linkY, { url: linkedIn });
    const liW = doc.getTextWidth('linkedin.com/in/sivachandarb');
    doc.setTextColor(...COLORS.muted);
    doc.text('   |   ', MARGIN + liW, linkY);
    doc.setTextColor(...COLORS.navy);
    doc.textWithLink('sivachandar.com', MARGIN + liW + doc.getTextWidth('   |   '), linkY, { url: website });
    return linkY + 0.28;
}

/** @param {import('jspdf').jsPDF} doc */
function drawCompetencies(doc, columns, y) {
    y = sectionTitle(doc, 'Core Competencies', y);
    const colW = CONTENT_W / columns.length;
    const startY = y;

    columns.forEach((col, index) => {
        const x = MARGIN + index * colW;
        let cy = startY;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.slate);
        doc.text(col.title, x, cy);
        cy += 0.15;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.body);
        col.items.forEach((item) => {
            const lines = doc.splitTextToSize(`• ${item}`, colW - 0.08);
            lines.forEach((line) => {
                doc.text(line, x, cy);
                cy += 0.12;
            });
        });
    });

    return startY + 0.72;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRole(doc, role, y, maxBullets) {
    if (y > BODY_BOTTOM - 0.55) return y;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(role.title, MARGIN, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    const meta = `${role.org}  |  ${role.location}  |  ${role.dates}`;
    doc.text(meta, MARGIN, y + 0.15);
    y += 0.32;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.75);
    doc.setTextColor(...COLORS.body);
    for (const bullet of role.bullets.slice(0, maxBullets)) {
        if (y > BODY_BOTTOM - 0.12) break;
        const lines = doc.splitTextToSize(`• ${bullet}`, CONTENT_W - 0.12);
        lines.forEach((line) => {
            doc.text(line, MARGIN + 0.06, y);
            y += 0.135;
        });
        y += 0.03;
    }
    return y + 0.06;
}

/**
 * @param {ReturnType<import('./resume-source.js').collectResumeData>} data
 */
export async function buildExecutiveResumePdf(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm');
    const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });

    let y = drawHeader(doc, data);

    y = sectionTitle(doc, 'Executive Summary', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.body);
    data.executiveSummary.forEach((para) => {
        y = wrapText(doc, para, MARGIN, y, CONTENT_W, 0.145);
        y += 0.05;
    });
    y += 0.04;

    y = drawCompetencies(doc, data.competencyColumns, y);

    y = sectionTitle(doc, 'Professional Experience', y);
    const [aeo, fdSr, fdEarly, consulting, wipro] = data.roles;
    if (aeo) y = drawRole(doc, aeo, y, 5);
    if (fdSr) y = drawRole(doc, fdSr, y, 4);

    drawFooter(doc, 1);

    doc.addPage();
    y = MARGIN;
    y = sectionTitle(doc, 'Professional Experience (continued)', y);
    if (fdEarly) y = drawRole(doc, fdEarly, y, 3);
    if (consulting) y = drawRole(doc, consulting, y, 2);
    if (wipro) y = drawRole(doc, wipro, y, 2);

    y = sectionTitle(doc, 'Selected Achievements', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.75);
    doc.setTextColor(...COLORS.body);
    data.achievements.slice(0, 5).forEach((item) => {
        y = wrapText(doc, `• ${item}`, MARGIN + 0.05, y, CONTENT_W - 0.08, 0.135);
        y += 0.02;
    });
    y += 0.05;

    y = sectionTitle(doc, 'Education & Certifications', y);
    doc.setFontSize(8.75);
    data.education.forEach((line) => {
        doc.text(`• ${line}`, MARGIN + 0.05, y);
        y += 0.14;
    });
    data.certifications.forEach((line) => {
        doc.text(`• ${line}`, MARGIN + 0.05, y);
        y += 0.14;
    });
    y += 0.06;

    if (y < BODY_BOTTOM - 0.55) {
        y = sectionTitle(doc, 'Technology Footprint', y);
        doc.setFontSize(8.25);
        doc.setTextColor(...COLORS.muted);
        wrapText(doc, data.technologyFootprint, MARGIN, y, CONTENT_W, 0.12);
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