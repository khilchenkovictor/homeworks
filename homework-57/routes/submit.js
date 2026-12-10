import querystring from 'node:querystring';
import { providePage, sendHtml } from '../utils/html.js';

export function handleSubmitRequest(req, res) {

    if (req.method !== 'POST') {
        return false;
    } else {

        const contentType = req.headers['content-type'];

        if (!contentType?.startsWith('application/x-www-form-urlencoded')) {
            sendHtml(
                res,
                providePage('415', '<h1>Unsupported Media Type</h1>'),
                415
            );

            return true;
        }

        const chunks = [];
        const bodySize = 0;
        const MAX_BODY_SIZE = 1024 * 1024;
        const tooLarge = false;

        if (bodySize > MAX_BODY_SIZE) {
            tooLarge = true;
        }

        if (!tooLarge) {
            chunks.push(chunk);
        }

        req.on('data', (chunk) => {
            bodySize += chunk.length;

            if (bodySize > MAX_BODY_SIZE) {
                sendHtml(
                    res,
                    providePage('413', '<h1>Payload Too Large</h1>'),
                    413
                );

                req.destroy();
                return;
            }
            chunks.push(chunk);
        })

        req.on('end', () => {
            const body = Buffer.concat(chunks).toString('utf8');

            const formData = querystring.parse(body);
            console.log(formData);
        });
        return true;
    }
}