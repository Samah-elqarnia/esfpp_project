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

  // Add header
  const headerLines = [];
  if (metadata.filiere) headerLines.push(`Filière: ${metadata.filiere}`);
  if (metadata.periode) headerLines.push(`Période: ${metadata.periode}`);
  if (metadata.annee) headerLines.push(`Année: ${metadata.annee}`);
  if (metadata.enseignant) headerLines.push(`Enseignant: ${metadata.enseignant}`);
  headerLines.push(`Exporté le: ${new Date().toLocaleString()}`);

  pdf.setFontSize(10);
  let y = 20;
  headerLines.forEach((line) => {
    pdf.text(line, 20, y);
    y += 12;
  });

  // Image scaling & multi-page logic
  const imgProps = pdf.getImageProperties(imgData);
  const imgWidth = pageWidth - 40;
  const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

  const maxFirstPageHeight = pageHeight - y - 30;

  if (imgHeight <= maxFirstPageHeight) {
    pdf.addImage(imgData, 'PNG', 20, y + 10, imgWidth, imgHeight);
  } else {
    pdf.addImage(imgData, 'PNG', 20, y + 10, imgWidth, imgHeight);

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

export default exportToPDF;
