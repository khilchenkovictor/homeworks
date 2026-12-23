import dotenv from 'dotenv';
import express from 'express';
import indexRouter from './routes/index.js';
import userRouter from './routes/user.js';
import articleRouter from './routes/article.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use('/', indexRouter);
app.use('/users', userRouter);
app.use('/articles', articleRouter);

async function connect() {
    try {
        app.listen(PORT, () => {
            console.log(`Server is running on port: ${PORT}`);
        })

    } catch (e) {
        console.error('Error', e);
    }
}

connect();