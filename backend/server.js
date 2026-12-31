const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET before starting');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/data', require('./routes/dataRoutes'));

app.get('/api/health', (req, res) => {
    res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.use(express.static(require('path').resolve(__dirname,'../frontend/dist')));
app.get(['/login','/register','/dashboard'], (_,res)=>res.sendFile(require('path').resolve(__dirname,'../frontend/dist/index.html')));
const ready = globalThis.dataDashDemo === true ? Promise.resolve() : connectDB();
ready.then(()=>app.listen(PORT, globalThis.dataDashDemo === true ? '127.0.0.1' : '0.0.0.0', () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
}));
