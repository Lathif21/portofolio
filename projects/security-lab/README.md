# Security Lab: DVWA

Practice web security testing on a deliberately vulnerable app that runs **only on your own computer**.

> Legal and safety rules
> - Run DVWA only in Docker on your own machine. `docker-compose.yml` binds it to `127.0.0.1`.
> - Never put DVWA on a public server or a shared network.
> - Never test systems you do not own or have written permission for.
> - Do not publish employer or client material in your write-ups.

## What this project shows

- Finding and explaining common web vulnerabilities (SQL injection, XSS, command injection, CSRF)
- Writing **clear write-ups**: reproduce, root cause, impact, fix, retest
- **Automated checks** (pytest) that prove each weakness and its fix
- A **report template** in a professional format
- A **ZAP baseline scan** workflow for your own apps (`.github/workflows/security-zap-baseline.yml`, manual run only). This is the bridge to the QA portfolio

## Results (2026-12-28)

- [Assessment report](docs/report-dvwa.md): 4 findings, all confirmed at Low and blocked at Impossible
- [ZAP baseline scan](docs/zap-baseline-result.md) of my own checkout app: 9 warnings, 0 failures
- 8 of 8 pytest checks pass
- Still to do: the Burp Suite part of write-up 05

**A bug in my own tests:** the Low checks failed at first because the session sent two `security` cookies, so DVWA stayed at Impossible. The fix is in `tests/conftest.py`.

## Start the lab

```
docker compose up -d
```

1. Open http://127.0.0.1:4280/setup.php and click **Create / Reset Database**.
2. Log in with the DVWA default login (`admin` and `password`, published in the DVWA docs).
3. Open **DVWA Security** and set the level to **Low**.

## Run the checks

```
python -m venv .venv
.venv\Scripts\activate        # Windows (use: source .venv/bin/activate on Linux or Mac)
pip install -r requirements.txt
pytest
```

The checks skip themselves if DVWA is not running and refuse to run against anything except localhost.
If DVWA changes its page text in a new version, adjust the assertions in `tests/test_dvwa_vulnerabilities.py`.

## Suggested order of work

1. Do each challenge by hand first, then read the "View Source" button.
2. Compare your results with the write-ups in `docs/writeups/`.
3. Repeat at the Impossible level and read how the fix works.
4. Read the [assessment report](docs/report-dvwa.md).
5. Next step: an OWASP Juice Shop assessment, using the same report template.

## Layout

```
docker-compose.yml   local DVWA + database
tests/               pytest evidence checks
docs/writeups/       template and starter write-ups
docs/evidence/       screenshots
docs/                assessment report, ZAP result, report template
```
