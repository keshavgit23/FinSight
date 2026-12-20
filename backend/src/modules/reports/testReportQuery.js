
const { buildTransactionQuery } = require("./report.query");

const report = {
    tenant_id: "1",
    merchant_id: "1",
    filters: {
        status: "SUCCESS",
        paymentMethod: "UPI",
    },
};

const query = buildTransactionQuery(report);

console.log("Generated SQL:");
console.log(query.text);

console.log("Query parameters:");
console.log(query.values);
