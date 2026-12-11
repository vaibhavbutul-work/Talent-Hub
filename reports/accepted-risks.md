# Accepted Risks (`npm audit`)

The following two moderate-severity advisories are reported by `npm audit` (`reports/npm-audit-after-full.txt`) in `minimatch` (`7.0.0 - 11.0.7`), pulled in exclusively by the `devDependency` `nodemon` (`>=3.1.12`):

1. **`GHSA-g3hv-75wg-m249`** — `minimatch` potential denial of service via globparts amplification (Severity: Moderate).
2. **`GHSA-c859-jr93-m5j4`** — `minimatch.escape()` output matches more or less than the literal input (Severity: Moderate).

## Reason Not in Production
- `nodemon` is listed under `devDependencies` in `package.json` and is only used locally during development (`npm run dev`).
- Production deployments use `npm start` (`node src/app.js`) and `npm ci --omit=dev` (or `npm install --omit=dev`).
- Running `npm audit --omit=dev` (`reports/npm-audit-prod-after.txt`) reports **`found 0 vulnerabilities`**.
- Running `npm audit fix --force` would downgrade `nodemon` to `3.1.11` (a breaking change) with no security benefit to the production runtime.
