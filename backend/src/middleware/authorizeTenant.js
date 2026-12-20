
const pool = require("../config/db");

const authorizeTenant = async (req, res, next) => {
    try {
        // 1. Ensure authentication has already happened.
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,   
                message: "Authentication required",
            });
        }

        // 2. Get the requested tenant ID.
        const tenantId = req.headers["x-tenant-id"];

        if (!tenantId || !/^[1-9]\d*$/.test(tenantId)) {
            return res.status(400).json({
                success: false,
                message: "A valid X-Tenant-Id header is required",
            });
        }

        // 3. Verify membership and tenant status.
        const result = await pool.query(
            `SELECT
                t.id AS tenant_id,
                t.name AS tenant_name,
                tm.role
             FROM tenant_memberships tm
             JOIN tenants t
                ON t.id = tm.tenant_id
             WHERE tm.user_id = $1
               AND tm.tenant_id = $2
               AND t.status = 'ACTIVE'`,
            [req.user.id, tenantId]
        );

        // 4. Reject users without access to this tenant.
        if (result.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: "You do not have access to this tenant",
            });
        }

        const membership = result.rows[0];

        // 5. Attach verified tenant context.
        req.tenant = {
            id: membership.tenant_id,
            name: membership.tenant_name,
            role: membership.role,
        };

        next();

    } catch (error) {
        next(error);
    }
};

module.exports = authorizeTenant;
