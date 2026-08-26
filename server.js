const app = require('./app');
const config = require('./config');
const { connectDB } = require('./config/db');
const { startNewsCacheRefresher } = require('./services/news.service');

async function startServer() {
    await connectDB();

    app.listen(config.port, (err) => {
        if (err) {
            console.error('Something bad happened', err);
            process.exit(1);
        }

        startNewsCacheRefresher();
        console.log(`Server is listening on ${config.port}`);
        console.log(`API base: http://localhost:${config.port}`);
    });
}

startServer().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
});
