const express = require("express");
const Inquiry = require("../models/Inquiry");
const { requireAdmin } = require("../middleware/adminAuth");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const inquiry = await Inquiry.create({
      fullName: req.body.fullName,
      phone: req.body.phone,
      email: req.body.email,
      serviceInterest: req.body.serviceInterest,
      travelDate: req.body.travelDate,
      message: req.body.message
    });

    res.status(201).json({
      message: "Inquiry submitted successfully.",
      inquiry
    });
  } catch (error) {
    res.status(400).json({
      message: "Please provide all required details."
    });
  }
});

router.get("/", requireAdmin, async (_req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch inquiries." });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      {
        fullName: req.body.fullName,
        phone: req.body.phone,
        email: req.body.email,
        serviceInterest: req.body.serviceInterest,
        travelDate: req.body.travelDate,
        message: req.body.message,
        status: req.body.status
      },
      { new: true, runValidators: true }
    );

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found." });
    }

    res.json({
      message: "Inquiry updated successfully.",
      inquiry
    });
  } catch (error) {
    res.status(400).json({ message: "Failed to update inquiry." });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found." });
    }

    res.json({ message: "Inquiry deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete inquiry." });
  }
});

module.exports = router;
