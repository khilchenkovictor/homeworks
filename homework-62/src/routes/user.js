import express from 'express';
import { readFileSync } from 'node:fs';

const router = express.Router();

const users = JSON.parse(
    readFileSync(new URL('../data/users.json', import.meta.url), 'utf8')
);

router.get('/', async (req, res) => {
    res.render('pug/users.pug', {
        title: 'User list',
        users
    });
});

router.get('/:userId', async (req, res, next) => {
    const user = users.find(
        item => String(item.id) === req.params.userId
    );

    if (!user) {
        return res.status(404).send('Пользователь не найден');
    }

    res.render('pug/user.pug', {
        title: user.name,
        user
    });
});

export default router