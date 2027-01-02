import jwt from "jsonwebtoken";
import { getUserById } from "../queries/authQueries.js";

const authenticateUser = async (req, res, next) => {
    const token = req.cookies.access_token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        if (!Number.isInteger(decoded.id)) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.name === "TokenExpiredError"
                ? "Session expired. Please login again"
                : "Invalid authentication token"
        });
    }

    try {
        const user = await getUserById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: "User account is disabled"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication error", error);

        return res.status(500).json({
            success: false,
            message: "Authentication failed"
        });
    }
};

export default authenticateUser;