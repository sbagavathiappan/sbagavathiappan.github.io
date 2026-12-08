/**
 * @typedef {object} ResumeData
 * @property {string} name
 * @property {string} title
 * @property {object} contact
 * @property {string[]} summaryParts
 * @property {string[]} competencyTags
 * @property {string[]} deliveryItems
 * @property {{ dates: string, title: string, org: string, bullets: string[] }[]} milestones
 * @property {string[]} achievements
 * @property {string[]} education
 * @property {string[]} knowsAbout
 */

const FILE_NAME = 'Sivachandar_Bagavathiappan_Executive_Resume.pdf';
const MARGIN = 0.6;
const PAGE_W = 8.5;
const PAGE_H = 11;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_Y = PAGE_H - 0.45;

const COLORS = {
    navy: [30, 41, 59],
    accent: [30, 58, 95],
    body: [51, 51, 51],
    muted: [100, 100, 100],
    rule: [200, 200, 200],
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
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text('Sivachandar Bagavathiappan | sivachandar.com', MARGIN, FOOTER_Y);
    doc.text(`Page ${pageNum} of 2`, PAGE_W - MARGIN, FOOTER_Y, { align: 'right' });
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.01);
    doc.line(MARGIN, FOOTER_Y - 0.12, PAGE_W - MARGIN, FOOTER_Y - 0.12);
}

/** @param {import('jspdf').jsPDF} doc */
function sectionTitle(doc, label, y) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.accent);
    doc.text(label.toUpperCase(), MARGIN, y);
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.02);
    doc.line(MARGIN, y + 0.06, PAGE_W - MARGIN, y + 0.06);
    return y + 0.28;
}

/** @param {import('jspdf').jsPDF} doc */
function drawRole(doc, role, y, maxBullets) {
    const headroom = FOOTER_Y - 0.35;
    if (y > headroom - 0.5) return y;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.navy);
    doc.text(role.title, MARGIN, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.muted);
    const meta = `${role.org}  |  ${role.dates}`;
    doc.text(meta, MARGIN, y + 0.16);
    y += 0.34;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.body);
    const bullets = role.bullets.slice(0, maxBullets);
    for (const bullet of bullets) {
        if (y > headroom - 0.2) break;
        const lines = doc.splitTextToSize(`• ${bullet}`, CONTENT_W - 0.15);
        lines.forEach((line) => {
            doc.text(line, MARGIN + 0.08, y);
            y += 0.15;
        });
        y += 0.04;
    }
    return y + 0.06;
}

/**
 * @param {ResumeData} data
 * @returns {Promise<Uint8Array>}
 */
export async function buildExecutiveResumePdf(data) {
    const { jsPDF } = await import('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm');

    const doc = new jsPDF({ unit: 'in', format: 'letter', compress: true });
    let y = MARGIN;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...COLORS.navy);
    doc.text(data.name, MARGIN, y);
    y += 0.28;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.accent);
    doc.text(data.title, MARGIN, y);
    y += 0.22;

    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.body);
    const { email, phone, linkedIn, website, location } = data.contact;
    const lineOne = [location, email, phone].filter(Boolean).join('  ·  ');
    y = wrapText(doc, lineOne, MARGIN, y, CONTENT_W, 0.14);

    doc.setTextColor(...COLORS.accent);
    const linkY = y;
    doc.textWithLink('LinkedIn', MARGIN, linkY, { url: linkedIn });
    const linkedInWidth = doc.getTextWidth('LinkedIn');
    doc.setTextColor(...COLORS.muted);
    doc.text('  ·  ', MARGIN + linkedInWidth, linkY);
    doc.setTextColor(...COLORS.accent);
    doc.textWithLink('sivachandar.com', MARGIN + linkedInWidth + doc.getTextWidth('  ·  '), linkY, { url: website });
    y += 0.3;

    y = sectionTitle(doc, 'Executive Summary', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.body);
    const summaryText = data.summaryParts.slice(0, 3).join(' ');
    y = wrapText(doc, summaryText, MARGIN, y, CONTENT_W, 0.16);
    y += 0.12;

    y = sectionTitle(doc, 'Core Competencies', y);
    const cols = 3;
    const colW = CONTENT_W / cols;
    const compRows = [
        data.competencyTags.slice(0, 4),
        data.competencyTags.slice(4, 9),
        data.deliveryItems.slice(0, 4),
    ];
    doc.setFontSize(8.5);
    compRows.forEach((items, colIndex) => {
        let cy = y;
        items.forEach((item) => {
            doc.text(`• ${item}`, MARGIN + colIndex * colW, cy);
            cy += 0.14;
        });
    });
    y += 0.62;

    y = sectionTitle(doc, 'Professional Experience', y);
    const [role1, role2, role3, role4] = data.milestones;
    if (role1) y = drawRole(doc, role1, y, 5);
    if (role2) y = drawRole(doc, role2, y, 4);

    drawFooter(doc, 1);

    doc.addPage();
    y = MARGIN;
    y = sectionTitle(doc, 'Professional Experience (continued)', y);
    if (role3) y = drawRole(doc, role3, y, 4);
    if (role4) y = drawRole(doc, role4, y, 3);

    y = sectionTitle(doc, 'Key Initiatives & Achievements', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.body);
    data.achievements.slice(0, 5).forEach((item) => {
        y = wrapText(doc, `• ${item}`, MARGIN + 0.05, y, CONTENT_W - 0.1, 0.15);
        y += 0.02;
    });
    y += 0.08;

    y = sectionTitle(doc, 'Education & Credentials', y);
    doc.setFontSize(9);
    if (data.education.length) {
        data.education.forEach((line) => {
            doc.text(`• ${line}`, MARGIN + 0.05, y);
            y += 0.16;
        });
    }
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.muted);
    y += 0.06;
    const award = data.achievements.find((a) => /webby/i.test(a));
    if (award) {
        y = wrapText(doc, `Recognition: ${award}`, MARGIN, y, CONTENT_W, 0.14);
    }

    drawFooter(doc, 2);

    return doc.output('arraybuffer');
}

/** @param {ResumeData} data */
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