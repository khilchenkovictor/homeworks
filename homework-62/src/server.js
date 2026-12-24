import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import articleRouter from './routes/article.js';
import userRouter from './routes/user.js';

dotenv.config();

const app = express()
const PORT = process.env.PORT || 3001;

app.use(express.static(path.join(import.meta.dirname, '../public')));
app.set('views', path.join(import.meta.dirname, 'views'));
app.use('/users', userRouter);
app.use('/articles', articleRouter);

async function runServer() {
    try {
        app.listen(PORT, () => {
            console.log(`Server is running on port: ${PORT}`);
        })
    } catch (e) {
        console.error('Start server Error', e);
    }
}

runServer();