import jwt from "jsonwebtoken";

export const authZmiddleware = async (req, res, next) => {
    try {
        console.log("=============================");
        console.log("checked all cookies", req.cookies);
        console.log("cookie", req.cookies ? req.cookies.token : null);
        console.log("body", req.body ? req.body.token : null);

        const headerToken = req.header("Authorization");
        const token = req.body?.token || req.cookies?.token || (headerToken ? headerToken.replace("Bearer ", "") : null);

        console.log("got token ==>", token);

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login first.",
                redirectTo: "/generate-login-otp",
                action: "LOGIN_REQUIRED"
            });
        }

        try {
            const decode = await jwt.verify(token, process.env.JWT_SECRET || "yourSecretKey");
            console.log(decode);

            req.user = decode;
            next(); // Move next() inside the try block to ensure it only proceeds if the token is valid
        
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Session expired or invalid token. Please login again.",
                redirectTo: "/generate-login-otp",
                action: "TOKEN_INVALID",
                error: error.message
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Authentication error: ${error.message}`,
            redirectTo: "/generate-login-otp",
            action: "AUTH_ERROR"
        });
    }
};
