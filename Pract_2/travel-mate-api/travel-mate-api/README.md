# Travel_Mate - REST API Development (Practical 2)

Full-Stack Development Lab | Node.js + Express | In-memory CRUD | Tested with Postman

Student: Sanket Hiraman Tapal | PRN: 126M1B010

Backend for the Travel_Mate website (Experiment 1). It manages the **destinations** shown on the site
(Goa, Manali, Kashmir, Jaipur, Kerala, Agra). Data is stored in memory and resets on server restart.

## Run
```bash
cd travel-mate-api
npm install        # installs express + nodemon, creates package-lock.json
npm run dev        # nodemon server.js   (or: npm start)
```
Expected output: `Travel_Mate API running at http://localhost:3000`

## Destination fields
| Field | Rule |
|---|---|
| name | string, at least 3 characters |
| category | `beach`, `mountain` or `culture` |
| description | string, at least 5 characters |
| price | integer, INR per person, 500 to 500000 |

## Endpoints
| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| GET | /api/destinations | List destinations (optional `?category=beach`) | 200/400 |
| GET | /api/destinations/:id | Get one destination | 200/400/404 |
| POST | /api/destinations | Create destination | 201/400 |
| PUT | /api/destinations/:id | Update destination | 200/400/404 |
| DELETE | /api/destinations/:id | Delete destination | 200/400/404 |

## Postman
1. Import `Travel_Mate_API.postman_collection.json` (collection "Travel_Mate API").
2. Send requests A-K (each has a status-code test).
3. Screenshot create, read, update, delete and validation-error responses.

## Note: 200 vs 201 vs 400 vs 404
- **200 OK** - request succeeded (read, update, delete).
- **201 Created** - a new resource was created (POST).
- **400 Bad Request** - invalid data, e.g. name "Go", category "space", price 0, or id "abc".
- **404 Not Found** - the destination id or the endpoint does not exist.

## Viva answers
1. **REST API** - web API using HTTP methods on resources identified by URLs, usually exchanging JSON, stateless.
2. **CRUD** - Create, Read, Update, Delete (POST, GET, PUT, DELETE).
3. **GET vs POST** - GET reads data without a body; POST sends data in the body to create a resource.
4. **Express.js** - minimal Node.js web framework for routing and middleware.
5. **express.json()** - middleware that parses JSON request bodies into `req.body`.
6. **Request validation** - checking input (type, length, allowed values, range) before processing it.
7. **400 vs 404** - 400 when the request is invalid; 404 when the resource or endpoint is not found.
8. **Error-handling middleware** - middleware with four args `(err, req, res, next)` that returns a clean 500 response.
9. **Postman** - tool to build, send and test API requests and inspect responses.
10. **Why export a collection** - to share, re-run and submit the same tests reproducibly.
11. **In-memory vs database** - in-memory data is lost on restart; a database persists it.
12. **Meaningful status codes** - clients can react correctly to success or failure without parsing the message.

## Submission files
server.js, package.json, package-lock.json (created by `npm install`), Travel_Mate_API.postman_collection.json
