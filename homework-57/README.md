Simple http server with only Node.js

## Run

```bash
npm start
```

in dev mode:

```bash
npm run dev
```
To use another port:

PowerShell:
```powershell
$env:PORT=4000; node src/server.js
```

cmd: 
```cmd
set PORT=4000 && node src/server.js
```

Linux/macOS/Git Bash: 
```bash
PORT=4000 node src/server.js
```

## Endpoints

| Request | Response | Body |
|---|---|---|
| `GET /` | `200 OK` | `<h1>Home</h1><p>Welcome to the Home Page</p>` |
| `GET /about` | `200 OK` | `<h1>About</h1><p>Learn more about us</p>` |
| `GET /contact` | `200 OK` | `<h1>Contact</h1><p>Get in touch</p>` |
| `GET /nope` | `404 Not Found` | `<h1>Page Not Found</h1>` |

POST /submit
Response: `200 OK`

### Errors
 
| Request | Response | Body |
|---|---|---|
| `POST /submit` with empty `name` or `email` | `400 Bad Request` | `<h1>Invalid form data</h1>` |
| `POST /submit` with repeated field (`name=a&name=b`) | `400 Bad Request` | `<h1>Invalid form data</h1>` |
| `POST /submit` with another `Content-Type` (e.g. JSON) | `415 Unsupported Media Type` | `<h1>Unsupported Media Type</h1>` |
| `POST /submit` with body larger than 1 MB | `413 Payload Too Large` | `<h1>Payload Too Large</h1>` |
| Any other method or path (`PUT /`, `POST /about`) | `404 Not Found` | `<h1>Page Not Found</h1>` |
| Unexpected server failure | `500 Internal Server Error` | `<h1>Server Error</h1>` |