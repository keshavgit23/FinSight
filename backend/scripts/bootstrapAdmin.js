
require("dotenv").config();

const pool = require("../src/config/db");
const bcrypt = require("bcrypt");

const bootstrapAdmin = async () => {
    const tenantId = Number(process.env.BOOTSTRAP_TENANT_ID);
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

    if (!Number.isSafeInteger(tenantId) || tenantId <= 0) {
        throw new Error("Valid BOOTSTRAP_TENANT_ID is required");
    }

    if (!email || !password) {
        throw new Error("Bootstrap email and password are required");
    }

    if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
        throw new Error("Password must be 12–72 UTF-8 bytes");
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const tenant = await client.query(
            `SELECT id
             FROM tenants
             WHERE id = $1 AND status = 'ACTIVE'
             FOR UPDATE`,
            [tenantId]
        );

        if (tenant.rowCount === 0) {
            throw new Error("Active tenant not found");
        }

        const existingUser = await client.query(
            `SELECT id FROM users WHERE LOWER(email) = $1`,
            [email]
        );

        if (existingUser.rowCount > 0) {
            throw new Error("User already exists; bootstrap aborted");
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const userResult = await client.query(
            `INSERT INTO users (email, password_hash)
             VALUES ($1, $2)
             RETURNING id`,
            [email, passwordHash]
        );

        const userId = userResult.rows[0].id;

        await client.query(
            `INSERT INTO tenant_memberships (user_id, tenant_id, role)
             VALUES ($1, $2, 'ADMIN')`,
            [userId, tenantId]
        );

        await client.query("COMMIT");

        console.log("Bootstrap ADMIN created successfully.");
        console.log(`User ID: ${userId}`);
        console.log(`Tenant ID: ${tenantId}`);

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

bootstrapAdmin()
    .catch((error) => {
        console.error("Bootstrap failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
