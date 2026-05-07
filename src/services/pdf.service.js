import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

const pdfDirectory = path.join(process.cwd(), "uploads", "deliverynotes");

const formatDate = (value) => {
  if (!value) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB").format(new Date(value));
};

const displayUserName = (user) => {
  const fullName = `${user?.name || ""} ${user?.lastName || ""}`.trim();
  return fullName || user?.email || "Unknown user";
};

const addressLine = (address = {}) => {
  return [
    address.street,
    address.number,
    address.postal,
    address.city,
    address.province,
  ]
    .filter(Boolean)
    .join(", ");
};

const normalizeSignature = (signatureData) => {
  if (!signatureData) {
    return null;
  }

  const base64 = signatureData.includes(",")
    ? signatureData.split(",").pop()
    : signatureData;

  return Buffer.from(base64, "base64");
};

const drawSectionTitle = (doc, title) => {
  doc.moveDown();
  doc.fontSize(14).font("Helvetica-Bold").text(title);
  doc.moveDown(0.4);
  doc.fontSize(10).font("Helvetica");
};

const drawKeyValue = (doc, label, value) => {
  doc.font("Helvetica-Bold").text(`${label}: `, { continued: true });
  doc.font("Helvetica").text(value || "-");
};

const drawDeliveryNotePdf = (doc, deliveryNote) => {
  doc.fontSize(20).font("Helvetica-Bold").text("Delivery Note", {
    align: "center",
  });
  doc.moveDown();

  drawSectionTitle(doc, "General");
  drawKeyValue(doc, "Reference", deliveryNote._id?.toString());
  drawKeyValue(doc, "Format", deliveryNote.format);
  drawKeyValue(doc, "Work date", formatDate(deliveryNote.workDate));
  drawKeyValue(doc, "Description", deliveryNote.description);

  drawSectionTitle(doc, "User");
  drawKeyValue(doc, "Name", displayUserName(deliveryNote.user));
  drawKeyValue(doc, "Email", deliveryNote.user?.email);

  drawSectionTitle(doc, "Client");
  drawKeyValue(doc, "Name", deliveryNote.client?.name);
  drawKeyValue(doc, "CIF", deliveryNote.client?.cif);
  drawKeyValue(doc, "Email", deliveryNote.client?.email);
  drawKeyValue(doc, "Address", addressLine(deliveryNote.client?.address));

  drawSectionTitle(doc, "Project");
  drawKeyValue(doc, "Name", deliveryNote.project?.name);
  drawKeyValue(doc, "Code", deliveryNote.project?.projectCode);
  drawKeyValue(doc, "Email", deliveryNote.project?.email);
  drawKeyValue(doc, "Address", addressLine(deliveryNote.project?.address));

  drawSectionTitle(doc, deliveryNote.format === "material" ? "Materials" : "Hours");

  if (deliveryNote.format === "material") {
    if (deliveryNote.material) {
      drawKeyValue(doc, "Material", deliveryNote.material);
      drawKeyValue(doc, "Quantity", deliveryNote.quantity?.toString());
      drawKeyValue(doc, "Unit", deliveryNote.unit);
    }

    for (const item of deliveryNote.materials || []) {
      doc.text(`- ${item.material}: ${item.quantity} ${item.unit}`);
    }
  }

  if (deliveryNote.format === "hours") {
    drawKeyValue(doc, "Total hours", deliveryNote.hours?.toString());

    for (const worker of deliveryNote.workers || []) {
      doc.text(`- ${worker.name}: ${worker.hours} h`);
    }
  }

  drawSectionTitle(doc, "Signature");
  drawKeyValue(doc, "Signed", deliveryNote.signed ? "Yes" : "No");
  drawKeyValue(doc, "Signed at", deliveryNote.signedAt ? formatDate(deliveryNote.signedAt) : "-");

  if (deliveryNote.signatureData) {
    try {
      const signatureBuffer = normalizeSignature(deliveryNote.signatureData);
      doc.moveDown(0.5);
      doc.image(signatureBuffer, {
        fit: [220, 90],
      });
    } catch (error) {
      doc.text("Signature image could not be rendered.");
    }
  }
};

export const getDeliveryNotePdfPaths = (deliveryNoteId) => {
  const fileName = `${deliveryNoteId}.pdf`;

  return {
    relativePath: `uploads/deliverynotes/${fileName}`,
    absolutePath: path.join(pdfDirectory, fileName),
  };
};

export const generateDeliveryNotePdfFile = async (deliveryNote) => {
  await fs.promises.mkdir(pdfDirectory, { recursive: true });

  const { relativePath, absolutePath } = getDeliveryNotePdfPaths(deliveryNote._id);

  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const output = fs.createWriteStream(absolutePath);

    output.on("finish", resolve);
    output.on("error", reject);
    doc.on("error", reject);

    doc.pipe(output);
    drawDeliveryNotePdf(doc, deliveryNote);
    doc.end();
  });

  return relativePath;
};

export const pipeDeliveryNotePdf = (deliveryNote, writableStream) => {
  const doc = new PDFDocument({ margin: 50 });

  doc.pipe(writableStream);
  drawDeliveryNotePdf(doc, deliveryNote);
  doc.end();
};
