const app = require('./app');
const mongoose = require('mongoose');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB ✅");
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT} ✅`);
        });
    })
    .catch((err) => {
        console.log("DB Connection Error:", err);
        process.exit(1);
    });