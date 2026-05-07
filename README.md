## BildyApp API

REST API for managing companies, clients, projects, delivery notes, signatures, PDF generation, real-time notifications, and API documentation.

## Main endpoints
- GET /api-docs
- POST /api/user/register
- PUT /api/user/validation
- POST /api/user/login
- PUT /api/user/register
- PATCH /api/user/company
- PATCH /api/user/logo
- GET /api/user
- POST /api/user/refresh
- POST /api/user/logout
- DELETE /api/user
- POST /api/user/invite
- POST /api/client
- PUT /api/client/:id
- GET /api/client
- GET /api/client/archived
- GET /api/client/:id
- DELETE /api/client/:id
- PATCH /api/client/:id/restore
- POST /api/project
- PUT /api/project/:id
- GET /api/project
- GET /api/project/archived
- GET /api/project/:id
- DELETE /api/project/:id
- PATCH /api/project/:id/restore
- POST /api/deliverynote
- GET /api/deliverynote
- GET /api/deliverynote/:id
- GET /api/deliverynote/pdf/:id
- PATCH /api/deliverynote/:id/sign
- DELETE /api/deliverynote/:id

## Installation and setup

Install dependencies:

```bash
npm install
```

Create your environment file:

```bash
copy .env.example .env
```

Fill in the required values in `.env`, especially `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`.

Start the API:

```bash
npm run dev
```

Use the `api.http` file to test the endpoints.

## Testing

Run the automated integration tests with:

```bash
npm.cmd test
```

Run the coverage report with:

```bash
npm.cmd run test:coverage
```

## Documentation
Run the server and open http://localhost:3000/api-docs to view the Swagger UI.

## Environment
Copy `.env.example` to `.env` and fill in the required values:

- `MONGODB_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`

Optional integrations:

- SMTP email: `MAIL_ENABLED`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- Slack 5XX logging: `SLACK_WEBHOOK_URL`

## Realtime
Socket.IO is attached to the same HTTP server. Connect with a JWT token:

```js
io("http://localhost:3000", {
  auth: {
    token: "Bearer your_access_token",
  },
});
```

Authenticated sockets join a room for their company. The API emits:

- `client:new`
- `project:new`
- `deliverynote:new`
- `deliverynote:signed`
