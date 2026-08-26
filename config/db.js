const mongoose = require('mongoose');
const config = require('./index');

let connectionPromise = null;

// Reuses an in-flight mongoose.connect() so app.js (tests) and server.js
// can both call this without opening parallel connections.
async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (connectionPromise) {
        return connectionPromise;
    }

    connectionPromise = mongoose
        .connect(config.mongoUri)
        .then((conn) => {
            console.log(`MongoDB connected: ${conn.connection.name}`);
            return conn;
        })
        .catch((err) => {
            connectionPromise = null;
            console.error('MongoDB connection failed:', err.message);
            throw err;
        });

    return connectionPromise;
}

module.exports = { connectDB };
