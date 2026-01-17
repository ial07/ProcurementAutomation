import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface POData {
  po_number: string;
  created_at: string;
  total_amount: number;
  currency: string;
  notes?: string | null;
}

interface VendorData {
  name: string;
  address?: string | null;
  email: string;
  phone?: string | null;
}

interface PRData {
  description: string;
  requester_name: string;
}

export class PdfService {
  async generatePOPdf(
    po: POData,
    vendor: VendorData,
    pr: PRData
  ): Promise<ArrayBuffer> {
    const doc = new jsPDF();

    // -- Header --
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("PURCHASE ORDER", 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`PO Number: ${po.po_number}`, 14, 30);
    doc.text(`Date: ${new Date(po.created_at).toLocaleDateString()}`, 14, 35);

    // -- Vendor Details --
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("Vendor:", 14, 50);
    doc.setFontSize(10);
    doc.text(vendor.name, 14, 56);
    doc.text(vendor.address || "N/A", 14, 61);
    doc.text(`Email: ${vendor.email}`, 14, 66);
    doc.text(`Phone: ${vendor.phone || "N/A"}`, 14, 71);

    // -- Ship To (Internal) --
    doc.setFontSize(12);
    doc.text("Ship To:", 120, 50);
    doc.setFontSize(10);
    doc.text("Procurement Dept.", 120, 56);
    doc.text("123 Corporate Drive", 120, 61);
    doc.text("Jakarta, Indonesia", 120, 66);
    doc.text(`Attn: ${pr.requester_name}`, 120, 71);

    // -- Items Table (Single Item for MVP based on PR description) --
    const tableData = [
      [
        "1",
        pr.description.substring(0, 50) +
          (pr.description.length > 50 ? "..." : ""),
        "1",
        `${po.currency} ${po.total_amount.toLocaleString()}`,
        `${po.currency} ${po.total_amount.toLocaleString()}`,
      ],
    ];

    autoTable(doc, {
      startY: 85,
      head: [["#", "Description", "Qty", "Unit Price", "Total"]],
      body: tableData,
      theme: "grid",
      headStyles: { fillColor: [66, 66, 66] },
    });

    // -- Totals --
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.text(
      `Total: ${po.currency} ${po.total_amount.toLocaleString()}`,
      195,
      finalY,
      { align: "right" }
    );

    // -- Notes --
    if (po.notes) {
      doc.setFontSize(10);
      doc.text("Notes:", 14, finalY + 10);
      doc.setFont("helvetica", "italic");
      doc.text(po.notes, 14, finalY + 16);
    }

    // -- Footer --
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 150, 150);
    doc.text(
      "Authorized Signature: _______________________",
      14,
      doc.internal.pageSize.height - 30
    );
    doc.text(
      "This is a computer-generated document.",
      105,
      doc.internal.pageSize.height - 10,
      { align: "center" }
    );

    return doc.output("arraybuffer");
  }
}
