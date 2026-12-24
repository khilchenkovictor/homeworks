import express from 'express';
import { readFileSync } from 'node:fs';

const router = express.Router();

const articles = JSON.parse(
    readFileSync(new URL('../data/articles.json', import.meta.url), 'utf8')
);

router.get('/', async (req, res) => {
    res.render('ejs/articles.ejs', {
        title: 'Articles',
        articles
    });
});

router.get('/:articleId', async (req, res, next) => {
    const article = articles.find(
        item => String(item.id) === req.params.articleId
    );

    if (!article) {
        return res.status(404).send('Article Not Found');
    }

    res.render('ejs/article.ejs', {
        title: article.title,
        article
    });
});

export default router;