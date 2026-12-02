const express = require('express');
const cookieParser = require('cookie-parser')
const cors = require('cors')
const multer = require('multer')

const app = express();
const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.FRONTEND_URL?.startsWith("https://") === true;

/* requrie all the routes here */
const authRouter = require('./routes/auth.routes');
const interviewRouter = require('./routes/interview.routes')

//middleware
app.use(express.json());
app.use(cookieParser());

const developmentOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
];

const allowedOrigins = [
    ...(isProduction ? [] : developmentOrigins),
    process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error("Origin is not allowed by CORS");
        error.status = 403;
        return callback(error);
    },
    credentials: true,
    exposedHeaders: ["Content-Disposition", "Content-Length", "Content-Type"],
}))

app.get("/", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Backend is running",
    });
});

/* Using all the routes here */
app.use("/api/auth",authRouter)
app.use("/api/interview",interviewRouter)

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof multer.MulterError) {
        const message = error.code === "LIMIT_FILE_SIZE"
            ? "Resume file must be 3 MB or smaller"
            : "Invalid resume upload";
        return res.status(400).json({ message });
    }

    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 500;
    if (status === 500) {
        console.error("Unhandled request error:", error.message);
    }

    return res.status(status).json({
        message: status === 400 ? error.message : "Request failed",
    });
});

module.exports = app