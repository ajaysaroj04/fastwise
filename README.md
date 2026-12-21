# FastWise – Intermittent Fasting Planner (Android)

FastWise is a free, offline intermittent fasting (IF) app. It has no account and no ads, and it keeps all your data on your phone.

| Feature | What it does |
|---|---|
| **Fasting timer** | Live ring timer, body-stage timeline (glycogen → fat burning → ketosis), streaks, history, edit start time |
| **Fasting plans** | 12:12, 14:10, 16:8, 18:6, 20:4, with your own eating-window start time |
| **Meal planner** | 7-day plans sized to your calorie target, with Indian + international dishes. Vegetarian, eggetarian, non-veg and vegan. Swap meals, mark them eaten, track protein |
| **Reminders** | Eating window opens · last call 30 min before it closes · fast begins · each meal · weekly weigh-in · fasting goal reached |
| **BMI & body** | BMI gauge with **WHO or Asian/Indian cut-offs**, healthy weight range, BMR, maintenance calories, protein and water targets |
| **Body type picker** | Choose Slim / Athletic / Rounder (ecto / meso / endomorph) from figures; tips adapt to your type |
| **Weight tracking** | Weigh-in log, trend chart with goal line, BMI per entry |
| **Safety rules** | Plans limited to 12:12 for under-18s or anyone who flags pregnancy, diabetes or medication, or an eating-disorder history. Calorie floors (1200 / 1500 kcal). No weight-loss plan if underweight; no calorie surplus when BMI is high |
| **Backup** | Copy or restore all your data as text |

---

## Get the app on your Android phone (no Android Studio needed)

GitHub builds the APK for you every time you push code.

1. **Create a repository** on GitHub, e.g. `fastwise` (public or private).
2. **Upload this folder** to it. Either:
   - On the GitHub website: *Add file → Upload files*, drag in **all files and folders from this zip** (including the hidden `.github` folder), and commit to `main`. Or:
   - With git on your computer:
     ```bash
     cd fastwise
     git init -b main
     git add .
     git commit -m "FastWise v1"
     git remote add origin https://github.com/<your-username>/fastwise.git
     git push -u origin main
     ```
3. Open the **Actions** tab and wait for **Build Android APK** to finish (about 5–8 minutes the first time).
4. On your phone, open the repository's **Releases** page (right-hand side of the repo home page) and download **FastWise.apk**.
5. Open the downloaded file. If Android asks, allow *Install unknown apps* for your browser or Files app, then tap **Install**.
6. Open FastWise, finish setup, and switch on **Reminders**. Allow notifications when Android asks.

> **Private repo?** Release downloads need you to be signed in to GitHub on the phone. You can also download the APK from the workflow run page under *Artifacts* (it arrives as a zip).

**Updating:** push your changes and a new release appears. Install it over the old app and your data is kept. Every build uses the same signing key (`android-signing/debug.keystore`), so updates install cleanly.

### Optional: web version on GitHub Pages
Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**, then re-run the **Deploy web version** workflow. The app will be at `https://<your-username>.github.io/fastwise/`. You can add it to your home screen from Chrome. In the browser, reminders only fire while the page is open, so use the APK for real reminders.

---

## Run and edit on your computer

Needs [Node.js 20+](https://nodejs.org).

```bash
npm install
npm run dev        # live preview at http://localhost:8080 (use Chrome's phone view, F12 → device toolbar)
npm run build      # production build into ./www
```

To open it in Android Studio (optional): `npx cap add android && node scripts/patch-android.mjs && npx cap sync android && npx cap open android`.

### Project layout
```
src/index.html, styles.css     UI shell and styling (light + dark mode)
src/js/main.js                 Screens: onboarding, Fast, Meals, Body, Settings
src/js/calc.js                 BMI, BMR (Mifflin-St Jeor), calorie/protein targets, fasting plans & stages
src/js/meals.js                Meal library (~45 dishes) and the day-plan generator
src/js/notify.js               Scheduled Android notifications (+ browser fallback)
src/js/graphics.js             Body-type figures, BMI gauge, timer ring, weight chart (SVG)
src/js/storage.js              On-device storage, backup/restore
resources/                     App icon, splash screen, notification icon
.github/workflows/android.yml  Builds the APK and publishes a GitHub Release
.github/workflows/pages.yml    Publishes the web version to GitHub Pages
```

### Common changes
- **Add dishes:** append to `MEALS` in `src/js/meals.js` (slot: `first`, `main`, `snack` or `last`; diet: `vegan`, `veg`, `egg` or `nonveg`).
- **App name / package id:** `capacitor.config.json` (`appName`, `appId`). Changing `appId` makes it a different app on the phone.
- **Colours:** CSS variables at the top of `src/styles.css`.

---

## How it compares (market scan, as of mid-2026)

| App | Strengths | Gaps FastWise addresses |
|---|---|---|
| **Zero** | Clean timer, fasting zones, journal | Meal plans and coaching behind subscription; no Indian food |
| **Fastic** | Fasting + meal plans + water, social features | Most plans paid; Western recipes |
| **Simple** | AI coach, food logging, personalised plan | Subscription-only for most features |
| **BodyFast** | Weekly "coach" plans, challenges | Coach is paid |
| **DoFasting / Lasta** | Workouts + recipes + fasting | Paid-first, long sign-up quiz |
| **HealthifyMe** | Indian food database, coaches | Fasting is a side feature; premium for plans |

**Where FastWise is different:** free with no account, works offline, Indian meal plans across all four diet types, **Asian BMI cut-offs** (which matter for South Asians), and built-in safety limits.

**Ideas for v2:** food search with calorie logging, Google Health Connect sync for weight and steps, home-screen widget, Hindi and regional languages, weekly progress report, Play Store release with a private signing key.

---

*FastWise provides general wellness information, not medical advice. Consult a doctor before fasting if you are pregnant or breastfeeding, have diabetes or take regular medication, or have a history of eating disorders.*
