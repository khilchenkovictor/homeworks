import dotenv from 'dotenv';
import express from 'express';
import bcrypt from 'bcrypt';
import path from 'path';
import passport from 'passport';
import session from 'express-session';
import { Strategy as LocalStrategy } from 'passport-local';
import mongoose from 'mongoose';
import { isAuthenticated } from './middleware/auth.js';
import { User } from './db/userSchema.js';
import commentsRouter from './routes/comments.js';
import { logRequests } from './middleware/logger.js';
import { validateRegister, validateLogin } from './middleware/validation.js';
import { register, logout } from './controllers/authController.js';
import { commentsPage, loginPage, mainPage, protectedPage, registerPage } from './controllers/pageController.js';

import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);
// add this because i don`t know how fix error connection

dotenv.config();

const app = express()
const PORT = process.env.PORT || 3000;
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

app.use(logRequests);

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

app.post('/register', validateRegister, register);

app.post('/login', validateLogin, passport.authenticate('local', {
    successRedirect: '/protected',
    failureRedirect: '/login'
}));

app.get('/', mainPage);
app.get('/register', registerPage);
app.get('/login', loginPage);
app.get('/protected', isAuthenticated, protectedPage);
app.get('/logout', logout);
app.get('/comments', commentsPage);

app.use((req, res) => {
    res.status(404).send('Not found');
});

app.use((err, req, res, next) => {
    if (err.name === 'ValidationError') {
        return res.status(400).send(err.message);
    }
    if (err.name === 'CastError') {
        return res.status(400).send('Invalid id');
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
