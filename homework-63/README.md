Express server with Pug/EJS templates, theme cookies, and JWT authentication.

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

## Static files

To check static files, run project and visit addresses:

- `http://localhost:3001/ejs` - ejs template
- `http://localhost:3001/pug` - pug template
- `http://localhost:3001/favicon.ico` - icon in public folder
- `http://localhost:3001/theme.js` - change theme script for button
- `http://localhost:3001/styles.css` - css styles in public folder

## Authorization

It possible to check authorization functionality in Postman or other API client

### Registration:

- Select Method: `POST`
- Enter URL: `http://localhost:3001/register`
- Select: `raw`
- Select: `JSON`

And send:

```json
{
    "username": "yourtestuser",
    "password": "yourtestpassword"
}
```

### Profile:

- Select Method: `GET`
- Enter URL: `http://localhost:3001/profile`

### Login:

- Select Method: `POST`
- Enter URL: `http://localhost:3001/login`
- Select: `raw`
- Select: `JSON`

And send:

```json
{
    "username": "yourtestuser",
    "password": "yourtestpassword"
}
```

### Logout:

- Select Method: `GET`
- Enter URL: `http://localhost:3001/logout`

## Other info

- Users are stored in memory.
- All registered users are removed when the server restarts.
