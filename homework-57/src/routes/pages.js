import { providePage, sendHtml } from '../utils/html.js';

export function handlePageRequest(req, res) {

    if (req.method !== 'GET') {
        return false
    } else {
        const { pathname } = new URL(req.url, 'http://localhost');

        switch (pathname) {
            case '/':
                sendHtml(
                    res, 
                    providePage('Home', 
                        '<h1>Home</h1><p>Welcome to the Home Page</p>'
                    ), 
                    200
                );
                break;
            case '/about':
                sendHtml(
                    res, 
                    providePage('About', 
                        '<h1>About</h1><p>Learn more about us</p>'
                    ), 
                    200
                );
                break;
            case '/contact':
                sendHtml(
                    res, 
                    providePage('Contact', 
                        '<h1>Contact</h1><p>Get in touch</p>'
                    ),
                    200
                );
                break;
            default:
                sendHtml(
                    res, 
                    providePage('404', '<h1>Page Not Found</h1>'), 
                    404
                );
                break;
        }
        return true;
    }
}
