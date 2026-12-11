Express server with Passport.js local authorization (email + password).
## Install

```bash
npm install
```

## Environment

Create `.env` file:

```dotenv
PORT=3001
SECRET_KEY=your_secret_key
```

## Run project in dev mode:

```bash
npm run dev
```

## Run project in prod mode:

```bash
npm run start
```

## Pages and static files

To check pages, run project and visit addresses:

- `http://localhost:3001/` - home page with links
- `http://localhost:3001/register` - register form
- `http://localhost:3001/login` - login form
- `http://localhost:3001/protected` - protected page (only for logged in users)
- `http://localhost:3001/styles.css` - css styles in public folder

## Authorization

Authorization works with Passport local strategy and express-session. Сookie with `httpOnly` and `secure` settings.

It possible to check authorization functionality in web interface manualy, in Postman or other API client

### Registration:

- Select Method: `POST`
- Enter URL: `http://localhost:3001/register`
- Select: `raw`
- Select: `JSON`

And send:

```json
{
    "email": "yourtest@mail.com",
    "password": "yourtestpassword"
}
```

### Login:

- Select Method: `POST`
- Enter URL: `http://localhost:3001/login`
- Select: `raw`
- Select: `JSON`

And send:

```json
{
    "email": "yourtest@mail.com",
    "password": "yourtestpassword"
}
```

### Protected page:

- Select Method: `GET`
- Enter URL: `http://localhost:3001/protected`

Login first. Without login server returns error 401.

### Logout:

- Select Method: `GET`
- Enter URL: `http://localhost:3001/logout`

## Other info

- Users are stored in memory.
- All registered users are removed when the server restarts.
