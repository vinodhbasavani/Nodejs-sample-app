require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;
const INDEX_HTML = path.join(__dirname, 'views', 'index.html');

function getCpuUsage() {
  return new Promise((resolve) => {
    const cpus1 = os.cpus();

    setTimeout(() => {
      const cpus2 = os.cpus();
      let totalIdle = 0;
      let totalTick = 0;

      cpus1.forEach((cpu, i) => {
        const cpu1 = cpu.times;
        const cpu2 = cpus2[i].times;

        const idle = cpu2.idle - cpu1.idle;
        const total =
          Object.values(cpu2).reduce((a, b) => a + b, 0) -
          Object.values(cpu1).reduce((a, b) => a + b, 0);

        totalIdle += idle;
        totalTick += total;
      });

      const usage = ((1 - totalIdle / totalTick) * 100).toFixed(2);
      resolve(parseFloat(usage));
    }, 200);
  });
}

function getMemoryUsage() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  return {
    total: `${(totalMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
    used: `${(usedMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
    free: `${(freeMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
    usagePercent: `${((usedMem / totalMem) * 100).toFixed(2)}%`,
  };
}

function renderTemplate(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(data, key) ? data[key] : ''
  );
}

const server = http.createServer(async (req, res) => {
  const url = req.url;

  if (url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'ok',
        message: 'service is healthy',
        uptime: `${process.uptime().toFixed(2)}s`,
        timestamp: new Date().toISOString(),
      })
    );
    return;
  }

  if (url === '/') {
    const cpuUsage = await getCpuUsage();
    const memory = getMemoryUsage();

    const cpuBadgeClass = cpuUsage > 80 ? 'danger' : cpuUsage > 50 ? 'warn' : '';
    const memBadgeClass =
      parseFloat(memory.usagePercent) > 80
        ? 'danger'
        : parseFloat(memory.usagePercent) > 60
        ? 'warn'
        : '';

    const template = fs.readFileSync(INDEX_HTML, 'utf8');
    const html = renderTemplate(template, {
      hostname: os.hostname(),
      platform: `${os.platform()} (${os.arch()})`,
      cpuCores: os.cpus().length,
      cpuUsage,
      cpuBadgeClass,
      memTotal: memory.total,
      memUsed: memory.used,
      memFree: memory.free,
      memUsagePercent: memory.usagePercent,
      memBadgeClass,
      nodeVersion: process.version,
      uptime: process.uptime().toFixed(2),
    });

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
  console.log(`  GET /        -> System info (hostname, CPU, memory)`);
  console.log(`  GET /health  -> Health check (JSON)`);
});
