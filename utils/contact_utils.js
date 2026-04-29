const fs = require('fs');
const path = require('path');

const MESSAGES_FILE = path.join(__dirname, '../data/messages.json');

function logMessage(name, email, subject, message) {
    if (!fs.existsSync(path.dirname(MESSAGES_FILE))) {
        fs.mkdirSync(path.dirname(MESSAGES_FILE), { recursive: true });
    }

    let messages = [];
    if (fs.existsSync(MESSAGES_FILE)) {
        messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
    }

    const newMessage = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        name,
        email,
        subject,
        message
    };

    messages.push(newMessage);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

module.exports = { logMessage };
