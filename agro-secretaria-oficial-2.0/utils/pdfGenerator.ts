import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ServiceRequest } from '../types';

export const generatePDF = (data: ServiceRequest[], filterTitle: string) => {
  const doc = new jsPDF('l'); // Landscape orientation

  // Header
  // Changed from Emerald 500 (16, 185, 129) to Emerald 900 (6, 78, 59) to match App Sidebar
  doc.setFillColor(6, 78, 59); 
  doc.rect(0, 0, 297, 40, 'F'); // Width 297 for A4 Landscape
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text('Prefeitura Municipal de Araruna', 148.5, 15, { align: 'center' }); // Centered
  
  doc.setFontSize(14);
  doc.text('Secretaria de Agricultura - Relatório de Serviços', 148.5, 25, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 148.5, 33, { align: 'center' });

  // Filter Info
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(11);
  doc.text(`Filtro Aplicado: ${filterTitle}`, 14, 50);

  // Table
  // Added columns: Condutor, Tipo Máq.
  const tableColumn = ["Agricultor", "Localidade", "Serviço", "Condutor", "Máquina", "Data Sol.", "Envio/Conclusão", "Status"];
  const tableRows: any[] = [];

  data.forEach(ticket => {
    const ticketData = [
      ticket.farmerName,
      ticket.address,
      ticket.serviceType,
      ticket.machineOperator || '-',
      ticket.machineOwnership || '-',
      new Date(ticket.requestDate).toLocaleDateString('pt-BR'), // Data Solicitação
      ticket.sentDate ? new Date(ticket.sentDate).toLocaleDateString('pt-BR') : '-', // Envio/Conclusão
      ticket.status,
    ];
    tableRows.push(ticketData);
  });

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 55,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 }, // Smaller font to fit more columns
    // Changed headStyles fillColor to match the header (Emerald 900)
    headStyles: { fillColor: [6, 78, 59], textColor: 255, fontStyle: 'bold', halign: 'center' },
    columnStyles: {
        0: { halign: 'left', cellWidth: 40 },   // Agricultor
        1: { halign: 'left', cellWidth: 40 },   // Localidade
        2: { halign: 'left', cellWidth: 30 },   // Serviço
        3: { halign: 'left', cellWidth: 30 },   // Condutor
        4: { halign: 'center', cellWidth: 20 }, // Máquina
        5: { halign: 'center', cellWidth: 25 }, // Data Sol.
        6: { halign: 'center', cellWidth: 25 }, // Envio/Conclusão
        7: { halign: 'center', cellWidth: 25 }, // Status
    },
    alternateRowStyles: { fillColor: [240, 253, 244] },
  });

  doc.save(`relatorio_agricultura_${new Date().toISOString().slice(0,10)}.pdf`);
};