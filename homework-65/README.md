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
MONGODB_URI="mongodb+srv://<user>:<password>@<clusterData>/<databaswName>"
```

## How to connect MongoDB

1. Login in MongoDB Atlas
2. Create cluster or use existing cluster with collections "comments" and "users"
3. In Network Access, allow connections from the IP address of the machine
   where the server will run
4. Copy connection string from Atlas and paste it in your `.env` file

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

### Comments page:

- Select Method: `GET`
- Enter URL: `http://localhost:3001/comments`

Login not required. Also you can open this in web.
Collection from MongoDB will display in html page with author`s name, text and date of publication. If the collection is empty, the list will be empty.

### Logout:

- Select Method: `GET`
- Enter URL: `http://localhost:3001/logout`

## Other info

- Users are stored in mongoDB.
