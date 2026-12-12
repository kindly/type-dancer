import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
export default defineConfig({
  timeout: 60000,
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  webServer: {
    command:
      'npm run build -- --outDir dist-test && npm run preview -- --outDir dist-test --host 127.0.0.1 --port 5175 --strictPort',
    url: 'http://127.0.0.1:5175',
  },
  use: {
    baseURL: 'http://127.0.0.1:5175',
    launchOptions: {
      executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
      args: ['--enable-unsafe-swiftshader'],
    },
  },
})
