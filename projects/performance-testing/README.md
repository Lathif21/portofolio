# Performance Testing: checkout lab

Load and stress testing of the checkout app from `projects/payment-gateway`, using **JMeter** and a small Node load script.

> Local only. The load tests run against `localhost` and use a fake payment gateway, so no traffic goes to Midtrans or any other system.
> The Node script refuses to run against anything except localhost.

## What this project shows

- A written performance test plan with load profiles and pass criteria (`docs/performance-test-plan.md`)
- A JMeter plan with an assertion on every step and a SHA-512 signed webhook (`jmeter/checkout-load.jmx`)
- A dependency-free Node load script with p95/p99 results and a pass or fail exit code (`scripts/load-test.js`)
- [Results and findings](docs/results-2026-12-28.md) from smoke, load and stress runs

## Results (2026-12-28)

| Run | Users | Requests per second | Slowest p95 | Errors |
|---|---|---|---|---|
| Load (JMeter, 300 ms think time) | 50 | 445 | 2 ms | 0 |
| Stress (Node script, no think time) | 800 | 6,618 | 161 ms | 0 |

The first load run showed 34% errors. The cause was the JMeter plan, which used up the computer's network ports, not the app.

## 1. Start the app in fake-gateway mode

```
cd ../payment-gateway
npm install
npm run start:fake
```

## 2. Quick run with the Node script

```
cd ../performance-testing
node scripts/load-test.js --users 20 --duration 20
```

Options: `--users`, `--duration` (seconds), `--url`, `--p95` (limit in ms), `--maxerr` (percent).
The exit code is 0 when the thresholds pass and 1 when they fail, so it can run in CI.

## 3. Run the JMeter plan

Install Apache JMeter 5.6 or newer, then run without the GUI:

```
jmeter -n -t jmeter/checkout-load.jmx -Jusers=50 -Jrampup=30 -Jduration=300 -l results.jtl -e -o report
```

Open `report/index.html` for the HTML report. You can also open the `.jmx` file in the JMeter GUI to read or change it.
Properties: `users`, `rampup`, `duration`, `host`, `port`, `serverKey`.

Tested with JMeter 5.6.3 and Java 17.

## 4. Write the report

Run each profile in `docs/performance-test-plan.md` and copy `docs/results-template.md` for the results.
A good report names the bottleneck you found, or says clearly that you did not reach one and why.

## Layout

```
jmeter/     JMeter test plan
scripts/    Node load script
docs/       test plan, results and results template
```
