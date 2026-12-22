import dotenv from 'dotenv';
import express from 'express';
import bcrypt from 'bcrypt';
import path from 'path';
import passport from 'passport';
import session from 'express-session';
import { Strategy as LocalStrategy } from 'passport-local';
import mongoose from 'mongoose';
import { isAuthenticated } from './middleware/auth.js';
import { Comment } from './db/commentsSchema.js';
import { User } from './db/userSchema.js';
import commentsRouter from './routes/comments.js';

import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);
// add this because i don`t know how fix error connection

dotenv.config();

const app = express()
const PORT = process.env.PORT || 3001;
const SECRET_KEY = process.env.SECRET_KEY;
const connectionString = process.env.MONGODB_URI;

if (!SECRET_KEY) {
    throw new Error('SECRET_KEY is missing in .env file');
}

if (!connectionString) {
    console.error('MONGODB_URI is not defined in the environment variables');
    process.exit(1);
}

function connectDB() {
    return mongoose.connect(connectionString);
}

app.use(session({
    secret: SECRET_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: 'auto',
    }
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(passport.initialize());
app.use(passport.session());

app.use(express.static(path.join(import.meta.dirname, '../public')));

app.use('/api/comments', commentsRouter);

app.post('/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send('email and password are required');
    }

    if (await User.findOne({ email })) {
        return res.status(400).send('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    await User.create({ email, hash });
    res.send('User registered successfully');
});

app.post('/login', passport.authenticate('local', {
    successRedirect: '/protected',
    failureRedirect: '/login'
}));

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]));

const renderPage = (title, content) => `
<!DOCTYPE html>
<html><head><title>${title}</title>
<link rel="stylesheet" href="/styles.css"></head><body>
<h1>${title}</h1>
${content}
</body></html>`;

app.get('/', (req, res) => {
    const content = req.isAuthenticated()
        ? `<p>Hello, ${req.user.email}!</p>
           <p><a href="/protected">Protected Page</a></p>
           <p><a href="/logout">Logout</a></p>
           <p><a href="/comments">Comments</a></p>`
        : `<p><a href="/register">Register</a></p>
           <p><a href="/login">Login</a></p>
           <p><a href="/comments">Comments</a></p>`;
    res.send(renderPage('Home', content));
});

app.get('/register', (req, res) => {
    res.send(renderPage('Register', `
        <form method="post" action="/register">
            <input name="email" type="email" required placeholder="Email" />
            <input name="password" type="password" required placeholder="Password" />
            <button>Register</button>
        </form>
    `));
});

app.get('/login', (req, res) => {
    res.send(renderPage('Login', `
        <form method="post" action="/login">
            <input name="email" type="email" required placeholder="Email" />
            <input name="password" type="password" required placeholder="Password" />
            <button>Login</button>
        </form>
    `));
});

app.get('/protected', isAuthenticated, (req, res) => {
    res.send(renderPage('Protected Page', `
        <p>Hello, ${req.user.email}!</p>
        <p><a href="/logout">Logout</a></p>
    `));
});

app.get('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.session.destroy(() => {
            res.clearCookie('connect.sid');
            res.redirect('/');
        });
    });
});

app.get('/comments', async (req, res, next) => {

    try {
        const comments = await Comment.find().limit(20).lean();
        res.send(renderPage('comments', `
        <ul>
            ${comments.map(comment => `
                    <li>
                        <h3>${escapeHtml(comment.name)}</h3> 
                        <p>${escapeHtml(comment.text)}</p>
                        <div>${comment.date}</div>
                    </li>
                `).join('')}
        </ul>
    `));
    } catch (err) {
        next(err);
    }

});

app.use((err, req, res, next) => {
    if (err.name === 'ValidationError') {
        return res.status(400).json({ error: err.message });
    }
    if (err.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid id' });
    }
    res.status(err.status || 500).send(err.message);
});


passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
        const user = await User.findOne({ email });

        if (!user) {
            return done(null, false, { message: 'User not found' });
        }

        const isValid = await bcrypt.compare(password, user.hash);
        if (!isValid) {
            return done(null, false, { message: 'Invalid password' });
        }

        return done(null, user);
    } catch (error) {
        return done(error)
    }
}));

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user || false);
    } catch (err) {
        done(err);
    }
});

async function connect() {
    try {
        await connectDB();
        console.log("Connected to MongoDB");

        app.listen(PORT, () => {
            console.log(`Server is running on port: ${PORT}`);
        })

    } catch (e) {
        console.error('Error connection with Database', e);
        process.exit(1)
    }
}

connect();
