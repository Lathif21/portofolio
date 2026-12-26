# Portfolio dashboard

A static site (HTML, CSS, JavaScript). No build step, no dependencies.

## Edit the content
Open `data.js`. Change names, links, numbers and evidence items.
When you add a screenshot or finish a write-up, set that evidence item to `done: true`.
Add your GitHub and LinkedIn URLs in `contact` and each project's `repo` (must start with https://).

## Preview on your PC
Double-click `index.html`, or run `npx serve` in this folder.

## Deploy on Vercel
1. Push the whole portfolio folder to a GitHub repo.
2. In Vercel choose **Add New > Project**, import the repo.
3. Set **Root Directory** to `dashboard`. Framework preset: **Other**. No build command.
4. Deploy. Every push to GitHub updates the site.

Keep the numbers honest: recruiters may open the repos and check them.
