const express = require('express');
const newsController = require('../controllers/news.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const {
    validateArticleIdParam,
    validateSearchKeywordParam
} = require('../middleware/validate.middleware');
const asyncHandler = require('../middleware/async-handler.middleware');

const router = express.Router();

router.use(requireAuth);

router.get('/read', asyncHandler(newsController.getRead));
router.get('/favorites', asyncHandler(newsController.getFavorites));
router.get(
    '/search/:keyword',
    validateSearchKeywordParam,
    asyncHandler(newsController.searchNews)
);
router.post(
    '/:id/read',
    validateArticleIdParam,
    asyncHandler(newsController.markRead)
);
router.post(
    '/:id/favorite',
    validateArticleIdParam,
    asyncHandler(newsController.markFavorite)
);
router.get('/', asyncHandler(newsController.getNews));

module.exports = router;
