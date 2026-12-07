const { defineConfig } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = __dirname; // config à la racine du dépôt
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
if (!appFile) throw new Error('Fichier app (LH82SdlM-*, AssistRH-* ou AssitRH-*).html introuvable à la racine');

module.exports = defineConfig({
  testDir: path.join(__dirname, 'tests'),
  timeout: 90000,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:8123' },
  webServer: {
    command: 'python3 -m http.server 8123 --bind 127.0.0.1',
    cwd: root,
    url: 'http://127.0.0.1:8123/' + appFile,
    timeout: 30000,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
