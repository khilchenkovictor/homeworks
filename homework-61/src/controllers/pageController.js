import { Comment } from '../db/commentsSchema.js'

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]));

const renderPage = (title, content) => `
<!DOCTYPE html>
<html><head><title>${title}</title>
<link rel="stylesheet" href="/styles.css"></head><body>
<h1>${title}</h1>
${content}
</body></html>`;


export async function mainPage(req, res) {
    const content = req.isAuthenticated()
        ? `<p>Hello, ${req.user.email}!</p>
           <p><a href="/protected">Protected Page</a></p>
           <p><a href="/logout">Logout</a></p>
           <p><a href="/comments">Comments</a></p>`
        : `<p><a href="/register">Register</a></p>
           <p><a href="/login">Login</a></p>
           <p><a href="/comments">Comments</a></p>`;
    res.send(renderPage('Home', content));
}

export async function registerPage(req, res) {
    res.send(renderPage('Register', `
        <form method="post" action="/register">
            <input name="email" type="email" required placeholder="Email" />
            <input name="password" type="password" required placeholder="Password" />
            <button>Register</button>
        </form>
    `));
}

export async function loginPage(req, res) {
    res.send(renderPage('Login', `
        <form method="post" action="/login">
            <input name="email" type="email" required placeholder="Email" />
            <input name="password" type="password" required placeholder="Password" />
            <button>Login</button>
        </form>
    `));
}

export async function protectedPage(req, res) {
    res.send(renderPage('Protected Page', `
        <p>Hello, ${req.user.email}!</p>
        <p><a href="/logout">Logout</a></p>
    `));
}

export async function commentsPage(req, res, next) {
    try {
        const comments = await Comment.find().limit(20).lean();
        res.send(renderPage('comments', `
        <ul>
            ${comments.map(comment => `
                    <li>
                        <h3>${escapeHtml(comment.name)}</h3> 
                        <p>${escapeHtml(comment.text)}</p>
                        <div>${comment.date}</div>
                    </li>
                `).join('')}
        </ul>
    `));
    } catch (err) {
        next(err);
    }
}
