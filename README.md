# AI.Datadash | Data Analytics Dashboard · [Live demo ↗](https://datadash-diamondraj.vercel.app/)

Adapted and maintained by [Diamond Raj](https://github.com/diamondraj)

Open [DataDash on Vercel](https://datadash-diamondraj.vercel.app/) and choose **Live demo** to explore 180 days of sample sales without an account. Select **Electronics** to narrow the results, then choose **Clear** to restore all categories. Use the status tabs and date filters to compare revenue, customers, sales and profit.

## Framework & code

| Layer | Technology | Source |
| --- | --- | --- |
| Interface | React 19, Vite 7, Tailwind CSS 4 and Recharts | [Dashboard](frontend/src/pages/Dashboard.jsx) · [Charts](frontend/src/components/charts/DashboardCharts.jsx) |
| Forecasting | Ridge regression and median absolute deviation | [Sales outlook](frontend/src/pages/Insights.jsx) |
| Generation | Transformers.js 3.8.1, SmolLM2 360M and optional OpenRouter | [Analyst, worker and output filter](frontend/src/pages/Insights.jsx) |
| Production API | Vercel functions and private Blob storage | [API](api/service.js) · [Vercel routing](vercel.json) |

The `studio()` function assembles the selected task and source preview. On-device generation runs in a Web Worker using the quantized SmolLM2 model. Cloud requests go directly to OpenRouter using `openrouter/free`. Each completed draft identifies its model or provider.

Run `node --test genai.test.mjs` from the repository root to [test both generation paths](genai.test.mjs) with simulated responses. These tests require Node.js 22 or newer and run without a model download or API key.

## Generative AI

Open the dashboard and scroll to **Ask your dashboard** for a business report, follow-up questions or strategic suggestions. It uses filtered totals, category summaries, forecasts and unusual dates. Changing filters resets the conversation.

- **On device** downloads SmolLM2 360M (about 360 MB plus runtime) on first use. Text generation runs locally in a browser worker. Use Wi-Fi and a device with sufficient memory.
- **OpenRouter** is optional. Review the source before submitting. Your instructions, source preview and recent conversation go to OpenRouter and a free model provider. Enter a personal key for each request. The app does not save it. Avoid confidential information.
- Copy or save drafts as text. Check generated claims before sharing.

## AI features

The sales outlook fits ridge regression to up to 84 days of filtered sales, flags unusually large residuals using median absolute deviation, and turns the forecast and category data into business suggestions. It needs at least 14 observed days. Demo data is simulated.

## Screenshots

### Analytics dashboard

[![DataDash overview with filtered metrics, revenue trends and order status](DataDash-dashboard.jpg)](https://datadash-diamondraj.vercel.app/)

### Home page

[![DataDash home page with the Live demo button](DataDash-home.jpg)](https://datadash-diamondraj.vercel.app/)

## Vercel deployment

Import the repository root with the Other preset. The root vercel.json builds the React frontend and routes API requests to api/service.js. The guest view uses synthetic data. Persistent registration and sign-in require a private Vercel Blob store with BLOB_READ_WRITE_TOKEN in Production. Redeploy after connecting storage. Never commit credentials.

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

The React and Tailwind interface uses Recharts. The standalone backend uses Express with bcrypt and JWT. The Vercel deployment uses the serverless handler linked above. The optional persistent mode uses Mongoose. The sidebar's secondary workspace tools, including files, messages and calendar, are visual placeholders from the supplied design. There is no password recovery service. The landing image and texture load from external sites.

See [edition notices](LICENSE.md) before redistributing the source. The unrelated starter app from the input archive is excluded.
