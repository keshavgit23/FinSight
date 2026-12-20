require("dotenv").config();

const readline = require("readline");
const { loginUser } = require("../src/modules/auth/auth.service");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

rl.question("Admin email: ", async (email) => {
    rl.stdoutMuted = true;

    rl.question("Admin password: ", async (password) => {
        try {
            const result = await loginUser({ email, password });

            console.log("\nLogin successful");
            console.log("User:", result.user);
            console.log("Memberships:", result.memberships);
            console.log("Token type:", result.tokenType);
            console.log("Access token generated:", !!result.accessToken);
            console.log("Refresh token generated:", !!result.refreshToken);
        } catch (error) {
            console.error("\nLogin failed:", error.message);
        } finally {
            rl.close();
        }
    });
});

rl._writeToOutput = function (stringToWrite) {
    if (rl.stdoutMuted) {
        rl.output.write("*");
    } else {
        rl.output.write(stringToWrite);
    }
};