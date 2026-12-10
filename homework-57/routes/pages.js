import { providePage, sendHtml } from '../utils/html.js';

export function handlePageRequest(req, res) {

    if (req.method !== 'GET') {
        return false
    } else {
        switch (req.url) {
            case '/':
                sendHtml(
                    res, 
                    providePage('Home', '<h1>Home</h1>'), 
                    200
                );
                break;
            case '/about':
                sendHtml(
                    res, 
                    providePage('About', '<h1>About</h1>'), 
                    200
                );
                break;
            case '/contact':
                sendHtml(
                    res, 
                    providePage('Contacts', '<h1>Contacts</h1>'), 
                    200
                );
                break;
            default:
                sendHtml(
                    res, 
                    providePage('404', '<h1>Page Not Found 404</h1>'), 
                    404
                );
                break;
        }
        return true;
    }
}
