
require("dotenv").config();

const readline = require("readline");
const pool = require("../src/config/db");
const { loginUser, rotateRefreshToken, logoutUser, logoutAllSessions } =
    require("../src/modules/auth/auth.service");
const {
    hashRefreshToken,
} = require("../src/modules/auth/token");
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

rl.question("Admin email: ", async (email) => {
    rl.stdoutMuted = true;

    rl.question("Admin password: ", async (password) => {
        rl.close();

        try {

            // Login and obtain a refresh token.
            const session = await loginUser({ email, password });
            console.log("\nAccess token for JWT middleware test:");
            console.log(session.accessToken);
            const R1 = session.refreshToken;
            // Rotate the refresh token.
            const rotated = await rotateRefreshToken({
                refreshToken: R1,
            });

            const R2 = rotated.refreshToken;
            console.log("\nRotation successful");
            console.log("New access token generated:", !!rotated.accessToken);
            console.log("New refresh token generated:", !!rotated.refreshToken);

            // Verify database records without displaying secrets.
            const beforeReuse = await pool.query(
                `SELECT id, family_id, revoked_at, replaced_by
     FROM refresh_tokens
     WHERE family_id = (
         SELECT family_id
         FROM refresh_tokens
         WHERE token_hash = $1
     )
     ORDER BY id`,
                [hashRefreshToken(R1)]
            );

            console.table(beforeReuse.rows);

            // Attempt to reuse revoked R1.
            console.log("\nAttempting to reuse R1...");

            try {
                await rotateRefreshToken({
                    refreshToken: R1,
                });

                throw new Error("SECURITY FAILURE: Reused R1 was accepted.");

            } catch (error) {
                if (error.message === "Refresh token reuse detected") {
                    console.log("Reuse correctly detected.");
                } else {
                    throw error;
                }
            }

            // Verify entire token family is revoked.
            const afterReuse = await pool.query(
                `SELECT id, family_id, revoked_at, replaced_by
     FROM refresh_tokens
     WHERE family_id = $1
     ORDER BY id`,
                [beforeReuse.rows[0].family_id]
            );

            console.log("\nAfter reuse detection:");
            console.table(afterReuse.rows);

            try {
                await rotateRefreshToken({
                    refreshToken: R2,
                });

                throw new Error("SECURITY FAILURE: Revoked R2 was accepted.");

            } catch (error) {
                if (error.message === "Refresh token reuse detected") {
                    console.log("PASS: Revoked R2 was rejected.");
                } else {
                    throw error;
                }
            }
            const allRevoked = afterReuse.rows.every(
                (token) => token.revoked_at !== null
            );

            console.log("Entire token family revoked:", allRevoked);

            if (!allRevoked) {
                throw new Error("SECURITY FAILURE: Some family tokens remain active.");
            }
            // Assert expected records.
            if (beforeReuse.rows.length !== 2) {
                throw new Error("Expected exactly two tokens in the family.");
            }


            // ============================================
            // LOGOUT TEST: Revoke an entire token family
            // ============================================

            console.log("\nTesting logout using an old refresh token...");

            // 1. Create a separate, fresh session.
            const logoutSession = await loginUser({ email, password });
            const logoutR1 = logoutSession.refreshToken;

            // 2. Rotate R1 into R2.
            const logoutRotation = await rotateRefreshToken({
                refreshToken: logoutR1,
            });

            const logoutR2 = logoutRotation.refreshToken;

            // 3. Logout using the old R1.
            const logoutResult = await logoutUser({
                refreshToken: logoutR1,
            });

            console.log("Logout successful:", logoutResult.success);

            // 4. Verify both tokens are revoked.
            const logoutFamily = await pool.query(
                `SELECT id, revoked_at, replaced_by
     FROM refresh_tokens
     WHERE family_id = (
         SELECT family_id
         FROM refresh_tokens
         WHERE token_hash = $1
     )
     ORDER BY id`,
                [hashRefreshToken(logoutR1)]
            );

            console.table(logoutFamily.rows);

            const logoutAllRevoked = logoutFamily.rows.every(
                (token) => token.revoked_at !== null
            );

            console.log("Entire logout family revoked:", logoutAllRevoked);

            if (!logoutAllRevoked || logoutFamily.rows.length !== 2) {
                throw new Error("FAIL: Logout did not revoke the entire token family.");
            }

            // 5. Verify repeated logout succeeds.
            const repeatedLogout = await logoutUser({
                refreshToken: logoutR1,
            });

            console.log("Repeated logout successful:", repeatedLogout.success);

            // 6. Verify R2 cannot be rotated.
            try {
                await rotateRefreshToken({
                    refreshToken: logoutR2,
                });

                throw new Error("SECURITY FAILURE: R2 was accepted after logout.");

            } catch (error) {
                if (error.message === "Refresh token reuse detected") {
                    console.log("PASS: R2 rejected after logout.");
                } else {
                    throw error;
                }
            }


            console.log("\nTesting logout from all sessions...");

            // 1. Create two independent login sessions.
            const sessionA = await loginUser({ email, password });
            const sessionB = await loginUser({ email, password });

            // 2. Rotate one session to ensure its family is preserved.
            const rotatedA = await rotateRefreshToken({
                refreshToken: sessionA.refreshToken,
            });

            // 3. Revoke all sessions for this user.
            const allLogout = await logoutAllSessions({
                userId: sessionA.user.id,
            });

            console.log("Logout all successful:", allLogout.success);
            console.log("Active tokens revoked:", allLogout.revokedSessions);

            // 4. Verify both independent sessions are revoked.
            const activeTokens = await pool.query(
                `SELECT id, family_id
     FROM refresh_tokens
     WHERE user_id = $1
       AND revoked_at IS NULL`,
                [sessionA.user.id]
            );

            console.log("Remaining active tokens:", activeTokens.rowCount);

            if (activeTokens.rowCount !== 0) {
                throw new Error("FAIL: Active sessions remain after logout all.");
            }

            // 5. Verify both sessions can no longer be refreshed.
            for (const [label, token] of [
                ["Session A", rotatedA.refreshToken],
                ["Session B", sessionB.refreshToken],
            ]) {
                try {
                    await rotateRefreshToken({ refreshToken: token });

                    throw new Error(`SECURITY FAILURE: ${label} remained active.`);

                } catch (error) {
                    if (error.message === "Refresh token reuse detected") {
                        console.log(`PASS: ${label} revoked.`);
                    } else {
                        throw error;
                    }
                }
            }

            // 6. Verify idempotency.
            const repeatedAllLogout = await logoutAllSessions({
                userId: sessionA.user.id,
            });

            console.log(
                "Repeated logout-all successful:",
                repeatedAllLogout.success
            );

        } catch (error) {
            console.error("\nTest failed:", error.message);
            console.error("\nTest failed:");
            console.error(error);
            console.error("Error code:", error.code);
            console.error("Error detail:", error.detail);
            console.error("Error stack:", error.stack);
        } finally {
            await pool.end();
        }
    });
});

rl._writeToOutput = function (str) {
    if (rl.stdoutMuted) {
        rl.output.write("*");
    } else {
        rl.output.write(str);
    }
};
