import http from 'node:http';
import { handlePageRequest } from './routes/pages.js';
import { handleSubmitRequest } from './routes/submit.js';
import { providePage, sendHtml } from './utils/html.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {

    try {

        console.log(req.method, req.url);

        const { pathname } = new URL(req.url, 'http://localhost');

        if (req.method === 'GET' && handlePageRequest(req, res)) return;
        if (req.method === 'POST' && pathname === '/submit') {
            handleSubmitRequest(req, res);
            return;
        }

        sendHtml(res, providePage('404', '<h1>Page Not Found</h1>'), 404)

    } catch (err) {
        console.error(err);
        if (!res.headersSent) sendHtml(res, providePage('500', '<h1>Server Error</h1>'), 500);
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});