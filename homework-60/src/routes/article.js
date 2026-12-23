import express from 'express';
import {
    getArticles,
    createArticles,
    getArticleById,
    updateArticle,
    deleteArticle
} from '../controllers/articleController.js';

const router = express.Router();

router.get('/', getArticles);
router.post('/', createArticles);

router.get('/:articleId', getArticleById);
router.put('/:articleId', updateArticle);
router.delete('/:articleId', deleteArticle);

export default router;