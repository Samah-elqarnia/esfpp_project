import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function showToast(message, duration = 3000) {
  const id = 'pdf-export-toast';
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.style.position = 'fixed';
    el.style.right = '1rem';
    el.style.top = '1rem';
    el.style.background = 'rgba(0,0,0,0.8)';
    el.style.color = 'white';
    el.style.padding = '0.6rem 1rem';
    el.style.borderRadius = '6px';
    el.style.zIndex = 9999;
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.opacity = '1';
  setTimeout(() => {
    el.style.transition = 'opacity 400ms';
    el.style.opacity = '0';
  }, duration - 400);
}

// Helper: hide .no-print elements and fix overflow for html2canvas
function prepareForCapture(el) {
  const elementsToRestore = [];
  const hiddenElements = [];
  const targetNodes = [el, ...el.querySelectorAll('*')];

  // Hide .no-print elements
  el.querySelectorAll('.no-print').forEach((node) => {
    hiddenElements.push({ node, display: node.style.display });
    node.style.display = 'none';
  });

  // Fix overflow for full capture
  targetNodes.forEach((node) => {
    const style = window.getComputedStyle(node);
    const hasHorizontalScroll = node.scrollWidth > node.clientWidth;
    const hasOverflow = style.overflow === 'auto' || style.overflow === 'scroll' || style.overflowX === 'auto' || style.overflowX === 'scroll';

    if (hasHorizontalScroll || hasOverflow) {
      elementsToRestore.push({
        node,
        overflow: node.style.overflow,
        overflowX: node.style.overflowX,
        width: node.style.width,
        maxWidth: node.style.maxWidth,
      });

      node.style.overflow = 'visible';
      node.style.overflowX = 'visible';
      if (hasHorizontalScroll) {
        node.style.width = `${node.scrollWidth}px`;
        node.style.maxWidth = 'none';
      }
    }
  });

  return { elementsToRestore, hiddenElements };
}

function restoreAfterCapture({ elementsToRestore, hiddenElements }) {
  elementsToRestore.forEach(({ node, overflow, overflowX, width, maxWidth }) => {
    node.style.overflow = overflow;
    node.style.overflowX = overflowX;
    node.style.width = width;
    node.style.maxWidth = maxWidth;
  });
  hiddenElements.forEach(({ node, display }) => {
    node.style.display = display;
  });
}

// Helper: build a jsPDF from canvas + metadata
function buildPDF(canvas, metadata = {}) {
  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF('l', 'pt', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Draw Header Banner (Slate 900)
  const bannerHeight = 70;
  pdf.setFillColor(15, 23, 42); 
  pdf.rect(20, 20, pageWidth - 40, bannerHeight, 'F');

  // Title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.setTextColor(255, 255, 255);
  pdf.text("LOGIGRAMME PEDAGOGIQUE", 35, 40);

  // Divider line inside banner (Slate 700)
  pdf.setDrawColor(51, 65, 85); 
  pdf.setLineWidth(1);
  pdf.line(35, 46, pageWidth - 35, 46);

  // Metadata items
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(203, 213, 225); // Slate 300

  const itemsLeft = [];
  if (metadata.filiere) itemsLeft.push(`Filière : ${metadata.filiere}`);
  if (metadata.enseignant) itemsLeft.push(`Enseignant : ${metadata.enseignant}`);
  
  const itemsRight = [];
  if (metadata.annee) itemsRight.push(`Année Académique : ${metadata.annee}`);
  if (metadata.periode) itemsRight.push(`Période : ${metadata.periode}`);
  itemsRight.push(`Exporté le : ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}`);

  // Draw left metadata items
  let leftY = 60;
  itemsLeft.forEach((item) => {
    pdf.text(item, 35, leftY);
    leftY += 12;
  });

  // Draw right metadata items
  let rightY = 60;
  const rightX = pageWidth / 2 + 50;
  itemsRight.forEach((item) => {
    pdf.text(item, rightX, rightY);
    rightY += 12;
  });

  const finalHeaderHeight = 20 + bannerHeight + 15; // 20 (top margin) + 70 (banner) + 15 (spacing) = 105
  
  // Image scaling & multi-page logic
  const imgProps = pdf.getImageProperties(imgData);
  const imgWidth = pageWidth - 40;
  const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

  const maxFirstPageHeight = pageHeight - finalHeaderHeight - 20;

  if (imgHeight <= maxFirstPageHeight) {
    pdf.addImage(imgData, 'PNG', 20, finalHeaderHeight, imgWidth, imgHeight);
  } else {
    pdf.addImage(imgData, 'PNG', 20, finalHeaderHeight, imgWidth, imgHeight);

    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F');

    let remainingHeight = imgHeight - maxFirstPageHeight;
    let currentImgOffset = maxFirstPageHeight;
    let pageNum = 2;

    while (remainingHeight > 0) {
      pdf.addPage('l', 'pt', 'a4');

      const usableHeight = pageHeight - 40;
      const drawY = 20 - currentImgOffset;

      pdf.addImage(imgData, 'PNG', 20, drawY, imgWidth, imgHeight);

      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageWidth, 20, 'F');
      pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F');

      pdf.setFontSize(8);
      pdf.setTextColor(120, 120, 120);
      pdf.text(`Page ${pageNum}`, pageWidth - 50, 15);

      remainingHeight -= usableHeight;
      currentImgOffset += usableHeight;
      pageNum++;
    }
  }

  return pdf;
}

// ── Public API ──────────────────────────────────────────────────────────────

export async function exportToPDF(elementOrRef, filename, metadata = {}) {
  const el = elementOrRef?.current || (typeof elementOrRef === 'string' ? document.querySelector(elementOrRef) : elementOrRef);
  if (!el) throw new Error('Element to export not found');

  showToast('Génération du PDF en cours...');

  const prepared = prepareForCapture(el);

  let canvas;
  try {
    canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      scrollX: 0,
      scrollY: 0,
      width: el.scrollWidth,
      height: el.scrollHeight
    });
  } finally {
    restoreAfterCapture(prepared);
  }

  const pdf = buildPDF(canvas, metadata);
  pdf.save(filename);

  showToast('Export PDF terminé', 2500);
}

/**
 * Like exportToPDF but returns a Blob instead of saving.
 * Used by "Export All" to zip multiple PDFs.
 */
export async function exportToPDFBlob(elementOrRef, metadata = {}) {
  const el = elementOrRef?.current || (typeof elementOrRef === 'string' ? document.querySelector(elementOrRef) : elementOrRef);
  if (!el) throw new Error('Element to export not found');

  const prepared = prepareForCapture(el);

  let canvas;
  try {
    canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      scrollX: 0,
      scrollY: 0,
      width: el.scrollWidth,
      height: el.scrollHeight
    });
  } finally {
    restoreAfterCapture(prepared);
  }

  const pdf = buildPDF(canvas, metadata);
  return pdf.output('blob');
}

// ── Multi-page export: one class per page ───────────────────────────────────

function addBannerToPage(pdf, metadata) {
  const pageWidth = pdf.internal.pageSize.getWidth();

  const bannerHeight = 70;
  pdf.setFillColor(15, 23, 42);
  pdf.rect(20, 20, pageWidth - 40, bannerHeight, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.setTextColor(255, 255, 255);
  pdf.text("LOGIGRAMME PEDAGOGIQUE", 35, 40);

  pdf.setDrawColor(51, 65, 85);
  pdf.setLineWidth(1);
  pdf.line(35, 46, pageWidth - 35, 46);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(203, 213, 225);

  const itemsLeft = [];
  if (metadata.filiere) itemsLeft.push(`Filière : ${metadata.filiere}`);
  if (metadata.classe) itemsLeft.push(`Classe : ${metadata.classe}`);
  if (metadata.enseignant) itemsLeft.push(`Enseignant : ${metadata.enseignant}`);

  const itemsRight = [];
  if (metadata.annee) itemsRight.push(`Année Académique : ${metadata.annee}`);
  itemsRight.push(`Exporté le : ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}`);

  let leftY = 60;
  itemsLeft.forEach((item) => {
    pdf.text(item, 35, leftY);
    leftY += 12;
  });

  let rightY = 60;
  const rightX = pageWidth / 2 + 50;
  itemsRight.forEach((item) => {
    pdf.text(item, rightX, rightY);
    rightY += 12;
  });

  return 20 + bannerHeight + 15; // 105
}

/**
 * Find the semester separator X position within a section element.
 * Returns the pixel offset of the separator relative to the element's left edge, or null.
 */
function findSemesterSplitX(element, scale) {
  const sep = element.querySelector('.th-semester-sep');
  if (!sep) return null;
  const elRect = element.getBoundingClientRect();
  const sepRect = sep.getBoundingClientRect();
  // Return the center of the separator column in canvas coordinates
  return Math.round((sepRect.left - elRect.left + sepRect.width / 2) * scale);
}

/**
 * Find the X position of the first info column boundary (after #, Matière, Formateur, VHG).
 * We capture the info columns to include them on both S1 and S2 pages.
 */
function findInfoColumnsEndX(element, scale) {
  // The 4th <th> in the week-row (index 3, VHG) gives us where week columns start
  const weekRow = element.querySelector('.week-row');
  if (!weekRow) return 0;
  const ths = weekRow.querySelectorAll('th');
  if (ths.length < 5) return 0;
  const elRect = element.getBoundingClientRect();
  const fourthTh = ths[3]; // VHG column
  const fourthRect = fourthTh.getBoundingClientRect();
  return Math.round((fourthRect.right - elRect.left) * scale);
}

/**
 * Crop a canvas region and return it as a new canvas.
 */
function cropCanvas(sourceCanvas, sx, sy, sw, sh) {
  const cropped = document.createElement('canvas');
  cropped.width = sw;
  cropped.height = sh;
  const ctx = cropped.getContext('2d');
  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
  return cropped;
}

/**
 * Compose info columns + a semester region into one canvas.
 */
function composeHalfCanvas(sourceCanvas, infoEndX, semStartX, semEndX, canvasHeight) {
  const infoWidth = infoEndX;
  const semWidth = semEndX - semStartX;
  const composedWidth = infoWidth + semWidth;

  const composed = document.createElement('canvas');
  composed.width = composedWidth;
  composed.height = canvasHeight;
  const ctx = composed.getContext('2d');

  // Draw info columns (left side)
  ctx.drawImage(sourceCanvas, 0, 0, infoWidth, canvasHeight, 0, 0, infoWidth, canvasHeight);
  // Draw semester columns (right side)
  ctx.drawImage(sourceCanvas, semStartX, 0, semWidth, canvasHeight, infoWidth, 0, semWidth, canvasHeight);

  return composed;
}

/**
 * Add an image to a PDF page, handling overflow with continuation pages.
 */
function addImageToPage(pdf, imgData, headerHeight, label, suffix) {
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const imgProps = pdf.getImageProperties(imgData);
  const imgWidth = pageWidth - 40;
  const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
  const maxHeight = pageHeight - headerHeight - 20;

  if (imgHeight <= maxHeight) {
    pdf.addImage(imgData, 'PNG', 20, headerHeight, imgWidth, imgHeight);
  } else {
    pdf.addImage(imgData, 'PNG', 20, headerHeight, imgWidth, imgHeight);
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F');

    let remainingHeight = imgHeight - maxHeight;
    let currentImgOffset = maxHeight;
    let pageNum = 2;

    while (remainingHeight > 0) {
      pdf.addPage('l', 'pt', 'a4');
      const usableHeight = pageHeight - 40;
      const drawY = 20 - currentImgOffset;

      pdf.addImage(imgData, 'PNG', 20, drawY, imgWidth, imgHeight);
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageWidth, 20, 'F');
      pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F');

      pdf.setFontSize(8);
      pdf.setTextColor(120, 120, 120);
      pdf.text(`${label} ${suffix} — Page ${pageNum}`, pageWidth - 150, 15);

      remainingHeight -= usableHeight;
      currentImgOffset += usableHeight;
      pageNum++;
    }
  }
}

/**
 * Core function: process sections and add to a jsPDF instance.
 * Each class section is split into S1 and S2 pages.
 */
async function processMultiPageSections(pdf, sections, metadata) {
  let isFirstPage = true;

  for (let i = 0; i < sections.length; i++) {
    const { element, label } = sections[i];
    if (!element) continue;

    const captureScale = 2;

    // Find split positions BEFORE preparing for capture (overflow changes may affect layout)
    const infoEndX = findInfoColumnsEndX(element, captureScale);
    const splitX = findSemesterSplitX(element, captureScale);

    const prepared = prepareForCapture(element);
    let canvas;
    try {
      canvas = await html2canvas(element, {
        scale: captureScale,
        useCORS: true,
        allowTaint: true,
        scrollX: 0,
        scrollY: 0,
        width: element.scrollWidth,
        height: element.scrollHeight,
      });
    } finally {
      restoreAfterCapture(prepared);
    }

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    if (splitX && infoEndX && splitX > infoEndX && splitX < canvasWidth) {
      // ── S1 page: info columns + S1 weeks ──
      const s1Canvas = composeHalfCanvas(canvas, infoEndX, infoEndX, splitX, canvasHeight);
      const s1Img = s1Canvas.toDataURL('image/png');

      if (!isFirstPage) pdf.addPage('l', 'pt', 'a4');
      isFirstPage = false;
      const s1Meta = { ...metadata, classe: `${label} — Semestre 1` };
      const s1Header = addBannerToPage(pdf, s1Meta);
      addImageToPage(pdf, s1Img, s1Header, label, '(S1)');

      // ── S2 page: info columns + S2 weeks + annual columns ──
      const s2Canvas = composeHalfCanvas(canvas, infoEndX, splitX, canvasWidth, canvasHeight);
      const s2Img = s2Canvas.toDataURL('image/png');

      pdf.addPage('l', 'pt', 'a4');
      const s2Meta = { ...metadata, classe: `${label} — Semestre 2` };
      const s2Header = addBannerToPage(pdf, s2Meta);
      addImageToPage(pdf, s2Img, s2Header, label, '(S2)');
    } else {
      // Fallback: no separator found — single page
      const imgData = canvas.toDataURL('image/png');
      if (!isFirstPage) pdf.addPage('l', 'pt', 'a4');
      isFirstPage = false;
      const pageMeta = { ...metadata, classe: label };
      const headerHeight = addBannerToPage(pdf, pageMeta);
      addImageToPage(pdf, imgData, headerHeight, label, '');
    }
  }
}

/**
 * Export multiple sections (one per class) into a single PDF.
 * Each class is split into S1 and S2 pages for easy printing.
 * sections: [{ element: HTMLElement, label: string }]
 */
export async function exportMultiPagePDF(sections, filename, metadata = {}) {
  if (!sections.length) return;

  showToast('Génération du PDF en cours...');

  const pdf = new jsPDF('l', 'pt', 'a4');
  await processMultiPageSections(pdf, sections, metadata);
  pdf.save(filename);

  showToast('Export PDF terminé', 2500);
}

/**
 * Same as exportMultiPagePDF but returns a Blob.
 */
export async function exportMultiPagePDFBlob(sections, metadata = {}) {
  if (!sections.length) return null;

  const pdf = new jsPDF('l', 'pt', 'a4');
  await processMultiPageSections(pdf, sections, metadata);
  return pdf.output('blob');
}

export default exportToPDF;
