Simple Express server that show article and user pages. For display users data used PUG and for articles EJS. Data store in Json files in folder "data"

## Install

npm install
|
## Run

npm run dev

## Маршруты
 
| Метод | URL                  | Шаблонизатор | Описание                        |
|-------|----------------------|--------------|---------------------------------|
| GET   | /users               | Pug          | user list       |
| GET   | /users/:userId       | Pug          | users data       |
| GET   | /articles            | EJS          | article list              |
| GET   | /articles/:articleId | EJS          | Article data             |

Wrong user or article - server responce 404