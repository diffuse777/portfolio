const fs = require('fs');
const path = require('path');

const ANALYTICS_FILE = path.join(__dirname, '../data/analytics.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, '../data'))) {
    fs.mkdirSync(path.join(__dirname, '../data'));
}

function initAnalytics() {
    if (!fs.existsSync(ANALYTICS_FILE)) {
        const initialData = {
            totalVisitors: 0,
            uniqueIPs: [],
            dailyCounts: {}, // Format: "YYYY-MM-DD": count
            lastVisit: null
        };
        fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(initialData, null, 2));
    }
}

function trackVisit(ip) {
    initAnalytics();
    const data = JSON.parse(fs.readFileSync(ANALYTICS_FILE, 'utf8'));
    const today = new Date().toISOString().split('T')[0];

    data.totalVisitors++;

    if (!data.uniqueIPs.includes(ip)) {
        data.uniqueIPs.push(ip);
    }

    if (!data.dailyCounts[today]) {
        data.dailyCounts[today] = 0;
    }
    data.dailyCounts[today]++;

    data.lastVisit = new Date().toISOString();

    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(data, null, 2));

    return {
        total: data.totalVisitors,
        unique: data.uniqueIPs.length,
        today: data.dailyCounts[today],
        lastContact: data.lastVisit
    };
}

function getAnalytics() {
    initAnalytics();
    const data = JSON.parse(fs.readFileSync(ANALYTICS_FILE, 'utf8'));
    const today = new Date().toISOString().split('T')[0];

    return {
        total: data.totalVisitors,
        unique: data.uniqueIPs.length,
        today: data.dailyCounts[today] || 0
    };
}

module.exports = { trackVisit, getAnalytics };
