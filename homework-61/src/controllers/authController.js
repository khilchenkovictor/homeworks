import bcrypt from 'bcrypt';
import { User } from '../db/userSchema.js';

export async function register(req, res) {
    try {
        const { email, password } = req.body;

        if (await User.findOne({ email })) {
            return res.status(400).send('User already exists');
        }

        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        await User.create({ email, hash });
        res.send('User registered successfully');

    } catch (err) {
        console.error('Registration error:', err);
        return res.status(500).send('Internal server error');
    }
}

export async function logout(req, res, next) {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.session.destroy(() => {
            res.clearCookie('connect.sid');
            res.redirect('/');
        });
    });
} 