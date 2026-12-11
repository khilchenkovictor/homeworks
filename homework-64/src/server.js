import dotenv from 'dotenv';
import express from 'express';
import bcrypt from 'bcrypt';
import path from 'path';
import passport from 'passport';
import session from 'express-session';
import { Strategy as LocalStrategy } from 'passport-local';
import { isAuthenticated } from './middleware/auth.js';

dotenv.config();

const app = express()
const PORT = process.env.PORT || 3001;
const SECRET_KEY = process.env.SECRET_KEY;
const users = [];

if (!SECRET_KEY) {
    throw new Error('SECRET_KEY is missing in .env file');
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

app.post('/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).send('email and password are required');
    }

    if (users.find(u => u.email === email)) {
        return res.status(400).send('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    users.push({ email, hash });
    res.send('User registered successfully');
});

app.post('/login', passport.authenticate('local', {
    successRedirect: '/protected',
    failureRedirect: '/login'
}));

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
           <p><a href="/logout">Logout</a></p>`
        : `<p><a href="/register">Register</a></p>
           <p><a href="/login">Login</a></p>`;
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

app.use((err, req, res, next) => {
    res.status(err.status || 500).send(err.message);
});


passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
        const user = users.find(user => user.email === email);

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
}))

passport.serializeUser((user, done) => {
    done(null, user.email);
})

passport.deserializeUser((email, done) => {
    const user = users.find(user => user.email === email);
    done(null, user || false);
})

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
