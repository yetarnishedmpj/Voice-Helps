require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const CryptoJS = require("crypto-js");
const apiRoutes = require('./src/routes/apiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Security Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API Key Validation Middleware
const API_KEY = process.env.MOBILE_API_KEY || 'default-dev-key-123';
const apiKeyAuth = (req, res, next) => {
    const key = req.headers['x-api-key'];
    if (!key || key !== API_KEY) {
        return res.status(401).json({ error: 'Unauthorized: Invalid API Key' });
    }
    next();
};

// E2E Encryption Middleware
const ENCRYPTION_KEY = process.env.PAYLOAD_ENCRYPTION_KEY || 'super-secret-aes-key-for-payloads';

const decryptPayload = (req, res, next) => {
    if (req.body && req.body.payload) {
        try {
            const bytes = CryptoJS.AES.decrypt(req.body.payload, ENCRYPTION_KEY);
            req.body = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
        } catch (err) {
            return res.status(400).json({ error: 'Failed to decrypt payload' });
        }
    }
    next();
};

const encryptResponse = (req, res, next) => {
    const originalJson = res.json;
    res.json = function (data) {
        if (data && !data.error && !data.payload) {
            const cipherText = CryptoJS.AES.encrypt(JSON.stringify(data), ENCRYPTION_KEY).toString();
            originalJson.call(this, { payload: cipherText });
        } else {
            originalJson.call(this, data);
        }
    };
    next();
};

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 150, // limit each IP to 150 requests per windowMs
    message: { error: 'Too many requests from this IP, please try again later.' }
});

// API Routes (Secured)
app.use('/api', limiter, apiKeyAuth, decryptPayload, encryptResponse, apiRoutes);

// Fallback for SPA-like behavior or specific pages
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Database and AI layers initialized.`);
});
