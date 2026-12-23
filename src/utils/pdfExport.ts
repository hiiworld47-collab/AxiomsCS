import { jsPDF } from 'jspdf';
import type { Subject } from '../types/curriculum';

export function exportSubjectPdf(
  subject: Subject,
  personalNotes?: Record<string, string>
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 52;
    }
  };

  const writeWrapped = (
    text: string,
    fontSize: number,
    color: [number, number, number],
    fontStyle: 'normal' | 'bold' | 'italic' = 'normal',
    lineHeight = 1.4,
    indent = 0
  ) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth - indent) as string[];
    const step = fontSize * lineHeight;
    for (const line of lines) {
      ensureSpace(step);
      doc.text(line, margin + indent, y);
      y += step;
    }
  };

  // Cover Header Banner
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(margin, y - 16, maxWidth, 92, 10, 10, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(`AxiomCS Study Handbook  ·  Subject ${subject.order}`, margin + 22, y + 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(subject.title, maxWidth - 44) as string[];
  doc.text(titleLines[0] ?? subject.title, margin + 22, y + 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text(`${subject.topics.length} curated chapters (Basic to Advanced)`, margin + 22, y + 60);
  y += 104;

  writeWrapped(subject.overview, 10.5, [51, 65, 85], 'normal', 1.45);
  y += 14;

  subject.topics.forEach((topic, idx) => {
    ensureSpace(70);
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 20;

    writeWrapped(
      `${idx + 1}. ${topic.title} (${topic.level} · ${topic.readTime})`,
      14,
      [15, 23, 42],
      'bold',
      1.3
    );
    y += 6;
    writeWrapped(topic.summary, 10, [51, 65, 85], 'normal', 1.42);
    y += 6;
    writeWrapped(`Analogy: ${topic.analogy}`, 9.5, [37, 99, 235], 'italic', 1.4);
    y += 8;

    for (const section of topic.sections) {
      ensureSpace(36);
      writeWrapped(section.heading, 11, [15, 23, 42], 'bold', 1.35);
      y += 2;
      if (section.body) {
        writeWrapped(section.body, 9.5, [51, 65, 85], 'normal', 1.4);
      }
      if (section.bullets) {
        for (const bullet of section.bullets) {
          writeWrapped(`• ${bullet}`, 9.5, [51, 65, 85], 'normal', 1.38, 10);
        }
      }
      if (section.table) {
        y += 4;
        writeWrapped(
          `${section.table.headers.join(' | ')}`,
          8.5,
          [15, 23, 42],
          'bold',
          1.35,
          8
        );
        for (const row of section.table.rows) {
          writeWrapped(`${row.join(' | ')}`, 8.5, [71, 85, 105], 'normal', 1.32, 8);
        }
      }
      y += 6;
    }

    if (topic.codeExamples && topic.codeExamples.length > 0) {
      const sample = topic.codeExamples[0];
      ensureSpace(40);
      writeWrapped(`Code Example (${sample.label})`, 10, [15, 23, 42], 'bold', 1.3);
      y += 2;
      doc.setFont('courier', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      const codeLines = sample.code.split('\n');
      for (const cl of codeLines) {
        ensureSpace(12);
        const clipped = cl.length > 96 ? cl.slice(0, 93) + '...' : cl;
        doc.text(clipped, margin + 8, y);
        y += 10.5;
      }
      y += 6;
    }

    ensureSpace(30);
    writeWrapped('Key Takeaways:', 10, [15, 23, 42], 'bold', 1.3);
    for (const kp of topic.keyPoints) {
      writeWrapped(`- ${kp}`, 9.5, [51, 65, 85], 'normal', 1.35, 8);
    }

    const userNote = personalNotes?.[topic.id]?.trim();
    if (userNote) {
      y += 6;
      writeWrapped('My Personal Notes:', 10, [13, 148, 136], 'bold', 1.3);
      writeWrapped(userNote, 9.5, [51, 65, 85], 'normal', 1.4, 8);
    }

    y += 14;
  });

  const safeFile = subject.id.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  doc.save(`axiomcs-${safeFile}-notes.pdf`);
}

export function exportCompletionCertificate(studentName: string, subject: Subject): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Elegant architectural frame
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, w, h, 'F');

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(3);
  doc.rect(28, 28, w - 56, h - 56);

  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(1);
  doc.rect(38, 38, w - 76, h - 76);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(37, 99, 235);
  doc.text('AXIOMCS LEARNING PLATFORM', w / 2, 118, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(40);
  doc.setTextColor(15, 23, 42);
  doc.text('Certificate of Mastery', w / 2, 180, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(71, 85, 105);
  doc.text('This certifies that', w / 2, 230, { align: 'center' });

  const displayName = studentName.trim() || 'Dedicated Learner';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(15, 23, 42);
  doc.text(displayName, w / 2, 285, { align: 'center' });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(1);
  doc.line(w / 2 - 190, 302, w / 2 + 190, 302);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(14);
  doc.setTextColor(71, 85, 105);
  doc.text('has successfully completed all core chapters of', w / 2, 342, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(37, 99, 235);
  doc.text(subject.title, w / 2, 384, { align: 'center' });

  const dateLabel = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text(`Completed on ${dateLabel}  ·  ${subject.topics.length} Chapters Verified`, w / 2, 424, {
    align: 'center',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('AxiomCS Curriculum Board', w / 2, 495, { align: 'center' });
  doc.setDrawColor(148, 163, 184);
  doc.line(w / 2 - 95, 476, w / 2 + 95, 476);

  const safeFile = subject.id.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  doc.save(`axiomcs-certificate-${safeFile}.pdf`);
}
