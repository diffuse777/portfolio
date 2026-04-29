const fs = require('fs');
const path = require('path');

const logs = [];
const MAX_LOGS = 50;

function initLogger() {
    const originalLog = console.log;
    const originalError = console.error;

    console.log = function (...args) {
        addLog('INFO', args.join(' '));
        originalLog.apply(console, args);
    };

    console.error = function (...args) {
        addLog('ERROR', args.join(' '));
        originalError.apply(console, args);
    };
}

function addLog(level, message) {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    const logEntry = `[${timestamp}] [${level}] ${message}`;
    logs.push(logEntry);
    if (logs.length > MAX_LOGS) {
        logs.shift();
    }
}

function getLogs() {
    // Mask sensitive info (e.g., email or IPs loosely)
    return logs.map(msg => msg.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[MASKED_EMAIL]'));
}

module.exports = { initLogger, getLogs };
