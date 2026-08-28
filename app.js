const express = require('express');

// Loaded first so a config error is caught here, not wherever a downstream
// module happens to require config/index.js first.
try {
    require('./config');
} catch (err) {
    console.error(err.message);
    process.exit(1);
}

const usersRouter = require('./routes/users.route');
const newsRouter = require('./routes/news.route');
const errorHandler = require('./middleware/error-handler.middleware');
const { connectDB } = require('./config/db');

const app = express();

connectDB().catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/users', usersRouter);
app.use('/news', newsRouter);

app.use(errorHandler);

module.exports = app;
