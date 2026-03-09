import { jsPDF } from "jspdf";
import "jspdf-autotable";
import ExcelJS from "exceljs";

// Extend jsPDF with autoTable for TypeScript
declare module "jspdf" {
  interface jsPDF {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    autoTable: (options: any) => jsPDF;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const exportToExcel = async (data: any[], filename: string) => {
  if (!data || data.length === 0) return;

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Sheet1");

  // Add keys as header row
  const headers = Object.keys(data[0]);
  const headerRow = worksheet.addRow(headers);

  // Style header row (optional but nice match to previous look)
  headerRow.font = { bold: true };

  // Add data rows
  data.forEach((item) => {
    worksheet.addRow(Object.values(item));
  });

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();

  // Trigger download
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${filename}.xlsx`;
  anchor.click();
  window.URL.revokeObjectURL(url);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((item) =>
      headers
        .map((header) => {
          const value = item[header] === null || item[header] === undefined ? "" : item[header];
          const stringValue = String(value).replace(/"/g, '""');
          return `"${stringValue}"`;
        })
        .join(","),
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const exportToPDF = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[],
  filename: string,
  title: string,
  headers: string[][],
) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text(title, 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);

  doc.autoTable({
    startY: 30,
    head: headers,
    body: data.map((item) => Object.values(item)),
    theme: "striped",
    headStyles: { fillColor: [40, 167, 69] }, // Suntrust Green-ish
    margin: { top: 30 },
  });

  doc.save(`${filename}.pdf`);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const downloadReceipt = (data: any, type: "transaction" | "biller") => {
  const doc = new jsPDF();
  const primaryColor = [6, 92, 40]; // Suntrust Green (#065c28)

  // Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 40, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text("TRANSACTION RECEIPT", 105, 25, { align: "center" });

  // Subheader
  doc.setFontSize(10);
  doc.text(`Generated on ${new Date().toLocaleString()}`, 105, 33, {
    align: "center",
  });

  // Main Content
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Transaction Details", 20, 55);

  doc.setDrawColor(200, 200, 200);
  doc.line(20, 58, 190, 58);

  const startY = 65;
  const lineHeight = 10;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  let rows: [string, string][] = [];

  if (type === "transaction") {
    rows = [
      ["Transaction ID", data.transaction_id || "N/A"],
      ["Reference", data.reference || "N/A"],
      ["Date", new Date(data.date_created_time).toLocaleString()],
      [
        "Amount",
        `NGN ${parseFloat(data.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      ],
      ["Type", data.transaction_type],
      ["Status", data.status.toUpperCase()],
      ["Sender", data.originator_account_name || "N/A"],
      ["Sender Account", data.originator_account_number || "N/A"],
      ["Receiver", data.beneficiary_account_name || "N/A"],
      ["Receiver Account", data.beneficiary_account_number || "N/A"],
      ["Narration", data.narration || "N/A"],
    ];
  } else {
    rows = [
      ["Payment Reference", data.paymentReference || "N/A"],
      ["Date", new Date(data.date_created_time).toLocaleString()],
      [
        "Amount",
        `NGN ${parseFloat(data.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      ],
      ["Biller", data.subCategoryBiller.replace(/_/g, " ")],
      ["Package", data.packageSlug.replace(/_/g, " ")],
      ["Type", data.billerType.replace(/_/g, " ")],
      ["Status", data.status.toUpperCase()],
      ["Customer Name", data.customerName],
      ["Customer ID", data.customer_id],
      ["Channel", data.channel],
    ];
  }

  rows.forEach((row, index) => {
    const y = startY + index * lineHeight;
    doc.setFont("helvetica", "bold");
    doc.text(row[0], 20, y);
    doc.setFont("helvetica", "normal");
    doc.text(String(row[1]), 70, y);
  });

  // Footer
  const footerY = 280;
  doc.setDrawColor(200, 200, 200);
  doc.line(20, footerY - 5, 190, footerY - 5);
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(
    "Thank you for banking with Suntrust. This is an official electronic receipt.",
    105,
    footerY,
    { align: "center" },
  );

  const fileName =
    type === "transaction"
      ? `Receipt_${data.transaction_id || "Transaction"}.pdf`
      : `Receipt_${data.paymentReference || "Biller"}.pdf`;

  doc.save(fileName);
};
