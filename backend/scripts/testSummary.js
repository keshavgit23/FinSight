require("dotenv").config();

const BASE_URL = "http://localhost:5000";

async function testSummary() {
  try {
    // 1. Authenticate using your .env test credentials
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.TEST_EMAIL,
        password: process.env.TEST_PASSWORD,
      }),
    });

    const loginJson = await loginRes.json();
    if (!loginRes.ok) {
      throw new Error(`Login failed (${loginRes.status}): ${loginJson.message}`);
    }

    const accessToken = loginJson.data?.accessToken;
    if (!accessToken) {
      throw new Error("Access token missing in login response");
    }

    // 2. Call the read-only summary endpoint and measure latency
    const start = performance.now();
    const summaryRes = await fetch(`${BASE_URL}/api/reports/metrics/summary`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Tenant-Id": "1",
      },
    });
    const elapsedMs = (performance.now() - start).toFixed(2);

    const summaryData = await summaryRes.json();

    console.log("HTTP Status:", summaryRes.status);
    console.log(`Latency: ${elapsedMs} ms`);
    console.log("Summary Data:", JSON.stringify(summaryData, null, 2));
  } catch (err) {
    console.error("Test failed:", err.message);
  }
}

testSummary();
