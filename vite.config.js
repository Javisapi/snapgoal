import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { writeFileSync } from 'node:fs'

// Stamp a unique version into dist/version.json on every build so the
// in-app UpdateBanner reliably detects new deploys. Uses the Vercel commit
// SHA when available, otherwise a build timestamp. Runs under `vite build`.
const BUILD_ID = process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())

function versionStamp() {
  return {
    name: 'snapgoal-version-stamp',
    closeBundle() {
      try {
        writeFileSync('dist/version.json', JSON.stringify({ version: BUILD_ID }))
      } catch {
        // non-fatal: never fail the build over the version stamp
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), versionStamp()],
})
