const express = require("express");
const Service = require("../models/Service");
const { requireAdmin } = require("../middleware/adminAuth");
const { imageUpload, removeUploadedFile } = require("../utils/serviceUploads");

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const services = await Service.find().sort({ featured: -1, title: 1 });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch services." });
  }
});

router.post("/", requireAdmin, imageUpload.single("image"), async (req, res) => {
  try {
    const service = await Service.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      imageUrl: req.file ? `/uploads/services/${req.file.filename}` : "",
      featured: Boolean(req.body.featured)
    });

    res.status(201).json({
      message: "Service created successfully.",
      service
    });
  } catch (error) {
    if (req.file) {
      removeUploadedFile(`/uploads/services/${req.file.filename}`);
    }

    res.status(400).json({ message: "Please provide valid service details." });
  }
});

router.put("/:id", requireAdmin, imageUpload.single("image"), async (req, res) => {
  try {
    const existingService = await Service.findById(req.params.id);

    if (!existingService) {
      if (req.file) {
        removeUploadedFile(`/uploads/services/${req.file.filename}`);
      }

      return res.status(404).json({ message: "Service not found." });
    }

    const nextImageUrl = req.file ? `/uploads/services/${req.file.filename}` : existingService.imageUrl;

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        description: req.body.description,
        category: req.body.category,
        imageUrl: nextImageUrl,
        featured: Boolean(req.body.featured)
      },
      { new: true, runValidators: true }
    );

    if (req.file && existingService.imageUrl) {
      removeUploadedFile(existingService.imageUrl);
    }

    res.json({
      message: "Service updated successfully.",
      service
    });
  } catch (error) {
    if (req.file) {
      removeUploadedFile(`/uploads/services/${req.file.filename}`);
    }

    res.status(400).json({ message: "Failed to update service." });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found." });
    }

    if (service.imageUrl) {
      removeUploadedFile(service.imageUrl);
    }

    res.json({ message: "Service deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete service." });
  }
});

router.use((error, _req, res, next) => {
  if (error && error.message) {
    res.status(400).json({ message: error.message });
    return;
  }

  next(error);
});

module.exports = router;
