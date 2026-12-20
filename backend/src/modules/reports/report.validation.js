
const VALID_REPORT_TYPES = ["TRANSACTIONS"];
const VALID_FORMATS = ["CSV"];

const VALID_STATUSES = [
    "INITIATED",
    "PENDING",
    "SUCCESS",
    "FAILED",
    "CANCELLED",
];

const VALID_PAYMENT_METHODS = [
    "UPI",
    "CARD",
    "NET_BANKING",
    "WALLET",
    "BANK_TRANSFER",
];

const validateReportRequest = (body) => {
    const errors = [];

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return ["Request body must be a valid JSON object"];
    }

    const { reportType, format = "CSV", filters = {} } = body;

    if (!VALID_REPORT_TYPES.includes(reportType)) {
        errors.push("Invalid report type");
    }

    if (!VALID_FORMATS.includes(format)) {
        errors.push("Only CSV format is supported");
    }

    if (
        !filters ||
        typeof filters !== "object" ||
        Array.isArray(filters)
    ) {
        errors.push("Filters must be a valid object");
        return errors;
    }

    const allowedFilters = [
        "merchantId",
        "status",
        "paymentMethod",
        "from",
        "to",
    ];

    for (const key of Object.keys(filters)) {
        if (!allowedFilters.includes(key)) {
            errors.push(`Unsupported filter: ${key}`);
        }
    }

    if (
        filters.merchantId !== undefined &&
        (!Number.isInteger(Number(filters.merchantId)) ||
            Number(filters.merchantId) <= 0)
    ) {
        errors.push("merchantId must be a positive integer");
    }

    if (
        filters.status !== undefined &&
        !VALID_STATUSES.includes(filters.status)
    ) {
        errors.push("Invalid transaction status");
    }

    if (
        filters.paymentMethod !== undefined &&
        !VALID_PAYMENT_METHODS.includes(filters.paymentMethod)
    ) {
        errors.push("Invalid payment method");
    }

    const from = filters.from ? Date.parse(filters.from) : null;
    const to = filters.to ? Date.parse(filters.to) : null;

    if (filters.from !== undefined && Number.isNaN(from)) {
        errors.push("Invalid from date");
    }

    if (filters.to !== undefined && Number.isNaN(to)) {
        errors.push("Invalid to date");
    }

    if (
        from !== null &&
        to !== null &&
        !Number.isNaN(from) &&
        !Number.isNaN(to) &&
        from >= to
    ) {
        errors.push("from must be earlier than to");
    }

    return errors;
};

module.exports = {
    validateReportRequest,
};
