const newsService = require('../services/news.service');

async function getNews(req, res) {
    const news = await newsService.getNewsForUser(req.user.id);
    return res.status(200).json({ news });
}

async function searchNews(req, res) {
    const news = await newsService.searchNewsByKeyword(
        req.user.id,
        req.params.keyword
    );
    return res.status(200).json({ news });
}

async function markRead(req, res) {
    const readArticles = await newsService.markArticleAsRead(
        req.user.id,
        req.params.id
    );
    return res.status(200).json({
        message: 'Article marked as read',
        readArticles
    });
}

async function markFavorite(req, res) {
    const favoriteArticles = await newsService.markArticleAsFavorite(
        req.user.id,
        req.params.id
    );
    return res.status(200).json({
        message: 'Article marked as favorite',
        favoriteArticles
    });
}

async function getRead(req, res) {
    const readArticles = await newsService.getReadArticles(req.user.id);
    return res.status(200).json({ readArticles });
}

async function getFavorites(req, res) {
    const favoriteArticles = await newsService.getFavoriteArticles(req.user.id);
    return res.status(200).json({ favoriteArticles });
}

module.exports = {
    getNews,
    searchNews,
    markRead,
    markFavorite,
    getRead,
    getFavorites
};
