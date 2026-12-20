const { downloadReport } = require("./report.storage");
const { pipeline } = require("stream/promises");
const { validateReportRequest } = require("./report.validation");

const {
    createReportJob,
    getReportHistory,
    getReportById,
} = require("./report.service");

// Report catalogue
const REPORT_CATALOG = [
    {
        type: "TRANSACTIONS",
        name: "Transaction Report",
        description: "Export transaction records with selected filters.",
        format: ["CSV"],
        filters: [
            "merchantId",
            "status",
            "paymentMethod",
            "from",
            "to",
        ],
    },
];

const getReportCatalog = async (req, res, next) => {
    try {
        return res.status(200).json({
            success: true,
            data: REPORT_CATALOG,
        });
    } catch (error) {
        next(error);
    }
};

// Get report history
const getReports = async (req, res, next) => {
    try {
        const reports = await getReportHistory({
            tenantId: req.tenant.id,
        });

        return res.status(200).json({
            success: true,
            data: reports,
        });
    } catch (error) {
        next(error);
    }
};


const getReportByIdController = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate that ID is a positive integer.
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID",
            });
        }

        const report = await getReportById({
            reportId: id,
            tenantId: req.tenant.id,
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: report,
        });
    } catch (error) {
        next(error);
    }
};


const downloadReportController = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate report ID.
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID",
            });
        }

        // Verify report belongs to authenticated tenant.
        const report = await getReportById({
            reportId: id,
            tenantId: req.tenant.id,
        });

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }

        // Only completed reports can be downloaded.
        if (report.status !== "COMPLETED") {
            return res.status(409).json({
                success: false,
                message: "Report is not ready for download",
            });
        }

        if (!report.file_key) {
            return res.status(404).json({
                success: false,
                message: "Report file not found",
            });
        }

        // Retrieve CSV from RustFS.
        const file = await downloadReport(report.file_key);

        res.setHeader("Content-Type", "text/csv");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="report-${report.id}.csv"`
        );

        if (file.ContentLength !== undefined) {
            res.setHeader("Content-Length", file.ContentLength);
        }

        await pipeline(file.Body, res);

    } catch (error) {
        if (res.headersSent) {
            res.destroy(error);
            return;
        }

        next(error);
    }
};

// Create report
const createReport = async (req, res, next) => {
    try {
        const errors = validateReportRequest(req.body);

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid report request",
                errors,
            });
        }

        const {
            reportType,
            format = "CSV",
            filters = {},
        } = req.body;

        const reportJob = await createReportJob({
            tenantId: req.tenant.id,
            reportType,
            format,
            filters,
        });
        console.log("Report Job: ", reportJob);

        if (!reportJob) {
            return res.status(400).json({
                success: false,
                message: "Merchant does not belong to the selected tenant",
            });
        }

        return res.status(202).json({
            success: true,
            message: "Report request accepted",
            data: reportJob,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createReport,
    getReportCatalog,
    getReports,
    getReportById: getReportByIdController,
    downloadReport: downloadReportController,
};
