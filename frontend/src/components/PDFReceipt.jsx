// PDFReceipt.jsx - COMPLETELY WORKING VERSION
import jsPDF from 'jspdf';
import { applyPlugin, autoTable } from 'jspdf-autotable';

export const generatePDFReceipt = async (prediction, imageFile, patientName = "Patient") => {
  console.log("Starting PDF generation...");
  
  // ✅ Apply the plugin to jsPDF (this enables doc.autoTable)
  applyPlugin(jsPDF);
  
  // Now create the document - doc.autoTable will work!
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });
  
  // Header
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 210, 45, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('DIABETIC RETINOPATHY', 105, 20, { align: 'center' });
  doc.setFontSize(12);
  doc.text('AI DIAGNOSTIC REPORT', 105, 32, { align: 'center' });
  doc.setFontSize(8);
  doc.text('Powered by EfficientNetB3 Deep Learning Model', 105, 40, { align: 'center' });
  
  // Reset color
  doc.setTextColor(0, 0, 0);
  
  // Report ID and Date
  const reportId = `DR-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const reportDate = new Date().toLocaleString();
  
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`Report ID: ${reportId}`, 20, 60);
  doc.text(`Date: ${reportDate}`, 20, 67);
  
  // Patient Information Section
  doc.setFillColor(240, 240, 240);
  doc.rect(20, 75, 170, 35, 'F');
  
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text('Patient Information', 25, 88);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Name: ${patientName}`, 25, 98);
  doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 120, 98);
  
  // Diagnosis Results Section
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Diagnosis Results', 20, 125);
  
  // Color coding for severity
  let severityColor;
  let severityText;
  const classId = prediction.prediction.class_id;
  
  if (classId === 0) {
    severityColor = [34, 197, 94];
    severityText = 'NORMAL';
  } else if (classId === 1) {
    severityColor = [234, 179, 8];
    severityText = 'MILD';
  } else if (classId === 2) {
    severityColor = [249, 115, 22];
    severityText = 'MODERATE';
  } else if (classId === 3) {
    severityColor = [239, 68, 68];
    severityText = 'SEVERE';
  } else {
    severityColor = [139, 92, 246];
    severityText = 'PROLIFERATIVE';
  }
  
  // Diagnosis box
  doc.setFillColor(severityColor[0], severityColor[1], severityColor[2]);
  doc.setDrawColor(severityColor[0], severityColor[1], severityColor[2]);
  doc.roundedRect(20, 132, 170, 35, 5, 5, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(prediction.prediction.class, 105, 149, { align: 'center' });
  doc.setFontSize(11);
  doc.text(`Confidence: ${prediction.prediction.confidence_percentage}`, 105, 160, { align: 'center' });
  
  // Add image
  let imageAdded = false;
  if (imageFile && imageFile instanceof File) {
    try {
      const imgData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
      doc.addImage(imgData, 'JPEG', 20, 177, 50, 50);
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('Retinal Scan', 45, 232, { align: 'center' });
      imageAdded = true;
    } catch (e) {
      console.log('Could not add image');
    }
  }
  
  // Detailed Analysis
  const startX = imageAdded ? 85 : 20;
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text('Detailed Analysis', startX, 190);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  let yPos = 200;
  
  const affectedAreas = prediction.affected_areas || { microaneurysms: 0, hemorrhages: 0, exudates: 0 };
  
  const details = [
    `• DR Stage: ${prediction.prediction.class}`,
    `• Severity Level: ${severityText}`,
    `• Confidence Score: ${prediction.prediction.confidence_percentage}`,
    `• Microaneurysms: ${affectedAreas.microaneurysms}%`,
    `• Hemorrhages: ${affectedAreas.hemorrhages}%`,
    `• Exudates: ${affectedAreas.exudates}%`,
  ];
  
  details.forEach(detail => {
    doc.text(detail, startX, yPos);
    yPos += 6;
  });
  
  // ✅ THIS WILL WORK NOW because we used applyPlugin
  const tableY = imageAdded ? 245 : 210;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Top Predictions', 20, tableY);
  
  const tableData = prediction.top_3_predictions.map(p => [p.class, p.percentage]);
  
  doc.autoTable({
    startY: tableY + 5,
    head: [['DR Stage', 'Confidence']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    margin: { left: 20 },
    columnStyles: {
      0: { cellWidth: 100 },
      1: { cellWidth: 50, halign: 'center' }
    }
  });
  
  // Recommendations
  let finalY = doc.lastAutoTable?.finalY || 260;
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Medical Recommendations', 20, finalY + 10);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const recommendationText = prediction.recommendation || "Consult with an ophthalmologist for further evaluation.";
  const splitRecommendation = doc.splitTextToSize(recommendationText, 170);
  doc.text(splitRecommendation, 25, finalY + 20);
  
  // Footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text('This report is AI-generated and should be reviewed by a qualified ophthalmologist.', 105, pageHeight - 10, { align: 'center' });
  doc.text(`Generated by RetinaAI - Diabetic Retinopathy Detection System`, 105, pageHeight - 5, { align: 'center' });
  
  // Save PDF
  const safeFileName = patientName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const fileName = `DR_Report_${safeFileName}_${Date.now()}.pdf`;
  doc.save(fileName);
  console.log("PDF saved:", fileName);
  
  return true;
};