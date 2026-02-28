const PDFDocument = require("pdfkit");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

const generatePrescriptionPDF = async (prescription) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];

      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", async () => {
        try {
          const pdfBuffer = Buffer.concat(buffers);

          // Upload to cloudinary
          const uploadResult = await new Promise((res, rej) => {
            const uploadStream = cloudinary.uploader.upload_stream(
              {
                folder: "prescriptions",
                resource_type: "raw",
                format: "pdf",
                public_id: `prescription_${prescription._id}`,
              },
              (error, result) => {
                if (error) rej(error);
                else res(result);
              }
            );
            Readable.from(pdfBuffer).pipe(uploadStream);
          });

          resolve(uploadResult.secure_url);
        } catch (error) {
          reject(error);
        }
      });

      // ── Header ──────────────────────────────────────────
      doc
        .fontSize(22)
        .font("Helvetica-Bold")
        .text("Clinic Management System", { align: "center" });

      doc
        .fontSize(10)
        .font("Helvetica")
        .text("Smart Diagnosis & Prescription Portal", { align: "center" });

      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();

      // ── Prescription Info ────────────────────────────────
      doc.fontSize(12).font("Helvetica-Bold").text("Prescription Details");
      doc.moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Prescription ID: ${prescription._id}`)
        .text(
          `Date: ${new Date(prescription.createdAt).toLocaleDateString("en-PK", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}`
        );

      doc.moveDown();

      // ── Doctor Info ──────────────────────────────────────
      doc.fontSize(12).font("Helvetica-Bold").text("Doctor");
      doc.moveDown(0.5);
      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Name: Dr. ${prescription.doctor?.name || "N/A"}`)
        .text(`Email: ${prescription.doctor?.email || "N/A"}`);

      doc.moveDown();

      // ── Patient Info ─────────────────────────────────────
      doc.fontSize(12).font("Helvetica-Bold").text("Patient");
      doc.moveDown(0.5);
      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Name: ${prescription.patient?.name || "N/A"}`)
        .text(`Age: ${prescription.patient?.age || "N/A"}`)
        .text(`Gender: ${prescription.patient?.gender || "N/A"}`);

      doc.moveDown();

      // ── Diagnosis ────────────────────────────────────────
      if (prescription.diagnosis) {
        doc.fontSize(12).font("Helvetica-Bold").text("Diagnosis");
        doc.moveDown(0.5);
        doc.fontSize(10).font("Helvetica").text(prescription.diagnosis);
        doc.moveDown();
      }

      // ── Medicines ────────────────────────────────────────
      doc.fontSize(12).font("Helvetica-Bold").text("Prescribed Medicines");
      doc.moveDown(0.5);

      prescription.medicines.forEach((med, index) => {
        doc
          .fontSize(10)
          .font("Helvetica-Bold")
          .text(`${index + 1}. ${med.name}`);
        doc
          .fontSize(10)
          .font("Helvetica")
          .text(`   Dosage: ${med.dosage}`)
          .text(`   Frequency: ${med.frequency}`)
          .text(`   Duration: ${med.duration}`);

        if (med.instructions) {
          doc.text(`   Instructions: ${med.instructions}`);
        }
        doc.moveDown(0.5);
      });

      // ── Notes ────────────────────────────────────────────
      if (prescription.notes) {
        doc.moveDown(0.5);
        doc.fontSize(12).font("Helvetica-Bold").text("Doctor Notes");
        doc.moveDown(0.5);
        doc.fontSize(10).font("Helvetica").text(prescription.notes);
        doc.moveDown();
      }

      // ── AI Explanation ───────────────────────────────────
      if (prescription.aiExplanation) {
        doc.moveDown(0.5);
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();
        doc.fontSize(12).font("Helvetica-Bold").text("AI Generated Explanation");
        doc.moveDown(0.5);
        doc.fontSize(10).font("Helvetica").text(prescription.aiExplanation);
        doc.moveDown();
      }

      // ── Footer ───────────────────────────────────────────
      doc.moveDown(2);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("grey")
        .text(
          "This prescription was generated digitally. Please consult your doctor for any queries.",
          { align: "center" }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generatePrescriptionPDF };