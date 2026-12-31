# DataDash | Data Analytics Dashboard

Adapted and maintained by [Diamond Raj](https://github.com/diamondraj)

Explore sample sales, revenue, profit and customer counts by product category, order status and date. The dashboard includes light and dark themes, responsive charts, registration and sign-in.

## Quick start

Install Node.js 24 with npm. Extract the ZIP, open a terminal in the directory containing this README and run the following commands.

```sh
npm run setup
npm test
npm start
```

Open [DataDash](http://127.0.0.1:5000) and register with a test email and unique test password. The local demo generates 100 sample records. Accounts and records disappear on restart. Sign out and register again if a previous session expires. Use Ctrl+C to stop.

## Persistent MongoDB version

1. Run the setup command above and stop the demo.
2. Copy backend/.env.example to backend/.env and set MONGODB_URI to a dedicated database. Generate a JWT_SECRET with the following command and paste its output after JWT_SECRET= in the local file. Keep that file private.
```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```
3. From the project root run the following commands with MongoDB running.
```sh
cd backend
node seed.js
npm start
```
4. Visit http://localhost:5000 and create an account. Seeding skips existing records and leaves users intact. All authenticated accounts share the sample dataset.

## Development

Run the backend on port 5000 and use `npm run dev --prefix frontend` in a separate terminal. Vite proxies /api to the local server. For a separate host, set VITE_API_URL to its API address including /api before building. Run `npm run build --prefix frontend` after UI edits.

| Route | Purpose |
| --- | --- |
| POST /api/auth/register | Create an account using name, email and password |
| POST /api/auth/login | Exchange email and password for a JWT |
| GET /api/data | Send a Bearer token and optional category, status, startDate and endDate parameters |
| GET /api/health | Check the server process |

Dates use YYYY-MM-DD with inclusive UTC boundaries. Customer counts are summed across records and may include returning customers.

## Scope

The React and Tailwind interface uses Recharts. Express handles the API with bcrypt and JWT. The optional persistent mode uses Mongoose. The sidebar's secondary workspace tools, including files, messages and calendar, are visual placeholders from the supplied design. There is no password recovery service. The landing image and texture load from external sites.

See [edition notices](LICENSE.md) before redistributing the source. The unrelated starter app from the input archive is excluded.
