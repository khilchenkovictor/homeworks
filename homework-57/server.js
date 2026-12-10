import http from 'node:http';
import { handlePageRequest } from './routes/pages.js';
import { handleSubmitRequest } from './routes/submit.js';

const server = http.createServer((req, res) => {

    console.log(req.method, req.url);

    const pageSelected = handlePageRequest(req, res);

    if (!pageSelected) {
        console.log('какой-то ответ');
    }

    if (handleSubmitRequest(req, res)) {
        return;
    }
});

server.listen(3000, () => {
    console.log('Server is running on port 3000');
});