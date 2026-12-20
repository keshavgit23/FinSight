
require("dotenv").config();

const BASE_URL = "http://localhost:5000";

async function main() {
    try {
        console.log("Email configured:", !!process.env.TEST_EMAIL);
console.log("Email:", process.env.TEST_EMAIL);
console.log("Password configured:", !!process.env.TEST_PASSWORD);
        // STEP 1: Login
        const loginResponse = await fetch(
            `${BASE_URL}/api/auth/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: process.env.TEST_EMAIL,
                    password: process.env.TEST_PASSWORD,
                }),
            }
        );

        console.log("Login HTTP Status:", loginResponse.status);
console.log(
    "Content-Type:",
    loginResponse.headers.get("content-type")
);

        const loginData = await loginResponse.text();
        console.log("Login HTTP Status:", loginResponse.status);

        const loginDataJson = JSON.parse(loginData);

        if (!loginResponse.ok) {
            throw new Error(`Login failed: ${loginDataJson.message}`);
        }

        const session = loginDataJson.data;

        // Inspect property names, never print token values.
        console.log("Login successful.");
        console.log("Session properties:", Object.keys(session));

        const accessToken = session.accessToken;

        if (!accessToken) {
            throw new Error("Access token not found in session");
        }

        // STEP 2: Create report
        const reportResponse = await fetch(
            `${BASE_URL}/api/reports`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                    "X-Tenant-Id": "1",
                },
                body: JSON.stringify({
                    reportType: "TRANSACTIONS",
                    format: "CSV",
                    filters: {
                        status: "SUCCESS",
                    },
                }),
            }
        );

        const reportData = await reportResponse.json();

        console.log("Report HTTP Status:", reportResponse.status);
        console.log("Report Response:", reportData);

    } catch (error) {
        console.error("Error:", error.message);
    }
}

main();
