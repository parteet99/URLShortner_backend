require("dotenv").config;

const express = require("express");
const pool = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

//middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


async function startServer() {
    try {
        await pool.query("SELECT NOW()");
        console.log(`Database Connected`);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    } catch (error) {
        console.error("Server startup failed");
        process.exit(1);
    }
}

startServer();

