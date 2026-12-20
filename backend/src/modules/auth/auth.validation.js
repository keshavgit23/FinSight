
const validateRegistration = ({ email, password }) => {
    const errors = [];

    if (!email || typeof email !== "string") {
        errors.push("Email is required");
    } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        errors.push("Enter a valid email address");
    }

    if (!password || typeof password !== "string") {
        errors.push("Password is required");
    } else if (password.length < 12) {
        errors.push("Password must be at least 12 characters");
    } else if (Buffer.byteLength(password, "utf8") > 72) {
        errors.push("Password must not exceed 72 UTF-8 bytes");
    }

    return {
        isValid: errors.length === 0,
        errors,
    };
};

module.exports = {
    validateRegistration,
};
