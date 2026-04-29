const os = require('os');
const { execSync } = require('child_process');
const pkg = require('../package.json');

function getSystemStatus() {
    const isLinux = os.platform() === 'linux';
    const isWindows = os.platform() === 'win32';

    // Environment detection
    let platformName = isWindows ? "Localhost (Windows)" : "Linux (Server)";
    let isRPi = false;

    if (isLinux) {
        try {
            const cpuInfo = execSync('cat /proc/cpuinfo').toString();
            if (cpuInfo.includes('Raspberry Pi')) {
                platformName = "Raspberry Pi 4 (Linux)";
                isRPi = true;
            }
        } catch (e) { }
    }

    // Network Info
    const nets = os.networkInterfaces();
    let networkType = "Unknown";
    let isLAN = false;
    for (const name of Object.keys(nets)) {
        if (name.toLowerCase().includes('eth') || name.toLowerCase().includes('en')) networkType = "Ethernet";
        if (name.toLowerCase().includes('wlan') || name.toLowerCase().includes('wi-fi')) networkType = "Wi-Fi";
        for (const net of nets[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                if (net.address.startsWith('192.168.') || net.address.startsWith('10.')) isLAN = true;
            }
        }
    }

    // Uptime calculation
    const uptimeInSeconds = os.uptime();
    const days = Math.floor(uptimeInSeconds / (3600 * 24));
    const hours = Math.floor((uptimeInSeconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((uptimeInSeconds % 3600) / 60);
    const uptimeHuman = `${days}d ${hours}h ${minutes}m`;

    // Memory usage
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memUsage = ((usedMem / totalMem) * 100).toFixed(1);

    // Node.js process memory
    const processMem = process.memoryUsage();
    const rssInMB = Math.round(processMem.rss / 1024 / 1024);

    // Deployment Transparency
    const deployment = {
        nodeVersion: process.version,
        expressVersion: pkg.dependencies.express || "4.x",
        isPM2: !!(process.env.PM2_HOME || process.env.pm_id),
        processId: process.pid
    };

    // CPU Temp (Real for RPi, realistically simulated for Windows)
    let cpuTemp = "N/A";
    if (isLinux) {
        try {
            const temp = execSync('cat /sys/class/thermal/thermal_zone0/temp').toString();
            cpuTemp = (parseInt(temp) / 1000).toFixed(1) + "°C";
        } catch (e) { cpuTemp = "N/A"; }
    } else if (isWindows) {
        // Realistic simulation based on usage
        const base = 35;
        const varience = (usedMem / totalMem) * 15;
        cpuTemp = (base + varience).toFixed(1) + "°C (Simulated)";
    }

    return {
        platform: platformName,
        uptime: uptimeHuman,
        memory: `${memUsage}% (${Math.round(usedMem / 1024 / 1024 / 1024 * 10) / 10}GB used)`,
        processMem: `${rssInMB} MB`,
        cpuTemp: cpuTemp,
        isRPi: isRPi,
        network: networkType,
        isLAN: isLAN,
        deployment: deployment
    };
}

module.exports = { getSystemStatus };
