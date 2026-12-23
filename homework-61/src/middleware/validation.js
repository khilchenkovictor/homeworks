import { z } from 'zod';

const userSchema = z.object({
    email: z.email(),
    password: z.string().min(6),
});

const loginSchema = z.object({
    email: z.email(),
    password: z.string(),
});

const commentsSchema = z.object({
    name: z.string().min(1).max(100),
    text: z.string().min(1).max(2000),
});

export function validateRegister(req, res, next) {
    const result = userSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).send('Validation error: ' + result.error.issues.map(i => i.message).join('; '));
    }
    next();
}

export function validateLogin(req, res, next) {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).send('Validation error: ' + result.error.issues.map(i => i.message).join('; '));
    }
    next();
}

export function validateComments(req, res, next) {
    const result = commentsSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).send('Validation error: ' + result.error.issues.map(i => i.message).join('; '));
    }
    next();
}
