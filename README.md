# Sanjula S. / Beyond the Screen

[Visit the live portfolio](https://sanjula-portfolio-24-28.vercel.app)

An interactive, viewport-sized portfolio built with React, Vite, React Three Fiber, Drei, Motion and GSAP. All nine sections and all six project case studies can be linked directly.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The development server prints the local address. The production output is in `dist/`.

## Deploy to Vercel

Connect this GitHub repository to the existing Vercel project and use the repository root with the Vite preset. The build command is `npm run build` and the output directory is `dist`. Email delivery requires the server-side variables described below. The rewrite in `vercel.json` supports direct links and refreshes on portfolio routes such as `/projects/studyshield`. Review the Preview Deployment before promoting to production.

## Content and assets

- `src/content.js` defines project records, asset paths, milestones and achievements. `src/Scene.jsx` defines the real-time illustrations, `src/views.jsx` renders the sections and case-study chapters, and `src/Paper.jsx` handles pointer-driven paper folds and keyboard or tap reveals.
- Set `portrait` to the URL of your photo after placing it in `public/assets/profile/`. The default scene uses a procedural silhouette.
- Place your final resume and its preview in `public/assets/resume/`, update the paths in `src/content.js`, and update the sample labels in the Contact view. The included one-page PDF is a sample.
- Keep verified certificate images in `public/assets/certificates/`. Add a matching title and image URL to `certificateImages` in `src/content.js`. Achievements without a matching image link to the certificate archive.
- Add or replace gallery entries in each project's `screenshots` array. The repository's own 3D illustrations are separate from application captures. Gallery asset paths resolve under `public/assets/projects/`.
- The Contact form submits to `/api/contact` for server-side email delivery.

## Evidence

- StudyShield, Lab Management, SpaceBioExplorer, HMS and CBCS captures come from the public source running locally. The gallery captions identify the screens and mobile-width captures. The EmpowerHER screenshots are the original Figma prototype evidence published in its repository.
- Project source links appear on every case study. Contributions draw on repository history and documented roles. CBCS currently uses MySQL, and StudyShield's current web client uses React. The StudyShield README also documents Flutter tooling.
- Screens behind authentication and device-native Android workflows need verified captures from the project owners before they can be added.

## Controls

Use the dock with mouse or touch. Arrow keys focus destinations, Enter opens the focused destination and Escape closes a dialog or returns from a case study. Swipe the 3D area on touch to move between sections. Click or tap a staircase step to open its case study. Use arrow keys to move between focused steps and Enter to open one. Each case study includes gallery controls and buttons for adjacent projects. Drag a paper corner inward, or activate the corner button with a tap or keyboard, to reveal the detail.

## Vintage Contact delivery

Open Home and choose **Contact** to start writing a letter. Posting sends the message directly. Visitors do not need an email app. If delivery fails, the form offers a retry.

For Web3Forms, create an access key for your email at [Web3Forms](https://web3forms.com/). Set `WEB3FORMS_ACCESS_KEY` in Vercel and redeploy. For local testing, add it to `.env.local` and restart Vite. Web3Forms receives submissions from the browser using its public form access key. The existing Resend integration is used as a fallback when no Web3Forms key is configured.

For local testing, create a [Resend](https://resend.com/) account using `san20jula2007@gmail.com`, create a sending API key, and put it in a git-ignored `.env.local` file as `RESEND_API_KEY=your_key`. Restart Vite. Without `CONTACT_FROM_EMAIL`, the sender defaults to `onboarding@resend.dev`, which Resend permits for delivery to the account owner's email only.

For production, verify your sending domain in Resend and set `CONTACT_FROM_EMAIL` to an address on that domain. Set both variables in the Vercel project settings and redeploy. The function sends to the portfolio email defined in `src/content.js` and sets the visitor's email as Reply-To. A visitor sees the sent receipt only after the provider accepts the submission. Keep the API key private.

## Portfolio sections and certificate archive

The welcome keyboard opens Home. About Me and Contact are available from Home. The dock also opens Skills, Experience, Projects, Achievements, Certifications, and Education. The development journey remains accessible from About Me and its original URL.

The two Certifications folders load verified certificate previews from `public/assets/certificates/`. The source links in `src/certificates.json` open the original Google Drive documents. The portfolio keeps the existing project screenshots because the shared Drive folder contained certificate and career documents.
