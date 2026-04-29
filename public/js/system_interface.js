// System Status Polling
async function updateSystemStatus() {
    try {
        const response = await fetch('/api/system-status');
        const data = await response.json();

        if (data) {
            document.getElementById('sys_platform').textContent = data.platform;
            document.getElementById('sys_uptime').textContent = data.uptime;
            document.getElementById('sys_memory').textContent = data.memory;
            document.getElementById('sys_temp').textContent = data.cpuTemp;

            // New network field if it exists
            const netEl = document.getElementById('sys_net');
            if (netEl) netEl.textContent = `${data.network} ${data.isLAN ? '(LAN)' : ''}`;
        }
    } catch (err) {
        console.error('Failed to update system status:', err);
    }
}

// Status Panel Toggle
function toggleStatusPanel() {
    const panel = document.getElementById('statusPanel');
    const body = panel.querySelector('.panel-body');
    const toggleBtn = panel.querySelector('.panel-toggle i');

    if (body.style.display === 'none') {
        body.style.display = 'block';
        toggleBtn.className = 'ri-terminal-box-line';
    } else {
        body.style.display = 'none';
        toggleBtn.className = 'ri-add-line'; // Plus icon when closed
    }
}

// Log Viewer Logic
let logPollingInterval = null;

function toggleLogViewer() {
    const logPanel = document.getElementById('logViewer');
    if (logPanel.style.display === 'none') {
        logPanel.style.display = 'flex';
        startLogPolling();
    } else {
        logPanel.style.display = 'none';
        stopLogPolling();
    }
}

async function fetchLogs() {
    try {
        const response = await fetch('/api/logs');
        const data = await response.json();
        const logContent = document.getElementById('logContent');

        if (data.logs && data.logs.length > 0) {
            logContent.innerHTML = data.logs.map(log => {
                let colorClass = 'log-muted';
                if (log.includes('[INFO]')) colorClass = 'log-info';
                if (log.includes('[ERROR]')) colorClass = 'log-error';
                return `<span class="${colorClass}">${log}</span>`;
            }).join('');
            logContent.scrollTop = logContent.scrollHeight;
        }
    } catch (err) {
        console.error('Failed to fetch logs:', err);
    }
}

function startLogPolling() {
    fetchLogs();
    logPollingInterval = setInterval(fetchLogs, 3000);
}

function stopLogPolling() {
    if (logPollingInterval) clearInterval(logPollingInterval);
}

// Engineer Mode Toggle
function toggleEngineerMode(btn) {
    const card = btn.closest('.card');
    const details = card.querySelector('.technical-details');

    if (details.style.display === 'block') {
        details.style.display = 'none';
        btn.innerHTML = '<i class="ri-settings-4-line"></i> Engineer Mode';
    } else {
        details.style.display = 'block';
        btn.innerHTML = '<i class="ri-close-line"></i> Close Details';
    }
}

// ----------------------------------------------------
// Admin Panel & Feature Toggles
// ----------------------------------------------------

function toggleAdminPanel() {
    const adminPanel = document.getElementById('adminPanel');
    if (adminPanel) {
        adminPanel.style.display = adminPanel.style.display === 'none' ? 'block' : 'none';

        // Sync toggles with current config on open
        if (adminPanel.style.display === 'block') {
            refreshConfig();
        }
    }
}

async function refreshConfig() {
    try {
        const response = await fetch('/api/config');
        const config = await response.json();

        document.getElementById('toggle_status').checked = config.showStatus;
        document.getElementById('toggle_logs').checked = config.showLogs;
        document.getElementById('toggle_shroud').checked = config.simulateLoad;
    } catch (err) {
        console.error('Failed to sync config:', err);
    }
}

async function updateFeature(key, value) {
    try {
        await fetch('/api/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ [key]: value })
        });

        // Apply changes immediately where possible
        if (key === 'showStatus') {
            document.getElementById('statusPanel').style.display = value ? 'block' : 'none';
        }
        if (key === 'showLogs') {
            document.querySelector('.panel-toggle').parentElement.style.display = value ? 'flex' : 'none';
        }
    } catch (err) {
        console.error('Update failed:', err);
    }
}

// Secret Shortcut: Ctrl + Shift + D
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        toggleAdminPanel();
    }
});

// ----------------------------------------------------
// UI Security: Disable DevTools & Right-Click
// ----------------------------------------------------
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.onkeydown = function (e) {
    if (
        e.keyCode == 123 || // F12
        (e.ctrlKey && e.shiftKey && (e.keyCode == 'I'.charCodeAt(0) || e.keyCode == 'J'.charCodeAt(0) || e.keyCode == 'C'.charCodeAt(0))) ||
        (e.ctrlKey && e.keyCode == 'U'.charCodeAt(0))
    ) {
        return false;
    }
};

// ----------------------------------------------------
// Resume Intelligence: Dynamic Skill Linking
// ----------------------------------------------------

document.querySelectorAll('.tag').forEach(tag => {
    tag.style.cursor = 'pointer';
    tag.addEventListener('mouseenter', () => {
        const skillText = tag.textContent.trim().toLowerCase();
        document.querySelectorAll('.skill-card').forEach(card => {
            const cardText = card.textContent.trim().toLowerCase();
            if (cardText.includes(skillText) || skillText.includes(cardText)) {
                card.style.transform = 'scale(1.1) translateY(-5px)';
                card.style.border = '1px solid var(--accent-color)';
                card.style.boxShadow = '0 0 15px var(--accent-glow)';
            }
        });
    });

    tag.addEventListener('mouseleave', () => {
        document.querySelectorAll('.skill-card').forEach(card => {
            card.style.transform = '';
            card.style.border = '';
            card.style.boxShadow = '';
        });
    });

    tag.addEventListener('click', () => {
        const skillsSection = document.getElementById('skills');
        if (skillsSection) {
            skillsSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Initial update and periodic refresh
updateSystemStatus();
setInterval(updateSystemStatus, 5000);

// Accessibility: Keyboard Support for Card Toggles
document.querySelectorAll('.engineer-mode-toggle').forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', !expanded);
    });
});
