const fs = require('fs');
const path = require('path');

const CONFIG_FILE = path.join(__dirname, '../data/config.json');

const defaultConfig = {
    features: {
        liveStatus: true,
        analytics: true,
        logViewer: true,
        engineerMode: true,
        debugMode: false
    },
    env: {
        debug: process.env.NODE_ENV === 'development'
    }
};

function getConfig() {
    if (!fs.existsSync(CONFIG_FILE)) {
        if (!fs.existsSync(path.dirname(CONFIG_FILE))) {
            fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true });
        }
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaultConfig, null, 2));
        return defaultConfig;
    }
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
}

function updateConfig(newConfig) {
    const current = getConfig();
    const updated = { ...current, ...newConfig };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2));
    return updated;
}

module.exports = { getConfig, updateConfig };
