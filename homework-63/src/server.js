import dotenv from 'dotenv';
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import path from 'path';
import cookieParser from 'cookie-parser';
import pug from 'pug';
import ejs from 'ejs';
import { isAuthenticated } from './middleware/auth.js';


dotenv.config();

const app = express()
const PORT = process.env.PORT || 3001;
const SECRET_KEY = process.env.SECRET_KEY;
export const users = [];

if (!SECRET_KEY) {
    throw new Error('SECRET_KEY is missing in .env file');
}

function setAuthCookie(res, username) {
    const token = jwt.sign(
        { username: username },
        SECRET_KEY,
        { expiresIn: '1h' }
    );

    res.cookie('token', token, { httpOnly: true });
}

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.set('views', path.join(import.meta.dirname, 'views'));

app.get('/pug', (req, res) => {
    const theme = req.cookies.theme || 'light';
    res.render('pug/index.pug', { title: 'PUG', theme });
});

app.get('/ejs', (req, res) => {
    const theme = req.cookies.theme || 'light';
    res.render('ejs/index.ejs', { title: 'EJS', theme })
});

app.engine('pug', pug.__express);
app.engine('ejs', ejs.__express);

app.use(express.static(path.join(import.meta.dirname, '../public')));

app.get('/', (req, res) => {
    res.redirect('/pug');
});

app.post('/api/toggle-theme', (req, res) => {
    const currentTheme = req.cookies.theme || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    res.cookie('theme', newTheme);
    res.json({ theme: newTheme });
});

app.post('/register', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).send('Username and password are required');
    }

    if (users.find(u => u.username === username)) {
        return res.status(400).send('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    users.push({ username, hash });

    setAuthCookie(res, username);
    res.send('User registered successfully');
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).send('Username and password are required');
    }
    
    const user = users.find(u => u.username === username);
    if (!user) {
        return res.status(400).send('Invalid username or password');
    }

    const valid = await bcrypt.compare(password, user.hash);
    if (!valid) {
        return res.status(400).send('Invalid username or password');
    }

    setAuthCookie(res, username);
    res.json({
        message: 'Login successful',
    });
});

app.get('/profile', isAuthenticated, (req, res) => {
    res.json({ username: req.user.username });
});

app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.send('Logged out');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
