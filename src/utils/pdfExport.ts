import { jsPDF } from 'jspdf';
import type { CategoryData } from '../types/morphology';
import { formatHighlightedSentenceParts } from './morphologyLogic';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [55, 48, 163];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function buildCategoryPdfDocument(category: CategoryData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const [accentR, accentG, accentB] = hexToRgb(category.accentHex);

  let y = 16;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Top Educational Header Band
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, y, contentWidth, 26, 3, 3, 'FD');

  // Subtle accent bar at top of header card
  doc.setFillColor(accentR, accentG, accentB);
  doc.rect(marginX, y, contentWidth, 2.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(accentR, accentG, accentB);
  doc.text('MORFOLAB PRIMARIA  ·  FICHA DE ESTUDIO', marginX + 6, y + 8.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text(category.name, marginX + 6, y + 17.5);

  const kindLabel = category.variable ? 'Palabra variable' : 'Palabra invariable';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(kindLabel, pageWidth - marginX - 6, y + 17.5, { align: 'right' });

  y += 33;

  // Definition Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Definición general', marginX, y);
  y += 4;

  const defLines = doc.splitTextToSize(category.definition, contentWidth - 10) as string[];
  const defBoxHeight = defLines.length * 5.2 + 8;
  ensureSpace(defBoxHeight + 6);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, y, contentWidth, defBoxHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(defLines, marginX + 5, y + 6.5);
  y += defBoxHeight + 6;

  // Morphological Traits
  if (category.morphologyTraits.length > 0) {
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text('2. Rasgos clave', marginX, y);
    y += 5.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(51, 65, 85);
    for (const trait of category.morphologyTraits) {
      ensureSpace(6);
      doc.text(`•  ${trait}`, marginX + 3, y);
      y += 5.2;
    }
    y += 4;
  }

  // Subtypes and Examples
  ensureSpace(16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('3. Clasificación y ejemplos', marginX, y);
  y += 5;

  for (const subtype of category.types) {
    const descLines = doc.splitTextToSize(subtype.desc, contentWidth - 10) as string[];
    const cleanExampleText = subtype.example.replace(/\*\*/g, '');
    const exampleLines = doc.splitTextToSize(`Ejemplo: ${cleanExampleText}`, contentWidth - 12) as string[];
    const cardHeight = 8 + descLines.length * 4.8 + exampleLines.length * 4.8 + 8;

    ensureSpace(cardHeight + 4);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, y, contentWidth, cardHeight, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(accentR, accentG, accentB);
    doc.text(subtype.name, marginX + 5, y + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(descLines, marginX + 5, y + 12.2);

    const exampleStartY = y + 12.2 + descLines.length * 4.8 + 1.5;
    // Render inline highlighted example on single/wrapped flow cleanly
    const segments = formatHighlightedSentenceParts(subtype.example);
    let cursorX = marginX + 5;
    let cursorY = exampleStartY;
    const maxLineX = marginX + contentWidth - 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.3);
    doc.setTextColor(100, 116, 139);
    const prefixLabel = 'Ejemplo: ';
    doc.text(prefixLabel, cursorX, cursorY);
    cursorX += doc.getTextWidth(prefixLabel);

    for (const seg of segments) {
      const words = seg.text.split(/(\s+)/);
      for (const piece of words) {
        if (!piece) continue;
        doc.setFont('helvetica', seg.highlighted ? 'bold' : 'normal');
        const pieceWidth = doc.getTextWidth(piece);
        if (cursorX + pieceWidth > maxLineX && piece.trim() !== '') {
          cursorX = marginX + 5;
          cursorY += 4.8;
        }
        if (seg.highlighted) {
          doc.setTextColor(accentR, accentG, accentB);
        } else {
          doc.setTextColor(15, 23, 42);
        }
        doc.text(piece, cursorX, cursorY);
        cursorX += pieceWidth;
      }
    }

    y += cardHeight + 4;
  }

  y += 2;

  // Tips Section
  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text('4. Trucos para no confundirse', marginX, y);
  y += 4.5;

  const tipLinesAll: string[][] = category.tips.map(
    tip => doc.splitTextToSize(`•  ${tip}`, contentWidth - 10) as string[]
  );
  const totalTipLines = tipLinesAll.reduce((acc, lines) => acc + lines.length, 0);
  const tipsBoxHeight = totalTipLines * 5 + category.tips.length * 2 + 6;

  ensureSpace(tipsBoxHeight + 6);
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(253, 230, 138);
  doc.roundedRect(marginX, y, contentWidth, tipsBoxHeight, 2.5, 2.5, 'FD');

  let tipY = y + 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(120, 53, 15);
  for (const lines of tipLinesAll) {
    doc.text(lines, marginX + 5, tipY);
    tipY += lines.length * 5 + 2;
  }

  // Footers on every page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(marginX, pageHeight - 13, pageWidth - marginX, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `MorfoLab · Lengua Castellana y Literatura (Primaria) · ${category.name}`,
      marginX,
      pageHeight - 8
    );
    doc.text(`Página ${p} de ${totalPages}`, pageWidth - marginX, pageHeight - 8, {
      align: 'right'
    });
  }

  return doc;
}

export function getCategoryPdfFilename(categoryId: string): string {
  return `ficha-${categoryId}-primaria.pdf`;
}

export function downloadCategoryPdf(category: CategoryData): string {
  const doc = buildCategoryPdfDocument(category);
  const filename = getCategoryPdfFilename(category.id);
  doc.save(filename);
  return filename;
}
