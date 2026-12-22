import express from 'express';
import { Comment } from '../db/commentsSchema.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
    try {
        const { name, text, date } = req.body;
        const comment = await Comment.create({ name, text, date });
        res.status(201).json(comment);
    } catch (err) {
        next(err);
    }
});

router.post('/bulk', async (req, res, next) => {
    try {
        if (!Array.isArray(req.body) || req.body.length === 0) {
            return res.status(400).json({ error: 'Body of request must be not empty array'})
        }
        const docs = await Comment.insertMany(req.body);
        res.status(201).json({ insertedCount: docs.length, docs });
    } catch (err) {
        next(err);
    }
});

router.patch('/:id', async (req, res, next) => {
    try {
        const { name, text, date } = req.body;
        const update = {};
        if (name !== undefined) update.name = name;
        if (text !== undefined) update.text = text;
        if (date !== undefined) update.date = date;
        
        if (Object.keys(update).length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        const result = await Comment.updateOne(
            { _id: req.params.id },
            { $set: update },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.patch('/', async (req, res, next) => {
    try {
        const { filter, update } = req.body ?? {};

        if (typeof filter?.name !== 'string' || !filter.name || !update) {
            return res.status(400).json({ error: 'filter.name and update are required' });
        }

        const { name, text, date } = update;
        const fields = {};
        if (name !== undefined) fields.name = name;
        if (text !== undefined) fields.text = text;
        if (date !== undefined) fields.date = date;

        if (Object.keys(fields).length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        const result = await Comment.updateMany(
            { name: filter.name },
            { $set: fields },
            { runValidators: true }
        );
        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.put('/:id', async (req, res, next) => {
    try {
        const { name, text, date } = req.body;

        if (!name || !text ) {
            return res.status(400).json({ error: 'name, text are required' });
        }

        const result = await Comment.replaceOne(
            { _id: req.params.id },
            { name, text, date: date ?? new Date() },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: 'Comment not found' });
        }

        res.json(result);
    } catch (err) {
        next(err);
    }
});

router.delete('/:id', async (req, res, next) => {
    try {
        const result = await Comment.deleteOne({
            _id: req.params.id 
        });
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: 'Comment not found' });
        }
        res.json(result);
    } catch (err) {
        next(err);
    }
})

router.delete('/', async (req, res, next) => {
    try {
        const { name } = req.query;
        if (typeof name !== 'string' || !name) {
            return res.status(400).json({ error: 'name parameter is required' })
        }
        const result = await Comment.deleteMany({ name });
        res.json(result);
    } catch (err) {
        next(err);
    }
});

const ALLOWED_FIELDS = ['name', 'text', 'date'];

router.get('/', async (req, res, next) => {
    try {
        const { name, fields, limit } = req.query;

        const filter = {};
        if (typeof name === 'string' && name) filter.name = name;

        let projection = {};
        if (typeof fields === 'string' && fields) {
            const picked = fields.split(',').filter(f => ALLOWED_FIELDS.includes(f));
            if (picked.length === 0) {
                return res.status(400).json({ error: 'No valid fields in "fields"' });
            }
            projection = picked.join(' ');
        }

        const max = Math.min(Number(limit) || 20, 100);

        const comments = await Comment.find(filter, projection).limit(max).lean();
        res.json(comments);
    } catch (err) {
        next(err);
    }
});

router.get('/export', async (req, res, next) => {
    try {
        res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="comments.ndjson"');

        const cursor = Comment.find().lean().cursor();
        
        res.on('close', () => cursor.close());

        for await (const document of cursor) {
            res.write(JSON.stringify(document) + '\n');
        }

        console.log('heapUsed MB:', Math.round(process.memoryUsage().heapUsed / 1024 / 1024));
        res.end();

    } catch (err) {
        if (res.headersSent) return res.end();
        next(err);
    }
});

router.get('/export-array', async (req, res, next) => {
    try {
        res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="comments.ndjson"');

        const all = await Comment.find().lean();
        const body = all.map(d => JSON.stringify(d)).join('\n') + (all.length ? '\n' : '');

        console.log('heapUsed MB:', Math.round(process.memoryUsage().heapUsed / 1024 / 1024));
        res.end(body);

    } catch (err) {
        if (res.headersSent) return res.end();
        next(err);
    }
});

router.get('/author/:name', async (req, res, next) => {
    try {
        const parsedLimit = parseInt(req.query.limit, 10);
        const limit = parsedLimit > 0 ? Math.min(parsedLimit, 100) : 20;

        const comments = await Comment.findByAuthor(req.params.name, limit);
        res.json(comments);
    } catch (err) {
        next(err);
    }
});

router.get('/stats', async (req, res, next) => {
    try {
        const [result] = await Comment.aggregate([
            {
                $group: {
                    _id: null,
                    totalComments: { $sum: 1 },
                    authors: { $addToSet: '$name' },
                    avgTextLength: { $avg: { $strLenCP: '$text' } },
                }
            },

            {
                $project: {
                    _id: 0,
                    totalComments: 1,
                    uniqueAuthors: { $size: '$authors' },
                    avgTextLength: { $round: ['$avgTextLength', 1] },
                }
            }
        ]);

        res.json(result ?? { 
            totalComments: 0, 
            uniqueAuthors: 0, 
            avgTextLength: 0,
        });

    } catch (err) {
        next(err);
    }
});

export default router;