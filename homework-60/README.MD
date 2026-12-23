simple RESTful API express server

## Install

```bash
npm install
```

## Environment

Create `.env` file:

```dotenv
PORT=3000
```

## Run project in dev mode:

```bash
npm run dev
```

## Run project in prod mode:

```bash
npm run start
```

## Project structure

```
src/
  server.js        - app entry point, connects routers
  routes/          - route modules (index, user, article)
  controllers/     - request handlers (index, user, article)
```

## Routes

All responses are plain text. Request body is not required for any route.

### Root

#### Get root

- Select Method: `GET`
- Enter URL: `http://localhost:3000/`

Response:

```text
Get root route
```

### Users

#### Get users

- Select Method: `GET`
- Enter URL: `http://localhost:3000/users`

Response:

```text
Get users route
```

#### Post users

- Select Method: `POST`
- Enter URL: `http://localhost:3000/users`

Response:

```text
Post users route
```

#### Get user by Id

- Select Method: `GET`
- Enter URL: `http://localhost:3000/users/:userId` (for example `http://localhost:3000/users/5`)

Response:

```text
Get user by Id route: 5
```

#### Put user by Id

- Select Method: `PUT`
- Enter URL: `http://localhost:3000/users/:userId` (for example `http://localhost:3000/users/5`)

Response:

```text
Put user by Id route: 5
```

#### Delete user by Id

- Select Method: `DELETE`
- Enter URL: `http://localhost:3000/users/:userId` (for example `http://localhost:3000/users/5`)

Response:

```text
Delete user by Id route: 5
```

### Articles

#### Get articles

- Select Method: `GET`
- Enter URL: `http://localhost:3000/articles`

Response:

```text
Get articles route
```

#### Post articles

- Select Method: `POST`
- Enter URL: `http://localhost:3000/articles`

Response:

```text
Post articles route
```

#### Get article by Id

- Select Method: `GET`
- Enter URL: `http://localhost:3000/articles/:articleId` (for example `http://localhost:3000/articles/7`)

Response:

```text
Get article by Id route: 7
```

#### Put article by Id

- Select Method: `PUT`
- Enter URL: `http://localhost:3000/articles/:articleId` (for example `http://localhost:3000/articles/7`)

Response:

```text
Put article by Id route: 7
```

#### Delete article by Id

- Select Method: `DELETE`
- Enter URL: `http://localhost:3000/articles/:articleId` (for example `http://localhost:3000/articles/7`)

Response:

```text
Delete article by Id route: 7
```
