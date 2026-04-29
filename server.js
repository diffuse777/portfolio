require('dotenv').config();
const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

// Utilities
const { getSystemStatus } = require('./utils/system_utils');
const { trackVisit, getAnalytics } = require('./utils/analytics_utils');
const { logMessage } = require('./utils/contact_utils');
const { initLogger, getLogs } = require('./utils/log_utils');
const { getConfig, updateConfig } = require('./utils/config_utils');

const PORT = 3000;

// Initialize Logger
initLogger();

// Middleware
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set('view engine', 'ejs');
app.set('trust proxy', true); // For correct IP detection behind proxies

// Routes
app.get('/', (req, res) => {
    // Detect visitor IP
    const visitorIP = req.ip || req.connection.remoteAddress;
    const analytics = trackVisit(visitorIP);
    const config = getConfig();

    res.render('index', {
        title: 'Karthikeyen | Portfolio',
        analytics: analytics,
        visitorIP: visitorIP,
        systemStatus: getSystemStatus(),
        config: config
    });
});

// Advanced API Endpoints
app.get('/health', (req, res) => {
    const start = Date.now();
    const status = getSystemStatus();
    res.json({
        status: 'UP',
        responseTime: `${Date.now() - start}ms`,
        timestamp: new Date().toISOString(),
        node: status.deployment.nodeVersion,
        memory: status.processMem
    });
});

app.get('/api/system-status', (req, res) => {
    res.json(getSystemStatus());
});

app.get('/api/logs', (req, res) => {
    res.json({ logs: getLogs() });
});

app.get('/api/config', (req, res) => {
    res.json(getConfig());
});

app.post('/api/config', (req, res) => {
    res.json(updateConfig(req.body));
});

// Contact form submission
app.post('/contact', async (req, res) => {
    const { name, email, subject, message } = req.body;

    // Log message locally first for reliability
    logMessage(name, email, subject, message);

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'iamkarthikeyen@gmail.com',
                pass: process.env.EMAIL_PASSWORD
            }
        });

        const mailOptions = {
            from: 'iamkarthikeyen@gmail.com', // Gmail requires this to be the authenticated user
            to: 'iamkarthikeyen@gmail.com',
            subject: `Portfolio Contact: ${subject || 'New Message'}`,
            html: `
                <h2>New Contact Form Submission</h2>
                <p><strong>From:</strong> ${name} (${email})</p>
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Message:</strong></p>
                <p>${message}</p>
            `,
            replyTo: email // This allows you to reply directly to the sender
        };

        console.log(`[EMAIL] Attempting to send message from ${email}...`);
        const info = await transporter.sendMail(mailOptions);
        console.log('[EMAIL] Message sent successfully:', info.messageId);

        const isRPi = getSystemStatus().isRPi;
        const confirmationMsg = isRPi
            ? 'Message successfully delivered to the Raspberry Pi server.'
            : 'Message successfully delivered to the server.';

        res.json({ success: true, message: confirmationMsg });
    } catch (error) {
        console.error('[EMAIL ERROR] Failed to send email:', error);
        res.status(500).json({ success: false, message: 'Message logged locally, but email delivery failed. Check server logs.' });
    }
});

// Graceful Error Handling
process.on('uncaughtException', (err) => {
    console.error('[CRITICAL] Uncaught Exception:', err);
    // Log locally and continue if possible, or exit gracefully
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('[CRITICAL] Unhandled Rejection at:', promise, 'reason:', reason);
});

const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} already in use. Try a different port.`);
    } else {
        console.error('Server error:', err);
    }
});
