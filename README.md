# Bison Ball 2026 — Render setup

This package contains the Bison Ball app, including both divisions, the girls' round robin, brackets, team following and protected score entry. Spectators can open the app without signing in. Scores and girls' round-robin places are stored in a shared PostgreSQL database.

## Publish using Render and GitHub

1. Extract this ZIP on your computer. The files include `render.yaml`, `server.js`, `app.js` and `package.json`.
2. Create a new GitHub repository. Upload the *contents* of the extracted folder to the top level of the repository, so `render.yaml` is visible when you open the repository. Do not upload the ZIP itself. You can make the repository private.
3. Sign in at https://dashboard.render.com. Choose **New > Blueprint** and connect the GitHub repository. Review the services Render proposes: a free Node web service and a free PostgreSQL database. If prompted to select a region, keep the database and web service in the same region.
4. When Render asks for `ADMIN_PASSWORD`, enter a new password of at least 12 characters. Share it only with scorekeepers. This is separate from your Render and GitHub passwords. Render automatically supplies `DATABASE_URL`; you do not need to type one. Review plans and any charges before confirming.
5. Create the Blueprint and wait for the database and web service to finish deploying. Open the web service's `onrender.com` URL. That is your public spectator link. No sign-in is needed to view it.
6. Click **Scorekeeper**, enter your chosen password, and test a game. Open the public URL in a different browser/device to check the score appears. Use a test database/deployment and recreate it before the tournament: the Scheduled state still stores any score entered.

## Important details

- This is a separate installation: existing scores in the ChatGPT preview do not transfer automatically. The Render database starts empty. Team-follow selections are saved on each visitor's device.
- After a game is final, the bracket determines winners and losers automatically. Girls' round-robin places are confirmed manually by the scorekeeper after any ties have been resolved.
- Render free services sleep after inactivity and may take around a minute to wake up. Render free PostgreSQL databases expire after 30 days; verify the current limits and keep a backup if needed. See https://render.com/docs/free.
- To change the scorekeeper password, update `ADMIN_PASSWORD` in the Render web service's Environment settings and deploy/restart when prompted. Keep it out of GitHub and do not post it publicly.
- Deleting the Render database permanently deletes its scores. For a longer-running deployment, use a suitable paid database and backup plan.

## Manual setup alternative

Create a Render PostgreSQL database and Node Web Service in the same region. Set build command `npm install`, start command `npm start`, and environment variables `DATABASE_URL` (the database's internal connection string) and `ADMIN_PASSWORD` (at least 12 characters). Use a private repository for the source.
