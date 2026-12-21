# MVP HQ

Run your life like a startup: seasons, sprints, small daily habits.

This folder is the whole website. There's no build step and nothing to install. GitHub Pages hosts it for free, and Supabase holds your login and data.

---

## Setup (about 15 minutes)

### 1. Set up the database in Supabase

1. Open your project on **supabase.com**.
2. In the left menu, click **SQL Editor**, then **New query**.
3. Open the file `supabase-setup.sql` from this folder, copy everything in it, and paste it into the editor.
4. Click **Run**. You should see "Success. No rows returned".

This creates one private table. Row-level security means each signed-in person can only ever read or change their own data.

### 2. Upload the site to GitHub

1. Open your repo on **github.com** (e.g. `github.com/YOUR-USERNAME/mvp-hq`).
2. Click **Add file → Upload files**.
3. Open this folder on your computer. Select **everything inside it** (not the folder itself) and drag it onto the GitHub page. That includes `index.html`, `config.js`, `sw.js`, `manifest.webmanifest`, `README.md`, `supabase-setup.sql` and the `css`, `js` and `icons` folders.
4. Wait for every file to finish uploading, then click **Commit changes**.

Check: the repo's front page should show `index.html` at the top level, next to `README.md`.

### 3. Add your Supabase details

1. In the repo, click **config.js**, then the **pencil icon** (Edit).
2. Paste your **Project URL** between the first pair of quotes and your **publishable (anon) key** between the second pair. It should look like this:

   ```js
   supabaseUrl: "https://abcd1234.supabase.co",
   supabaseKey: "sb_publishable_..."
   ```

3. Click **Commit changes**.

Only ever use the publishable / anon key. Never the secret or `service_role` key.

### 4. Turn the website on

1. In the repo, go to **Settings → Pages**.
2. Under **Build and deployment**, set Source to **Deploy from a branch**. Set Branch to **main** and the folder to **/ (root)**, then click **Save**.
3. Wait 1–2 minutes and refresh. The page shows your web address: `https://YOUR-USERNAME.github.io/mvp-hq/`

### 5. Tell Supabase your web address (for sign-in links)

1. In Supabase, go to **Authentication → URL Configuration**.
2. Set **Site URL** to `https://YOUR-USERNAME.github.io/mvp-hq/`
3. Under **Redirect URLs**, click **Add URL** and add the same address. Save.

### 6. Sign in and set up

1. Open your web address and sign in with the email and password you created in Supabase.
2. First-time setup takes about 5 minutes.
3. To put it on your phone, open the address on your phone, sign in, then go to **Settings → Install on your phone**.

---

## Changing things later

- **Updating the site:** upload the new files the same way. GitHub replaces files with the same name.
- **After an update, the old version still shows:** close and reopen the app, or refresh twice. The site keeps a copy so it works offline.
- **Backups:** go to Settings → Back up your data. It downloads one file. Restore from the same screen.

## Without Supabase (browser-only copy)

Leave `config.js` empty and the site saves everything in the browser it's opened in, with no login. You can connect Supabase later in **Settings → Sync**.

## Privacy

- Your data lives in your own Supabase project, behind your login.
- The website files are public, because free GitHub Pages needs a public repo. Your data is not in them.
- Money is never tracked.
- Filming mode blurs your notes so you can record your screen.
