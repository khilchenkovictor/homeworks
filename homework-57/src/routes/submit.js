import querystring from 'node:querystring';
import { providePage, sendHtml, escapeHtml } from '../utils/html.js';
import { validateForm } from '../utils/validation.js';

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

        const MAX_BODY_SIZE = 1024 * 1024;
        let bodySize = 0;
        let tooLarge = false;
        const chunks = [];

        req.on('data', (chunk) => {

            if (tooLarge) return;
            bodySize += chunk.length;

            if (bodySize > MAX_BODY_SIZE) {
                tooLarge = true;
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

            try {
                if (tooLarge) return;
                const body = Buffer.concat(chunks).toString('utf8');
                const formData = querystring.parse(body);
                const result = validateForm(formData);
                if (!result.valid) {
                    sendHtml(res, providePage('400', '<h1>Invalid form data</h1>'), 400);
                    return;
                }

                sendHtml(res, providePage('Submitted',
                    `<h1>Form Submitted</h1>
                    <p>Name: ${escapeHtml(result.name)}</p>
                    <p>Email: ${escapeHtml(result.email)}</p>`), 200);
                    
            } catch (err) {
                sendHtml(res, providePage('500', '<h1>Server Error</h1>'), 500);
                console.error(err)
            }
        });

        return true;
    }
}