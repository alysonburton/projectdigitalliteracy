# Explainer: CI (the automatic checks)

**What it is:** every time I open a pull request into `develop` or `main`, GitHub runs two jobs on a fresh machine and shows a green check or a red X on the pull request. The setup is one file, `.github/workflows/ci.yml`.

**The two jobs:**
1. **Backend tests.** Installs the exact Python packages from `src/backend/requirements.txt` and runs `python -m pytest tests/backend`. That covers the lesson API, the health check, bad input, the seed, and every check on the trivia board and scam texts.
2. **Frontend build.** Installs the exact Node packages from `package-lock.json` with `npm ci` and runs `npm run build`. If any React file has a mistake that stops the app from building, this catches it.

**Why it matters:** it proves the code works on a clean machine, not just on mine. If a change breaks something, I find out on the pull request, before it ever reaches `develop`.

**What it doesn't need:** no secrets. The tests build their own throwaway SQLite database, and nothing calls OpenAI. The workflow is also read-only (`permissions: contents: read`), so it can check the code but never change the repo.

**If the instructor asks** "how do you know a merge didn't break anything?": every pull request has to pass both jobs first, and the same jobs run again on `develop` right after the merge.
