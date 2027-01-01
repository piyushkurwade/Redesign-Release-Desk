# Release Desk

Release Desk is a starter app for the Neander design engineering assignment. It lets a fictional product team review proposed releases. It uses React, TypeScript, Vite, and local demo data.

## Run locally

Use Node.js 22.12 or newer with npm.

```sh
git clone https://github.com/neanderhq/neander-design-engineering-assignment.git
cd neander-design-engineering-assignment
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production build, run `npm run build` and then `npm run preview`. Deploy the generated `dist/` directory to a static host. The app uses hash URLs so release details can be opened directly on a static host.

## What should work

- Browse nine releases across Pending review, Approved, Draft, and Changes requested. Each entry shows its owner, area, description, priority, and review date.
- Search by title, owner, area, description, or release ID. Combine search with a status filter.
- Open any release to see its context, proposed change preview, and seeded review comments. The proposed change preview is a static mockup.
- Approve with or without a comment, or request changes with a comment. The decision appears in the review history and updates the release status, overview counts, and filter results.
- Open the app on desktop or mobile. Decisions and added comments are stored in the current browser. **Reset demo data** restores the seeded state.

## Work in your own repository

Use the `starter-v1` commit as your starting point and preserve its history. After creating your own empty repository, rename the current remote to `starter`, add your repository as `origin`, and push your branch there.

```sh
git remote rename origin starter
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
```

The app and its fictional data are provided for candidates to modify and deploy for the assignment.
