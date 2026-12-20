
require("dotenv").config();

const express = require("express");
const pool = require("./src/config/db");
const cors = require("cors");

const app = express();
const authenticate = require("./src/middleware/authenticate");
const authorizeTenant = require("./src/middleware/authorizeTenant");
const authorizeRole = require("./src/middleware/authorizeRole");
const reportRoutes = require("./src/modules/reports/report.routes");
const merchantRoutes = require("./src/modules/merchants/merchant.routes");

const authRoutes = require("./src/modules/auth/auth.routes");
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Tenant-Id"
    ],
    credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use(
    "/api/reports",
    authenticate,
    authorizeTenant,
    authorizeRole("ADMIN", "ANALYST"),
    reportRoutes
);
app.use(
    "/api/merchants",
    authenticate,
    authorizeTenant,
    merchantRoutes
);
app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        message: "FinSight API is running",
    });
});

app.get("/api/test-auth", authenticate, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authentication successful",
        user: req.user,
    });
});

app.get(
    "/api/test-tenant",
    authenticate,
    authorizeTenant,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Tenant authorization successful",
            user: req.user,
            tenant: req.tenant,
        });
    }
);

app.get(
    "/api/test-admin",
    authenticate,
    authorizeTenant,
    authorizeRole("ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Admin authorization successful",
            user: req.user,
            tenant: req.tenant,
        });
    }
);
app.get("/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW() AS database_time");

        res.json({
            status: "OK",
            database: "Connected",
            timestamp: result.rows[0].database_time,
        });
    } catch (error) {
        console.error("Database health check failed:", error.message);

        res.status(500).json({
            status: "ERROR",
            database: "Disconnected",
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`FinSight API running on port ${PORT}`);
});
