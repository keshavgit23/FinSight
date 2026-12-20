
const pool = require("../../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken,
} = require("./token");

const registerUser = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    // Hash password before storing it.
    const passwordHash = await bcrypt.hash(password, 12);

    try {
        const result = await pool.query(
            `INSERT INTO users (email, password_hash)
             VALUES ($1, $2)
             RETURNING id, email, status, created_at`,
            [normalizedEmail, passwordHash]
        );

        return result.rows[0];

    } catch (error) {
        if (error.code === "23505") {
            const duplicateError = new Error("Email already registered");
            duplicateError.statusCode = 409;
            throw duplicateError;
        }

        throw error;
    }
};

const loginUser = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Find active user
    const userResult = await pool.query(
        `SELECT id, email, password_hash, status
         FROM users
         WHERE LOWER(email) = $1
           AND status = 'ACTIVE'`,
        [normalizedEmail]
    );

    if (userResult.rowCount === 0) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    const user = userResult.rows[0];

    // 2. Verify password
    const passwordMatches = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatches) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    // 3. Load active tenant memberships
    const membershipResult = await pool.query(
        `SELECT
            tm.tenant_id,
            tm.role,
            t.name AS tenant_name
         FROM tenant_memberships tm
         JOIN tenants t ON t.id = tm.tenant_id
         WHERE tm.user_id = $1
           AND t.status = 'ACTIVE'
         ORDER BY tm.tenant_id`,
        [user.id]
    );

    if (membershipResult.rowCount === 0) {
        const error = new Error("No active tenant membership");
        error.statusCode = 403;
        throw error;
    }

    // 4. Generate tokens
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken();

    const tokenHash = hashRefreshToken(refreshToken);
    const familyId = crypto.randomUUID();

    const refreshDays = Number(process.env.REFRESH_TOKEN_DAYS || 7);

    if (!Number.isFinite(refreshDays) || refreshDays <= 0) {
        throw new Error("Invalid REFRESH_TOKEN_DAYS configuration");
    }

    // 5. Persist refresh-token hash
    const tokenResult = await pool.query(
        `INSERT INTO refresh_tokens (
            user_id,
            family_id,
            token_hash,
            expires_at
         )
         VALUES ($1, $2, $3, NOW() + ($4 * INTERVAL '1 day'))
         RETURNING expires_at`,
        [user.id, familyId, tokenHash, refreshDays]
    );

    // 6. Return authenticated session
    return {
        user: {
            id: user.id,
            email: user.email,
        },
        memberships: membershipResult.rows,
        accessToken,
        refreshToken,
        refreshTokenExpiresAt: tokenResult.rows[0].expires_at,
        tokenType: "Bearer",
    };
};

const rotateRefreshToken = async ({ refreshToken }) => {
    if (!refreshToken || typeof refreshToken !== "string") {
        const error = new Error("Invalid refresh token");
        error.statusCode = 401;
        throw error;
    }

    const tokenHash = hashRefreshToken(refreshToken);
    const client = await pool.connect();

    let transactionActive = false;
    try {
        await client.query("BEGIN");
        transactionActive = true;

        // 1. Find and lock the submitted refresh token.
        const result = await client.query(
            `SELECT id, user_id, family_id, expires_at, revoked_at
             FROM refresh_tokens
             WHERE token_hash = $1
             FOR UPDATE`,
            [tokenHash]
        );

        if (result.rowCount === 0) {
            await client.query("ROLLBACK");
            transactionActive = false;

            const error = new Error("Invalid refresh token");
            error.statusCode = 401;
            throw error;
        }

        const oldToken = result.rows[0];

        // 2. Detect reuse of an already-revoked token.
        if (oldToken.revoked_at) {
            await client.query(
                `UPDATE refresh_tokens
                 SET revoked_at = COALESCE(revoked_at, NOW())
                 WHERE family_id = $1`,
                [oldToken.family_id]
            );

            await client.query("COMMIT");
            transactionActive = false;

            const error = new Error("Refresh token reuse detected");
            error.statusCode = 401;
            throw error;
        }

        // 3. Reject expired tokens.
        if (new Date(oldToken.expires_at) <= new Date()) {
            await client.query("ROLLBACK");
            transactionActive = false;

            const error = new Error("Refresh token expired");
            error.statusCode = 401;
            throw error;
        }

        // 4. Generate replacement tokens.
        const newAccessToken = generateAccessToken(oldToken.user_id);
        const newRefreshToken = generateRefreshToken();
        const newTokenHash = hashRefreshToken(newRefreshToken);

        const refreshDays = Number(
            process.env.REFRESH_TOKEN_DAYS || 7
        );

        if (!Number.isFinite(refreshDays) || refreshDays <= 0) {
            throw new Error("Invalid REFRESH_TOKEN_DAYS configuration");
        }

        // 5. Store the replacement in the same token family.
        const newTokenResult = await client.query(
            `INSERT INTO refresh_tokens (
                user_id,
                family_id,
                token_hash,
                expires_at
             )
             VALUES (
                $1, $2, $3,
                NOW() + ($4 * INTERVAL '1 day')
             )
             RETURNING id, expires_at`,
            [
                oldToken.user_id,
                oldToken.family_id,
                newTokenHash,
                refreshDays,
            ]
        );

        const newToken = newTokenResult.rows[0];

        // 6. Revoke old token and link its replacement.
        await client.query(
            `UPDATE refresh_tokens
             SET revoked_at = NOW(),
                 replaced_by = $1
             WHERE id = $2`,
            [newToken.id, oldToken.id]
        );

        await client.query("COMMIT");
        transactionActive = false;
        return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            refreshTokenExpiresAt: newToken.expires_at,
            tokenType: "Bearer",
        };

    } catch (error) {
        if (transactionActive) {
            await client.query("ROLLBACK").catch(() => { });
        }
        throw error;

    } finally {
        client.release();
    }
};


const logoutUser = async ({ refreshToken }) => {
    if (
        !refreshToken ||
        typeof refreshToken !== "string" ||
        !/^[a-f0-9]{64}$/i.test(refreshToken)
    ) {
        const error = new Error("Invalid refresh token");
        error.statusCode = 400;
        throw error;
    }

    const tokenHash = hashRefreshToken(refreshToken);
    const client = await pool.connect();

    let transactionActive = false;

    try {
        await client.query("BEGIN");
        transactionActive = true;

        // Find the token and lock its record.
        const result = await client.query(
            `SELECT family_id
             FROM refresh_tokens
             WHERE token_hash = $1
             FOR UPDATE`,
            [tokenHash]
        );

        // Unknown token: return generic success.
        if (result.rowCount === 0) {
            await client.query("COMMIT");
            transactionActive = false;

            return { success: true };
        }

        const { family_id } = result.rows[0];

        // Revoke every token belonging to this session.
        await client.query(
            `UPDATE refresh_tokens
             SET revoked_at = COALESCE(revoked_at, NOW())
             WHERE family_id = $1`,
            [family_id]
        );

        await client.query("COMMIT");
        transactionActive = false;

        return { success: true };

    } catch (error) {
        if (transactionActive) {
            await client.query("ROLLBACK").catch(() => {});
        }

        throw error;

    } finally {
        client.release();
    }
};

const logoutAllSessions = async ({ userId }) => {
    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        throw error;
    }

    const result = await pool.query(
        `UPDATE refresh_tokens
         SET revoked_at = NOW()
         WHERE user_id = $1
           AND revoked_at IS NULL
         RETURNING id`,
        [userId]
    );

    return {
        success: true,
        revokedSessions: result.rowCount,
    };
};


module.exports = {
    registerUser,
    loginUser,
    rotateRefreshToken,
    logoutUser,
    logoutAllSessions,
};
