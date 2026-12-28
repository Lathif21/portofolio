# Performance test plan: checkout lab

**Target:** the checkout app in `projects/payment-gateway`, running on **my own computer** in fake-gateway mode.
**Why fake mode:** a load test must never send traffic to the Midtrans sandbox or any system I do not own.

## 1. Goals
- Find how many concurrent shoppers the app handles before response times degrade.
- Check that the payment webhook stays correct under concurrent load (no wrong statuses, no errors).

## 2. Scenario (one virtual shopper)
1. `POST /api/orders` to create an order
2. `POST /api/notifications` with a correctly signed settlement webhook
3. `GET /api/orders/:id` and confirm the status is `paid`

A 300 ms think time sits between iterations in JMeter. The Node script has no think time, so it is used for stress runs.

## 3. Load profiles
| Profile | Users | Ramp-up | Duration | Purpose |
|---------|-------|---------|----------|---------|
| Smoke | 5 | 5 s | 30 s | Check the script and the app work |
| Load | 50 | 30 s | 5 min | Expected busy period |
| Stress | 200, then raise step by step | 60 s | 10 min | Find the breaking point |
| Soak | 30 | 30 s | 30 min | Look for memory growth and slowdowns |

## 4. Pass criteria
| Metric | Target |
|--------|--------|
| p95 response time, every step | 500 ms or less |
| Error rate | 1% or less |
| Orders ending in a wrong status | 0 |

## 5. Environment (fill in before each run)
Computer, CPU and RAM, Node version, JMeter version, other programs running.
A laptop that is also running a browser will give worse numbers than a quiet machine. Say so in the report.

## 6. Known limits of this lab
- Orders are stored in memory, so memory grows during a soak run. That is expected, and a good point to discuss in the report.
- The app and the load generator run on the same machine, so they compete for CPU.
- Fake mode has no network latency to a payment provider, so real-world numbers would be slower.

## 7. Deliverables
Filled `docs/results-template.md`, JMeter HTML report screenshot, and a short list of findings and recommendations.
