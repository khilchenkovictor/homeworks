import express from 'express';
import { Comment } from '../db/commentsSchema.js';
import { isAuthenticated } from '../middleware/auth.js';
import { validateComments } from '../middleware/validation.js';

const router = express.Router();

router.post('/', isAuthenticated, validateComments, async (req, res, next) => {
    try {
        const { name, text, date } = req.body;
        const comment = await Comment.create({ name, text, date });
        res.status(201).send(`Comment created: ${comment._id}`);
    } catch (err) {
        next(err);
    }
});

router.post('/bulk', isAuthenticated, async (req, res, next) => {
    try {
        if (!Array.isArray(req.body) || req.body.length === 0) {
            return res.status(400).send('Body of request must be not empty array')
        }
        const docs = await Comment.insertMany(req.body);
        res.status(201).send(`Inserted comments: ${docs.length}`);
    } catch (err) {
        next(err);
    }
});

router.patch('/:id', isAuthenticated, async (req, res, next) => {
    try {
        const { name, text, date } = req.body;
        const update = {};
        if (name !== undefined) update.name = name;
        if (text !== undefined) update.text = text;
        if (date !== undefined) update.date = date;
        
        if (Object.keys(update).length === 0) {
            return res.status(400).send('No fields to update');
        }

        const result = await Comment.updateOne(
            { _id: req.params.id },
            { $set: update },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return res.status(404).send('Comment not found');
        }
        res.send('Comment updated');
    } catch (err) {
        next(err);
    }
});

router.patch('/', isAuthenticated, async (req, res, next) => {
    try {
        const { filter, update } = req.body ?? {};

        if (typeof filter?.name !== 'string' || !filter.name || !update) {
            return res.status(400).send('filter.name and update are required');
        }

        const { name, text, date } = update;
        const fields = {};
        if (name !== undefined) fields.name = name;
        if (text !== undefined) fields.text = text;
        if (date !== undefined) fields.date = date;

        if (Object.keys(fields).length === 0) {
            return res.status(400).send('No fields to update');
        }

        const result = await Comment.updateMany(
            { name: filter.name },
            { $set: fields },
            { runValidators: true }
        );
        res.send(`Updated comments: ${result.modifiedCount}`);
    } catch (err) {
        next(err);
    }
});

router.put('/:id', isAuthenticated, validateComments, async (req, res, next) => {
    try {
        const { name, text, date } = req.body;

        if (!name || !text ) {
            return res.status(400).send('name, text are required');
        }

        const result = await Comment.replaceOne(
            { _id: req.params.id },
            { name, text, date: date ?? new Date() },
            { runValidators: true }
        );

        if (result.matchedCount === 0) {
            return res.status(404).send('Comment not found');
        }

        res.send('Comment replaced');
    } catch (err) {
        next(err);
    }
});

router.delete('/:id', isAuthenticated, async (req, res, next) => {
    try {
        const result = await Comment.deleteOne({
            _id: req.params.id 
        });
        if (result.deletedCount === 0) {
            return res.status(404).send('Comment not found');
        }
        res.send('Comment deleted');
    } catch (err) {
        next(err);
    }
})

router.delete('/', isAuthenticated, async (req, res, next) => {
    try {
        const { name } = req.query;
        if (typeof name !== 'string' || !name) {
            return res.status(400).send('name parameter is required')
        }
        const result = await Comment.deleteMany({ name });
        res.send(`Deleted comments: ${result.deletedCount}`);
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
                return res.status(400).send('No valid fields in "fields"');
            }
            projection = picked.join(' ');
        }

        const max = Math.min(Number(limit) || 20, 100);

        const comments = await Comment.find(filter, projection).limit(max).lean();
        res.type('text').send(JSON.stringify(comments, null, 2));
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
        res.type('text').send(JSON.stringify(comments, null, 2));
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

        const stats = result ?? { 
            totalComments: 0, 
            uniqueAuthors: 0, 
            avgTextLength: 0 
        };

        res.send(`Total comments: ${stats.totalComments}, unique authors: ${stats.uniqueAuthors}, average text length: ${stats.avgTextLength}`);

    } catch (err) {
        next(err);
    }
});

export default router;