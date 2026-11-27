require('dotenv').config();
const app = require("./src/app");
const connectDb = require('./src/config/database');

const startServer = async () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    await connectDb();
    const PORT = process.env.PORT || 5500;
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
};

startServer().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
