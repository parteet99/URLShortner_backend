import bcrypt from "bcrypt";

import { createNewUser, getUserByEmail } from "../queries/authQueries.js";
import generateToken from "../utils/generateToken.js";

// register user
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        // validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail) || !normalizedEmail.length > 255) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            })
        }

        if (name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: "Name cannot exceed 100 characters"
            })
        }

        // validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain atleast 8 characters"
            })
        }


        // check existing user
        const existingUser = await getUserByEmail(normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registerd"
            })
        }

        // hash password
        const passwordHash = await bcrypt.hash(password, 12)

        // create user
        const user = await createNewUser(name.trim(), normalizedEmail, passwordHash);

        return res.status(201).json({
            success: true, 
            message: "User created successfully",
            data: user
        })
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "This email is already registered"
            })
        }
        return res.status(500).json({
            success: false,
            message: "Failed to register user"
        })
    }
}


// login user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and password are required"
            });
        }

         const user = await getUserByEmail(
            email.trim().toLowerCase()
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash)
        if (!isPasswordValid) {
            return res.status(403).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        // check account status
        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: "Your account has been disabled"
            })
        }

        // generate jwt token
        const token = generateToken(user.id);

        // set authentication cookie
        res.cookie("access_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 1000,
            path: "/"
        })

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to login user"
        })
    }
}

// logout user
export const logoutUser = async (req, res) => {
    res.clearCookie("access_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    })

    return res.status(200).json({
        success: true,
        message: "Logout successful"
    })
}

// get authenticated user profile
export const getProfile = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Profiled fetched successfully",
        data: req.user
    })
}