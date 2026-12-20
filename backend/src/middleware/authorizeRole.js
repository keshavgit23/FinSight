
const VALID_ROLES = ["ADMIN", "ANALYST", "VIEWER"];

const authorizeRole = (...allowedRoles) => {

    // Validate role configuration when the middleware is created.
    if (
        allowedRoles.length === 0 ||
        allowedRoles.some((role) => !VALID_ROLES.includes(role))
    ) {
        throw new Error("Invalid or missing role configuration");
    }

    return (req, res, next) => {

        // Tenant authorization must run before role authorization.
        if (!req.tenant) {
            return res.status(403).json({
                success: false,
                message: "Tenant context required",
            });
        }

        // Check whether the user's tenant role is permitted.
        if (!allowedRoles.includes(req.tenant.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action",
            });
        }

        next();
    };
};

module.exports = authorizeRole;
