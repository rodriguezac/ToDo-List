import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
//   fullyParallel: true,
//   reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    // trace: 'on-first-retry',
    // screenshot: 'only-on-failure',
    // video: 'retain-on-failure',
  },
  // Arranca Vite antes de correr las pruebas
  webServer: {
    command: 'npm run preview:e2e',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 180_000,  
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Si quieres agregar otros navegadores, descomenta:
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
