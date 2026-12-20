
const TRANSACTION_COLUMNS = `
    id,
    provider_name,
    provider_transaction_id,
    amount,
    currency,
    payment_method,
    status,
    failure_code,
    failure_reason,
    created_at,
    succeeded_at
`;

function buildTransactionQuery(report) {
    const { tenant_id, merchant_id, filters = {} } = report;

    const conditions = [];
    const values = [];

    function addCondition(column, operator, value) {
        values.push(value);
        conditions.push(`${column} ${operator} $${values.length}`);
    }

    // Tenant scope is mandatory.
    addCondition("tenant_id", "=", tenant_id);

    // Merchant scope is optional for tenant-wide reports.
    if (merchant_id !== null) {
        addCondition("merchant_id", "=", merchant_id);
    }

    if (filters.status) {
        addCondition("status", "=", filters.status);
    }

    if (filters.paymentMethod) {
        addCondition("payment_method", "=", filters.paymentMethod);
    }

    if (filters.from) {
        addCondition("created_at", ">=", filters.from);
    }

    if (filters.to) {
        // Treat a date-only "to" value as an inclusive calendar date.
        const toDate = new Date(filters.to);

        if (/^\d{4}-\d{2}-\d{2}$/.test(filters.to)) {
            toDate.setUTCDate(toDate.getUTCDate() + 1);
            addCondition("created_at", "<", toDate.toISOString());
        } else {
            addCondition("created_at", "<=", filters.to);
        }
    }

    const text = `
        SELECT ${TRANSACTION_COLUMNS}
        FROM transactions
        WHERE ${conditions.join(" AND ")}
        ORDER BY created_at DESC, id DESC
    `;

    return { text, values };
}

module.exports = { buildTransactionQuery };
