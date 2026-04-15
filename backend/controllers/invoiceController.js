const Project = require("../models/project");
const TimeLog = require("../models/timeLog");
const Invoice = require("../models/invoice");
const PDFDocument = require("pdfkit");

exports.downloadInvoice = async (req, res) => {
  try {
    const projectId = req.params.id;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const logs = await TimeLog.find({ projectId });
    const totalSeconds = logs.reduce((sum, log) => sum + (log.duration || 0), 0);
    const totalHours = totalSeconds / 3600;
    const totalAmount = totalHours * (project.hourlyRate || 0);

    // ── Generate PDF ──
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=invoice-${projectId}.pdf`);
    doc.pipe(res);

    // ── PDF Header ──
    doc.rect(0, 0, doc.page.width, 80).fill("#4f46e5");
    doc.fillColor("#ffffff")
       .fontSize(28).font("Helvetica-Bold")
       .text("INVOICE", 50, 25, { align: "left" });
    doc.fontSize(11).font("Helvetica")
       .text("Tracklify — Professional Freelance Management", 50, 55, { align: "left" });

    doc.fillColor("#111827").moveDown(3);

    // ── Invoice Details ──
    doc.fontSize(11).font("Helvetica-Bold").text("Invoice Details", 50, 110);
    doc.moveTo(50, 126).lineTo(545, 126).stroke("#e5e7eb");

    const details = [
      ["Project", project.projectTitle],
      ["Description", project.description || "N/A"],
      ["Date", new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })],
      ["Invoice ID", projectId.substring(0, 8).toUpperCase()],
    ];

    let y = 135;
    details.forEach(([label, value]) => {
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#6b7280").text(label, 50, y);
      doc.font("Helvetica").fontSize(10).fillColor("#111827").text(value, 180, y);
      y += 22;
    });

    // ── Billing Table ──
    doc.moveDown(1.5);
    y += 20;

    // Table header
    doc.rect(50, y, 495, 32).fill("#f3f4f6");
    doc.font("Helvetica-Bold").fontSize(10).fillColor("#374151");
    doc.text("Description", 60, y + 10);
    doc.text("Hours", 320, y + 10, { width: 80, align: "right" });
    doc.text("Rate (₹/hr)", 400, y + 10, { width: 80, align: "right" });
    doc.text("Amount (₹)", 480, y + 10, { width: 65, align: "right" });

    y += 32;
    doc.rect(50, y, 495, 32).fill("#ffffff").stroke("#e5e7eb");
    doc.font("Helvetica").fontSize(10).fillColor("#111827");
    doc.text("Billable Hours", 60, y + 10);
    doc.text(totalHours.toFixed(2), 320, y + 10, { width: 80, align: "right" });
    doc.text(project.hourlyRate || 0, 400, y + 10, { width: 80, align: "right" });
    doc.text(totalAmount.toFixed(2), 480, y + 10, { width: 65, align: "right" });

    y += 40;
    // Total row
    doc.rect(380, y, 165, 36).fill("#4f46e5");
    doc.font("Helvetica-Bold").fontSize(12).fillColor("#ffffff");
    doc.text("TOTAL DUE", 390, y + 10);
    doc.text(`₹${totalAmount.toFixed(2)}`, 460, y + 10, { width: 75, align: "right" });

    // ── Footer ──
    doc.fillColor("#9ca3af").font("Helvetica").fontSize(9)
       .text("Thank you for your business! — Tracklify | tracklify.app", 50, doc.page.height - 60, {
         align: "center",
         width: 495
       });

    doc.end();
  } catch (err) {
    console.error("PDF generation error:", err);
    if (!res.headersSent) {
      res.status(500).json({ message: "Error generating invoice PDF", error: err.message });
    }
  }
};

exports.createInvoice = async (req, res) => {
  try {
    const { projectId, hours, rate, amount, clientEmail } = req.body;

    const project = await Project.findById(projectId).populate("clientId");
    if (!project) return res.status(404).json({ message: "Project not found" });

    let finalClientId = project.clientId ? project.clientId._id : null;
    let finalClientEmail = project.clientId ? project.clientId.email : null;

    if (clientEmail) {
      const User = require("../models/user");
      const client = await User.findOne({ email: clientEmail.toLowerCase(), role: "client" });
      if (client) {
        finalClientId = client._id;
        finalClientEmail = client.email;
      } else {
        finalClientEmail = clientEmail;
      }
    }

    const invoice = await Invoice.create({
      projectId,
      clientId: finalClientId,
      clientEmail: finalClientEmail,
      freelancerId: req.user.id,
      totalHours: parseFloat(hours),
      hourlyRate: parseFloat(rate),
      totalAmount: parseFloat(amount),
      status: "UNPAID",
    });

    // Send notification to client
    if (finalClientId) {
      const Notification = require("../models/notification");
      await Notification.create({
        userId: finalClientId,
        message: `New invoice received for ₹${parseFloat(amount).toFixed(2)}`,
        projectId,
        type: "INVOICE_GENERATED",
      });
    }

    res.status(201).json(invoice);
  } catch (err) {
    console.error("Create invoice error:", err);
    res.status(500).json({ message: "Error creating invoice", error: err.message });
  }
};

exports.getClientInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ clientId: req.user.id })
      .populate("projectId", "projectTitle hourlyRate")
      .populate("freelancerId", "email name")
      .sort({ createdAt: -1 });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ message: "Error fetching invoices", error: err.message });
  }
};

exports.getFreelancerInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ freelancerId: req.user.id })
      .populate("projectId", "projectTitle hourlyRate")
      .populate("clientId", "email name")
      .sort({ createdAt: -1 });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ message: "Error fetching invoices", error: err.message });
  }
};