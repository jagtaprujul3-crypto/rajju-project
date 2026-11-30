# 🎵 StudyHUB — Official YouTube Music & Video Integration Setup Guide

StudyHUB features an embedded music and video player powered by:
1. **YouTube Data API v3** — Official Google API for searching songs, artists, albums, and videos with metadata (titles, channels, durations, and view counts).
2. **YouTube IFrame Player API** — Official Google embedded player (`window.YT.Player`) providing compliant, high-quality audio and video playback, volume controls, scrubbing, and playlist management.

---

## ⚡ Quick Start: 3 Ways to Play Music

| Method | Requires API Key? | Daily Quota Used | Description |
| :--- | :---: | :---: | :--- |
| **Direct YouTube Link / ID** | ❌ No | **0 Units** | Paste any YouTube URL or 11-character video ID directly into the "Direct Play" input box on the Music page. |
| **In-App API Key Entry** | ✅ Yes | ~100 units / search | Click **API Settings** in the top-right of `/music` and paste your Google Cloud API key into the browser settings modal. |
| **Server `.env` Configuration** | ✅ Yes | ~100 units / search | Add `YOUTUBE_API_KEY=your_key` to `.env` for seamless team or production usage with automatic proxy caching. |

---

## 🔑 Step-by-Step: Obtaining a YouTube Data API v3 Key

### Step 1: Open Google Cloud Console
1. Visit the [Google Cloud Console](https://console.cloud.google.com/).
2. Sign in with your Google account.
3. Select an existing project from the top dropdown or click **New Project** (e.g., `StudyHUB-Music`).

### Step 2: Enable YouTube Data API v3
1. In the left navigation menu, go to **APIs & Services** → **Library**.
2. In the search box, type `YouTube Data API v3`.
3. Click on **YouTube Data API v3** and click the blue **Enable** button.

### Step 3: Create an API Key
1. Go to **APIs & Services** → **Credentials**.
2. Click **+ CREATE CREDENTIALS** at the top of the page and select **API key**.
3. A popup will display your new API key (e.g., `AIzaSy...`). Copy this key to your clipboard.

### Step 4: Restrict Your API Key (Recommended Best Practice)
To prevent unauthorized usage or quota exhaustion, secure your key:
1. In the popup or the credentials list, click **Edit API key** (pencil icon).
2. Under **API restrictions**:
   - Choose **Restrict key**.
   - Select only **YouTube Data API v3** from the dropdown.
3. Under **Application restrictions** (optional for client-side keys):
   - Choose **Websites / HTTP referrers**.
   - Add your local development and production URLs:
     - `http://localhost:5174/*`
     - `http://localhost:3000/*`
     - `https://your-production-domain.com/*`
4. Click **Save**.

---

## 🛠️ Configuration Options

### Option A: Server Environment File (Recommended for Production)
Create or edit `.env` in the root of your project:
```env
# YouTube Data API v3 Key
YOUTUBE_API_KEY=AIzaSyYourGeneratedApiKeyHere
```
Save the file and restart the development server:
```bash
npm run dev
```

The StudyHUB Express server proxy (`/api/youtube/search` and `/api/youtube/status`) will automatically pick up `process.env.YOUTUBE_API_KEY` and protect your key from public exposure.

---

### Option B: In-App Frontend Settings (No Server Restart Needed)
1. Navigate to **Music & Video** in the StudyHUB navigation bar (`/music`).
2. Click the **API Settings** button in the hero banner.
3. Paste your Google Cloud API key and click **Save & Verify Key**.
4. The key is securely saved in your browser's `localStorage` and sent with search requests.

---

## 🎧 Features Overview

- **Real-Time Music Discovery:** Search songs, artists, lofi channels, study soundtracks, or synthwave mixes.
- **Persistent Bottom Mini-Player:** Keep listening while taking notes in the *Summarizer*, planning in the *Study Planner*, or practicing in the *Quiz Generator*.
- **16:9 Cinematic Theater Mode:** Click the video preview or "⤢ Theater" button to expand full-screen video, read channel information, and view video descriptions.
- **Playback Queue:** Add videos to "Up Next", reorder, skip, or clear on the fly.
- **Custom Local Playlists:** Create custom playlists (e.g., *Late Night Math Grind*, *Quiet Reading Vibes*) stored safely in your browser.
- **Curated Study Beats:** Instant access to legendary 24/7 study radio stations (*Lofi Girl*, *Nightride FM Synthwave*, *Chillhop Music*, and *Peaceful Piano*).
- **Error Recovery:** Detects restricted or unembeddable videos (YouTube error codes 101/150) and automatically advances to the next track in queue.

---

## 🛡️ Terms of Service & Compliance Note

StudyHUB complies strictly with the **YouTube API Services Terms of Service**:
- **No Stream Ripping:** Audio streams are never extracted or downloaded; all playback is routed through the official Google YouTube IFrame Player.
- **Official Branding:** Standard YouTube logos, links, channel credits, and player controls are preserved.
- **Playback Integrity:** Video canvas, standard transport controls, and licensing restrictions are fully respected.
