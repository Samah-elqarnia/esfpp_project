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

export async function exportToPDF(elementOrRef, filename, metadata = {}) {
  const el = elementOrRef?.current || (typeof elementOrRef === 'string' ? document.querySelector(elementOrRef) : elementOrRef);
  if (!el) throw new Error('Element to export not found');

  showToast('Génération du PDF en cours...');

  const canvas = await html2canvas(el, { scale: 2 });
  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF('l', 'pt', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Add header
  const headerLines = [];
  if (metadata.filiere) headerLines.push(`Filière: ${metadata.filiere}`);
  if (metadata.semestre) headerLines.push(`Semestre: ${metadata.semestre}`);
  if (metadata.annee) headerLines.push(`Année: ${metadata.annee}`);
  if (metadata.enseignant) headerLines.push(`Enseignant: ${metadata.enseignant}`);
  headerLines.push(`Exporté le: ${new Date().toLocaleString()}`);

  pdf.setFontSize(10);
  let y = 20;
  headerLines.forEach((line) => {
    pdf.text(line, 20, y);
    y += 12;
  });

  // Image
  const imgProps = pdf.getImageProperties(imgData);
  const imgWidth = pageWidth - 40;
  const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

  pdf.addImage(imgData, 'PNG', 20, y + 10, imgWidth, imgHeight);

  pdf.save(filename);

  showToast('Export PDF terminé', 2500);
}

export default exportToPDF;
