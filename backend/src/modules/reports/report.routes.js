
const express = require("express");

const {
    createReport,
    getReportCatalog,
    getReports,
    getReportById,
    downloadReport,
    getSummary
} = require("./report.controller");

const router = express.Router();

// GET /api/reports/catalog
router.get("/catalog", getReportCatalog);

// GET /api/reports/:id
router.get("/:id", getReportById);

// GET /api/reports
router.get("/", getReports);

// POST /api/reports
router.post("/", createReport);

// GET /api/reports/:id/download
router.get("/:id/download", downloadReport);

//GET /api/reports/metrics/summary
router.get("/metrics/summary", getSummary)

module.exports = router;
