const express = require('express');
const usersRouter = require('./routes/users.route');
const newsRouter = require('./routes/news.route');
const errorHandler = require('./middleware/error-handler.middleware');
const { connectDB } = require('./config/db');

const app = express();

connectDB().catch(() => {});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/', usersRouter);
app.use('/users', usersRouter);
app.use('/news', newsRouter);

app.use(errorHandler);

module.exports = app;
