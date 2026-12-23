Express server with Passport.js local authorization (email + password), comments API and new routes /export and /stats and /author/:name with middlewarw and controllers

## Middleware

Server runs on port `3000` by default. All responses are text.

| Middleware | File | What it does |
|---|---|---|
| `logRequests` | `src/middleware/logger.js` | logs method, url, status and time of every request (all routes, including `/`) |
| `isAuthenticated` | `src/middleware/auth.js` | returns `401` if user is not logged in |
| `validateRegister`, `validateLogin`, `validateComments` | `src/middleware/validation.js` | check request body with zod, return `400` if data is invalid |
| error handler and `404` | `src/server.js` | return errors as text (`400` invalid data or id, `404` route not found, `500` server error) |

Sessions are handled by `express-session` + Passport.

| Route | Middleware |
|---|---|
| `/` | `logRequests` |
| `POST /register` | `logRequests`, `validateRegister` |
| `POST /login` | `logRequests`, `validateLogin` |
| `/protected` | `logRequests`, `isAuthenticated` |
| `POST`, `PATCH`, `PUT`, `DELETE` `/api/comments...` | `logRequests`, `isAuthenticated` (`POST /` and `PUT /:id` also `validateComments`) |
| `GET /api/comments...` | `logRequests` |

Project structure (MVC): models in `src/db`, controllers in `src/controllers`, routes in `src/routes`, middleware in `src/middleware`.

## Install

```bash
npm install
```

## Environment

Create `.env` file:

```dotenv
PORT=3000
SECRET_KEY=your_secret_key
MONGODB_URI="mongodb+srv://<user>:<password>@<clusterData>/<databaswName>"
```

## How to connect MongoDB

1. Login in MongoDB Atlas
2. Create cluster or use existing cluster with collections "comments" and "users"
3. In Network Access, allow connections from the IP address of the machine
   where the server will run
4. Copy connection string from Atlas and paste it in your `.env` file

## Mongoose

The project uses [Mongoose](https://mongoosejs.com/) instead of the native MongoDB Node.js Driver. Connection is made with `mongoose.connect(MONGODB_URI)` in `src/server.js`. All database operations go through the models below.

### Schemas

`Comment` - `src/db/commentsSchema.js`, collection `comments`

| Field | Type | Validation / options |
|---|---|---|
| `name` | String | required, trim, max length 100 |
| `text` | String | required, trim, max length 2000 |
| `date` | Date | default `Date.now` |

Indexes: `{ name: 1 }` (filtering by author), `{ date: -1 }` (sorting by date).

Also in this schema:

- virtual field `preview` - first 50 characters of `text` (not stored in DB, included in JSON)
- static method `Comment.findByAuthor(name, limit)` - comments of one author, newest first

### New route: comments by author

`GET /api/comments/author/:name?limit=20` - uses `Comment.findByAuthor`. Returns comments of the author sorted by date (newest first), `limit` max `100`. Example: `GET http://localhost:3000/api/comments/author/Ivan`

```json
[
    {
        "_id": "6b2688b611b3e27488928f28",
        "name": "Ivan",
        "text": "Hi",
        "date": "2026-12-19T13:37:58.367Z",
        "__v": 0,
        "preview": "Hi",
        "id": "6b2688b611b3e27488928f28"
    }
]
```

If the author has no comments, an empty array `[]` is returned.

`User` - `src/db/userSchema.js`, collection `users`

| Field | Type | Validation / options |
|---|---|---|
| `email` | String | required, unique, trim, lowercase |
| `hash` | String | required (bcrypt hash of password) |

Indexes: unique index on `email`.

Mongoose creates indexes automatically on start (`autoIndex`). Validation errors are returned as `400`, invalid ids (`CastError`) as `400 Invalid id`.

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

- `http://localhost:3000/` - home page with links
- `http://localhost:3000/register` - register form
- `http://localhost:3000/login` - login form
- `http://localhost:3000/protected` - protected page (only for logged in users)
- `http://localhost:3000/styles.css` - css styles in public folder

## Authorization

Authorization works with Passport local strategy and express-session. Сookie with `httpOnly` and `secure` settings.

It possible to check authorization functionality in web interface manualy, in Postman or other API client

### Registration:

- Select Method: `POST`
- Enter URL: `http://localhost:3000/register`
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
- Enter URL: `http://localhost:3000/login`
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
- Enter URL: `http://localhost:3000/protected`

Login first. Without login server returns error 401.

### Comments page:

- Select Method: `GET`
- Enter URL: `http://localhost:3000/comments`

Login not required. Also you can open this in web.
Data is read with `Comment.find().limit(20).lean()` (Mongoose model). Collection from MongoDB will display in html page with author`s name, text and date of publication. If the collection is empty, the list will be empty.

### Logout:

- Select Method: `GET`
- Enter URL: `http://localhost:3000/logout`

## Comments API 

Routes store in `src/routes/comments.js` and imported in `server.js` (`app.use('/api/comments', commentsRouter)`).

### Routes table

| Method | URL | Mongoose method | MongoDB operation | Description |
|---|---|---|---|---|
| POST | `/api/comments` | `Comment.create` | insertOne | add one comment |
| POST | `/api/comments/bulk` | `Comment.insertMany` | insertMany | add many comments |
| PATCH | `/api/comments/:id` | `Comment.updateOne` | updateOne | update fields of one comment |
| PATCH | `/api/comments` | `Comment.updateMany` | updateMany | update many comments by `name` |
| PUT | `/api/comments/:id` | `Comment.replaceOne` | replaceOne | replace whole comment |
| DELETE | `/api/comments/:id` | `Comment.deleteOne` | deleteOne | delete one comment |
| DELETE | `/api/comments?name=` | `Comment.deleteMany` | deleteMany | delete all comments with `name` |
| GET | `/api/comments` | `Comment.find` | find + projection | read comments with filter and fields |
| GET | `/api/comments/author/:name` | `Comment.findByAuthor` (static) | find + sort + limit | comments of one author, newest first, with virtual field `preview` |
| GET | `/api/comments/export` | `Comment.find().cursor()` | find + cursor | download all comments as NDJSON file, one document at a time |
| GET | `/api/comments/export-array` | `Comment.find().lean()` | find | download all comments as NDJSON file, all documents loaded into memory first (for comparison with `/export`) |
| GET | `/api/comments/stats` | `Comment.aggregate` | aggregate (`$group`, `$project`) | statistics: total, unique authors, average text length |

### Routes description

insertOne - POST /api/comments

Request body:
 
```json
{ "name": "Ivan", "text": "Hi" }
```
 
Response `201 Created`:
 
```json
{ "_id": "...", "name": "Ivan", "text": "Hi", "date": "2026-12-19T00:00:00.000Z", "__v": 0 }
```
 
Error `400` if a required field is missing:

```json
{ "error": "comments validation failed: name: Path `name` is required." }
```

insertMany - POST /api/comments/bulk

Request body:

```json
[
    { "name": "Ivan", "text": "Hi" },
    { "name": "Alex", "text": "Hello" }
]
```

Response `201 Created`:

```json
{
    "insertedCount": 2,
    "docs": [
        {
            "name": "Ivan",
            "text": "Hi",
            "_id": "6b2688b611b3e27488928f28",
            "date": "2026-12-19T13:37:58.367Z",
            "__v": 0
        },
        {
            "name": "Alex",
            "text": "Hello",
            "_id": "6b2688b611b3e27488928f29",
            "date": "2026-12-19T13:37:58.369Z",
            "__v": 0
        }
    ]
}
```

updateOne - PATCH /api/comments/:id

Request body:

```json
{ "text": "New text" }
```

Response `200 OK`:

```json
{
    "acknowledged": true,
    "modifiedCount": 1,
    "upsertedId": null,
    "upsertedCount": 0,
    "matchedCount": 1
}
```

Error `400` if body has no fields to update (`{}`):

```json
{ "error": "No fields to update" }
```

Error `400` if `:id` is not valid:

```json
{ "error": "Invalid id" }
```

Error `404` if comment with this id does not exist:

```json
{ "error": "Comment not found" }
```

updateMany - PATCH /api/comments

Request body:

```json
{ 
    "filter": { "name": "Ivan" }, 
    "update": { "text": "Edited" } 
}
```

Response `200 OK`:

```json
{
    "acknowledged": true,
    "modifiedCount": 2,
    "upsertedId": null,
    "upsertedCount": 0,
    "matchedCount": 2
}
```

Error `400` if `filter` or `update` is missing or empty:

```json
{ "error": "filter.name and update are required" }
```

replaceOne - PUT /api/comments/:id

Request body:

```json
{ 
    "name": "Ivan", 
    "text": "Replaced"
}
```

Response `200 OK`:

```json
{
    "acknowledged": true,
    "modifiedCount": 1,
    "upsertedId": null,
    "upsertedCount": 0,
    "matchedCount": 1
}
```

Error `400` if some field is missing:

```json
{ "error": "name, text are required" }
```

Error `404` if comment with this id does not exist:

```json
{ "error": "Comment not found" }
```

deleteOne - DELETE /api/comments/:id

Response `200 OK`:

```json
{
    "acknowledged": true,
    "deletedCount": 1
}
```

Error `400` if `:id` is not valid:

```json
{ "error": "Invalid id" }
```

Error `404` if comment with this id does not exist (for example, when deleting the same comment twice):

```json
{ "error": "Comment not found" }
```

deleteMany - DELETE /api/comments?name=Ivan

Response `200 OK`:

```json
{
    "acknowledged": true,
    "deletedCount": 2
}
```

If nothing was found, `deletedCount` is `0`.
Error `400` if `name` is missing:

```json
{ "error": "name parameter is required" }
```

find with projection - GET /api/comments

Implemented with `Comment.find(filter, projection).limit(limit).lean()`. Query parameters (all optional):

- `name` - return only comments with this name
- `fields` - projection, comma separated list of fields to return (`name`, `text`, `date`). Field `_id` is always returned
- `limit` - max number of comments (default `20`, max `100`)

Example without projection: `GET http://localhost:3000/api/comments?name=Ivan&limit=1`

```json
[
    {
        "_id": "6b2688b611b3e27488928f28",
        "name": "Ivan",
        "text": "Hi",
        "date": "2026-12-19T13:37:58.367Z",
        "__v": 0
    }
]
```

Example with projection: `GET http://localhost:3000/api/comments?name=Ivan&fields=name,date&limit=1`

```json
[
    {
        "_id": "6b2688b611b3e27488928f28",
        "name": "Ivan",
        "date": "2026-12-19T13:37:58.367Z"
    }
]
```

Error `400` if `fields` has no allowed fields (`?fields=foo`):

```json
{ "error": "No valid fields in \"fields\"" }
```

cursor - GET /api/comments/export

Get comments from DB with `Comment.find().lean().cursor()` and writes them one by one (`for await...of`, `res.write`), without storing all documents in an array. Response is downloaded as NDJSON file. Example:

```
{"_id":"6b2688b611b3e27488928f28","name":"Ivan","text":"Hi","date":"2026-12-19T13:37:58.367Z","__v":0}
{"_id":"6b2688b611b3e27488928f29","name":"Alex","text":"Hello","date":"2026-12-19T13:37:58.369Z","__v":0}
```

aggregate - GET /api/comments/stats

Uses `Comment.aggregate()` with `$group` (count, unique authors with `$addToSet`, average text length with `$avg`) and `$project`. Response `200 OK` with next json:

```json
{ "totalComments": 2, "uniqueAuthors": 2, "avgTextLength": 3.5 }
```

### How to test

Follow in browser:

- `http://localhost:3000/api/comments/export`
- `http://localhost:3000/api/comments/export-array`
- `http://localhost:3000/api/comments/stats`

or check it in postman by method GET.

Also you can use this curl in PowerShell to check time of first bytes download:

```bash
curl.exe -s -o NUL -w "first byte: %{time_starttransfer}s, total: %{time_total}s\n" http://localhost:3000/api/comments/export
curl.exe -s -o NUL -w "first byte: %{time_starttransfer}s, total: %{time_total}s\n" http://localhost:3000/api/comments/export-array
```

## Other info

- Users are stored in mongoDB.

## Example id

5a9427648b0beebeb6957a21
5a9427648b0beebeb6957a22
5a9427648b0beebeb6957a38
5a9427648b0beebeb6957a4b
5a9427648b0beebeb6957a88

