import jwt from 'jsonwebtoken';
import 'dotenv/config';
import { users } from '../server.js';

const SECRET_KEY = process.env.SECRET_KEY;

export function isAuthenticated(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).send('Authentication token missing');
    }

    try {
        const payload = jwt.verify(token, SECRET_KEY);
        const user = users.find(u => u.username === payload.username);
        if (!user) {
            res.clearCookie('token');
            return res.status(401).send('User not found');
        }
        req.user = user;
        next();
    } catch (err) {
        res.clearCookie('token');
        return res.status(401).send('Invalid or expired token');
    }
}