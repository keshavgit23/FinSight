const pool = require("../../config/db");

const getMerchants = async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT
                id,
                name
             FROM merchants
             WHERE tenant_id = $1
             ORDER BY name ASC`,
            [req.tenant.id]
        );

        return res.status(200).json({
            success: true,
            data: result.rows,
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { getMerchants };