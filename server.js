const app = require('./app');
const config = require('./config');
const { connectDB } = require('./config/db');
const {
    startNewsCacheRefresher,
    stopNewsCacheRefresher
} = require('./services/news.service');

async function startServer() {
    await connectDB();

    const httpServer = app.listen(config.port, (err) => {
        if (err) {
            console.error('Something bad happened', err);
            process.exit(1);
        }

        startNewsCacheRefresher();
        console.log(`Server is listening on ${config.port}`);
        console.log(`API base: http://localhost:${config.port}`);
    });

    // Stops accepting new connections and the background refresh interval
    // so the process can exit cleanly instead of being killed mid-request.
    const shutdown = (signal) => {
        console.log(`${signal} received, shutting down`);
        stopNewsCacheRefresher();
        httpServer.close(() => process.exit(0));
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
});
