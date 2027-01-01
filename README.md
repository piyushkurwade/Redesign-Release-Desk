# Release Desk: redesign
 
Release Desk lets a fictional product team review proposed releases. This is my redesign of the [Neander design engineering starter](https://github.com/neanderhq/neander-design-engineering-assignment), built with React, TypeScript, Vite and local demo data.
 
**Live app:** https://release-desk-jet.vercel.app
 
## Problems I found
 
1. **The overview informed but did not guide.** It showed status counts, but did not say what needed attention or what to do next.
2. **Navigation was weak.** The sidebar had a single link, so moving between groups of releases relied on a dropdown.
3. **The visual hierarchy was flat.** Many similar boxes and purple accents made it hard to see what mattered most.
4. **The review flow was risky.** One click saved a decision, and both decision buttons stayed visible after a release was decided.
 
## What I changed and why
 
| Change | Why |
| --- | --- |
| Added a "Needs your review" queue, ordered by priority and review date | Shows the reviewer where to start |
| Made the status counts clickable | Turns information into an action |
| Added status navigation with live counts, breadcrumbs and a mobile menu | Makes it clear where you are and how to move around |
| Reordered the release page so context and comments come before the decision | Supports reading feedback before deciding |
| Added a confirmation step and a "Change decision" action | Reduces accidental decisions |
| Applied a light-mode adaptation of a Linear-inspired design system | Gives consistent type, spacing and color, with one accent color |
 
## Tools and references
 
- **Google AI Studio:** generating and editing the code
- **Claude:** planning, writing prompts and drafting this README
- **Design reference:** a Linear design analysis file ([ADD SOURCE LINK]), adapted from its dark marketing style to a light product interface. This project is not affiliated with Linear.
- **Outside help:** [ADD ANY OTHER HELP, OR WRITE "None"]
 
## Unfinished, and what I would do next
 
- Add a sort control to the full release list
- Add a quick undo after a decision
- Test with real reviewers and a screen reader
- [ADD ANYTHING THAT IS BROKEN OR MISSING]
 
**Time spent:** [ADD HOURS]
 
## Run locally
 
You need Node.js 22.12 or newer, with npm.
 
```sh
git clone https://github.com/piyushkurwade/release-desk.git
cd release-desk
npm ci
npm run dev
```
 
Open the local URL that Vite prints. To check the production build, run `npm run build` and then `npm run preview`.
 
## Features
 
- Browse nine sample releases, and search or filter them
- Open a release to see its context, a static preview of the proposed change and review comments
- Approve, or request changes with a comment
- Decisions are saved in your browser. **Reset demo data** restores the original state.
 
The starter app and its fictional data were provided by Neander for this assignment.
 
