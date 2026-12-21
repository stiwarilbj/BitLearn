# BitLearn

[Open BitLearn](https://stiwarilbj.github.io/BitLearn/) · [Start Machine Learning](https://stiwarilbj.github.io/BitLearn/#lesson/1) · [Explore Labs](https://stiwarilbj.github.io/BitLearn/#labs)

A desktop learning website for computer science. Part 1 covers **Machine Learning** in 88 short lessons. Make a prediction, check your reasoning, then try a related experiment or challenge. The other 49 courses in the catalog are proposals for future parts.

## Machine Learning

Each unit contains seven lessons and a challenge. Start anywhere, bookmark an exercise, or resume from Learn. Practice brings completed lessons back after one day when you needed help and three days on the first unaided pass. Further unaided reviews increase the interval up to 30 days.

| Unit | First lesson | What you will explore |
| --- | --- | --- |
| 1 | [Learning from Data](https://stiwarilbj.github.io/BitLearn/#lesson/1) | Features, targets, patterns and predictions |
| 2 | [Data and Leakage](https://stiwarilbj.github.io/BitLearn/#lesson/9) | Held-out examples, time, missing data and preprocessing |
| 3 | [Regression](https://stiwarilbj.github.io/BitLearn/#lesson/17) | Fitting lines, squared and absolute errors |
| 4 | [Optimization](https://stiwarilbj.github.io/BitLearn/#lesson/25) | Gradients, learning rates, momentum and early stopping |
| 5 | [Classification](https://stiwarilbj.github.io/BitLearn/#lesson/33) | Model scores, probabilities, thresholds and cost |
| 6 | [Generalization](https://stiwarilbj.github.io/BitLearn/#lesson/41) | Bias, variance, penalties and validation |
| 7 | [Trees and Ensembles](https://stiwarilbj.github.io/BitLearn/#lesson/49) | Purity, pruning, bagging and boosting |
| 8 | [Neighbors and Margins](https://stiwarilbj.github.io/BitLearn/#lesson/57) | Distance, feature scaling and support vectors |
| 9 | [Unsupervised Learning](https://stiwarilbj.github.io/BitLearn/#lesson/65) | Clustering, centroids and projection |
| 10 | [Evaluating Models](https://stiwarilbj.github.io/BitLearn/#lesson/73) | Confusion matrices, precision, recall and calibration |
| 11 | [Machine Learning in Practice](https://stiwarilbj.github.io/BitLearn/#lesson/81) | Shift, monitoring, deployment and delayed labels |

## Local use and privacy

* Visit once online and allow the service worker to install. The production build caches the course, artwork, fonts and labs on this browser. Reopen the same URL to study offline. Close all open BitLearn tabs and reopen online to pick up a new version. Clearing site data can remove both the cached site and your local work.
* Progress, review dates and bookmarks are saved locally. Use **Sign in → Export** for a JSON backup. **Import** merges it into another browser. Keep a copy before clearing storage. The theme and Lesson Studio drafts stay on each device.
* Labs include six model experiments with replay, a tiny neural network trained in the browser and an optional Python playground. Its editable examples run in a fresh MicroPython worker with a five-second limit. The interpreter supports a subset of Python. Use your own code and keep private data out of examples.
* Hints and worked explanations are built into every lesson. If your browser exposes the [on-device Prompt API](https://developer.chrome.com/docs/ai/prompt-api), an optional second explanation uses your local model. The browser may need an initial model download. Generated text can be wrong and never grades your work.
* No analytics or hosted application database. Google is optional. A configured site loads Google's sign-in script when you open the account dialog. Only choosing to authorize Google allows BitLearn to sync progress.

## Google sync

On each computer, use **Sign in → Continue with Google** with the same authorized account. **Sync now** checks for changes before you change devices. Keep the page open until sync succeeds. BitLearn also syncs after a short pause in activity, on reconnect and when you return to the tab during a session. Google may ask you to sign in again after a reload or when a token expires.

The app uses [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) and only the [Drive app data folder](https://developers.google.com/workspace/drive/api/guides/appdata) scope. It stores a separate progress file per browser. The most recently updated attempt and bookmark decisions win. Previously earned completions are retained. The access token lives in memory. Signing out ends sync for this tab and keeps local work. Use a separate browser profile for each person. Remove the connection in your Google account settings to revoke access.

### Configuration for a separate deployment

1. Create a project in [Google Cloud](https://console.cloud.google.com/) and enable the Google Drive API. Keep billing off.
2. Configure Google Auth Platform with an external audience in **Testing**. Add your Google account as a test user. Select the scope `https://www.googleapis.com/auth/drive.appdata`.
3. Create a **Web application** OAuth client. Add the exact JavaScript origin of the site, such as `https://stiwarilbj.github.io`. Omit paths and trailing slashes. Add `http://localhost:5173` separately for local development if needed.
4. Put the **public client ID** ending in `.apps.googleusercontent.com` in the repository Actions variable `VITE_GOOGLE_CLIENT_ID` and run **Publish BitLearn**. A development build can use the same variable in `.env.local`. When this variable is absent, the sign-in dialog accepts a public client ID per browser. Never enter a client secret.

## Development

Use Node 24 and npm. Run `npm ci` and `npm run dev` for local development. Run `npm test` for curriculum, numerical experiments, backup validation and simulated Drive tests. Run `npm run build` followed by `npm run preview` to serve a production build on port 4173. In a second terminal, run `npm run test:browser` with Google Chrome installed to exercise all lessons offline, labs and backup transfer using fresh profiles.

Pushes to main run tests, build the static website and deploy the dist directory through GitHub Pages. The service worker is generated after the build, so no server process or external CDN is needed for lessons.

See [third-party notices](public/third-party-notices.txt) for bundled software and font licenses.
