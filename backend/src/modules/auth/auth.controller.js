
const { loginUser } = require("./auth.service");

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const session = await loginUser({ email, password });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: session,
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { login };
