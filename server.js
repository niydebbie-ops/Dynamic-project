require("dotenv").config();

const fs = require("fs");
const path = require("path");
const express = require("express");
const connectDatabase = require("./src/config/db");
const authRoutes = require("./src/routes/auth");
const serviceRoutes = require("./src/routes/services");
const inquiryRoutes = require("./src/routes/inquiries");
const seedServices = require("./src/seeders/seedServices");

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";
const uploadsPath = path.join(__dirname, "public", "uploads", "services");

fs.mkdirSync(uploadsPath, { recursive: true });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Dynamic Travel Agency API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/inquiries", inquiryRoutes);

app.get("/admin", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

async function startServer() {
  try {
    await connectDatabase();
    await seedServices();

    app.listen(PORT, HOST, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
