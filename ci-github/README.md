# GitHub Actions workflows

Create the folder `.github/workflows/` in the root of your GitHub repo and copy both `.yml` files into it.
GitHub only runs workflows from that exact location.

- `qa-playwright.yml` runs the Playwright suite on every push.
- `security-zap-baseline.yml` is manual. Use it only on an app you own.
