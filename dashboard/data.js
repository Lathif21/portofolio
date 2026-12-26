// EDIT THIS FILE to update the dashboard. Nothing else needs to change.
// status: "done" | "progress" | "planned"   ·   For evidence items set done:true once you add the proof.
window.PORTFOLIO = {
  name: "Lathif Sihab Dewantoro",
  role: "QA Engineer · Security Enthusiast",
  location: "Surabaya, Indonesia",
  summary:
    "QA engineer with 4+ years in software. I test web apps and APIs, write automated checks, and am building hands-on experience in security testing. The three projects here are practice labs I built and test myself.",
  contact: { email: "lathif.sihab95@gmail.com", github: "https://github.com/Lathif21", linkedin: "https://www.linkedin.com/in/lathifsihabd/" },
  headline: "I break software on purpose, so your users never find the bug first.",
  openTo: "Open to QA engineer and security roles",
  years: "4+",
  
  skills: [
    { group: "Testing", items: ["Test planning and design", "Manual and exploratory testing", "Bug reporting", "API testing (Postman)", "BDD with Cucumber"] },
    { group: "Automation", items: ["Playwright", "TypeScript", "Page Object Model", "GitLab CI", "GitHub Actions"] },
    { group: "Security", items: ["OWASP Top 10", "SQL injection and XSS", "Webhook and payment security", "OWASP ZAP", "Docker lab setup"] },
    { group: "Build", items: ["Node.js and Express", "Python and pytest", "SvelteKit", "Supabase", "Git"] },
  ],
  background: [
    { role: "Head of Software Development Engineering", org: "DRP BuildLab", note: "Team of 2, 10+ projects: task assignment, delivery deadlines, end-to-end review" },
    { role: "Software QA Engineer", org: "CAD-IT", note: "" },
    { role: "Full Stack Developer (intern)", org: "Telkom Indonesia", note: "Aug 2022 to Jan 2023 · Jakarta" },
    { role: "Software Engineer, Full Stack", org: "INKA", note: "Sep 2021 to Mar 2022" },
    { role: "Bachelor degree", org: "BINUS University", note: "Graduated April 2025 · Jakarta" },
  ],
  terminal: [
    "$ npm test   (projects/payment-gateway)",
    "✔ TC-05 settlement notification marks the order paid",
    "✔ TC-10 wrong signature is rejected, order unchanged",
    "✔ TC-12 amount in the notification must match the order",
    "✔ TC-13 duplicate notification is applied once",
    "✔ TC-14 a late settlement cannot revive an expired order",
    "# tests 20   pass 20   fail 0",
  ],
  projects: [
    {
      id: "qa",
      title: "QA Automation",
      subtitle: "SauceDemo web shop",
      status: "progress",
      stack: ["Playwright", "TypeScript", "Page Object Model", "GitHub Actions / GitLab CI"],
      repo: "https://github.com/Lathif21/portofolio/tree/main/projects/qa-automation",
      summary:
        "A test plan, manual test cases and an automated UI suite for the main shopping flow: login, cart and checkout.",
      metrics: [
        { label: "Automated tests", value: "13" },
        { label: "Manual cases", value: "18" },
        { label: "Bug reports", value: "0" },
      ],
      highlights: [
        "Locators live only in page objects, so a UI change is fixed in one place",
        "Negative cases covered: locked user, wrong password, empty required fields",
        "CI runs the suite on every push and keeps the HTML report",
      ],
      proof: [], // add screenshots: { src: "img/qa-report.png", caption: "Playwright HTML report" }
      evidence: [
        { text: "Test plan and test cases written", done: true },
        { text: "Automated suite written (type-checked)", done: true },
        { text: "Suite run against the live site, report screenshot added", done: false },
        { text: "Green CI badge", done: false },
        { text: "Two or more real bug reports", done: false },
      ],
      cases: [
        ["TC-L01", "Valid login", "Automated"],
        ["TC-L02", "Locked out user sees error", "Automated"],
        ["TC-L03", "Wrong password rejected", "Automated"],
        ["TC-C01", "Add to cart updates badge", "Automated"],
        ["TC-C03", "Sort by price low to high", "Automated"],
        ["TC-K01", "Complete purchase", "Automated"],
        ["TC-K02", "Checkout requires first name", "Automated"],
        ["TC-X04", "Totals on overview page add up", "Manual"],
      ],
    },
    {
      id: "security",
      title: "Security Lab",
      subtitle: "DVWA, local Docker only",
      status: "progress",
      stack: ["DVWA", "Docker", "pytest", "OWASP ZAP"],
      repo: "https://github.com/Lathif21/portofolio/tree/main/projects/security-lab",
      summary:
        "Find, explain, fix and retest common web vulnerabilities in a deliberately vulnerable app that runs only on my own computer.",
      metrics: [
        { label: "Evidence checks", value: "5" },
        { label: "Write-ups", value: "4 starters" },
        { label: "Findings reported", value: "0" },
      ],
      highlights: [
        "Each weakness is shown at Low level and shown blocked at Impossible level",
        "Checks refuse to run against anything except localhost",
        "Write-up format: reproduce, root cause, impact, fix, retest",
      ],
      proof: [],
      evidence: [
        { text: "Lab setup and checks written", done: true },
        { text: "SQL injection write-up finished with screenshots", done: false },
        { text: "XSS write-up finished", done: false },
        { text: "Command injection write-up finished", done: false },
        { text: "One assembled assessment report", done: false },
      ],
      cases: [
        ["SQLi", "Injected ID returns every user", "A03 Injection"],
        ["XSS (reflected)", "Script tag reflected unescaped", "A03 Injection"],
        ["Command injection", "Second command runs on the server", "A03 Injection"],
        ["CSRF", "State change without a token", "A01 Access Control"],
      ],
    },
    {
      id: "payment",
      title: "Payment Gateway Lab",
      subtitle: "Midtrans sandbox checkout",
      status: "progress",
      stack: ["Node.js", "Express", "Midtrans sandbox", "Postman", "node:test"],
      repo: "https://github.com/Lathif21/portofolio/tree/main/projects/payment-gateway",
      summary:
        "A small checkout tested for function (payment methods, statuses) and for security (forged webhook, price tampering, replayed notifications).",
      metrics: [
        { label: "Automated tests", value: "20 passing" },
        { label: "Security checks", value: "7" },
        { label: "Methods in matrix", value: "8" },
      ],
      highlights: [
        "Webhook signature verified (SHA-512) with a timing-safe comparison",
        "Price comes from the server, never from the browser",
        "Duplicate and out-of-order notifications are handled safely",
      ],
      proof: [],
      evidence: [
        { text: "API and webhook tests passing (npm test)", done: true },
        { text: "Postman collection written", done: true },
        { text: "Sandbox payment methods tested, screenshots added", done: false },
        { text: "One real bug report", done: false },
        { text: "Write-up: what I learned about webhooks", done: false },
      ],
      cases: [
        ["S-01", "Forged webhook rejected (403)", "Automated"],
        ["S-02", "Price tampering ignored", "Automated"],
        ["S-03", "Amount mismatch rejected (409)", "Automated"],
        ["S-04", "Duplicate webhook applied once", "Automated"],
        ["S-05", "Late settlement cannot revive expired order", "Automated"],
        ["TC-15", "Partial then full refund", "Automated"],
        ["M-01…08", "Card, virtual account, e-wallet in sandbox", "Manual"],
      ],
    },
  ],
};
