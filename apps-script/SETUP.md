# Connecting the RSVP card to your private Google Sheet

This takes about 5 minutes and keeps every guest reply inside a private Google Sheet that only you (and anyone you share it with) can view.

## Step 1: Create your Google Sheet
1. Go to [sheets.new](https://sheets.new) while signed into the Google account that should own the RSVP list.
2. Rename the spreadsheet at the top left, for example: `Mohit & Anushree RSVPs`.
3. You do **not** need to type any column headers — the script creates them automatically on the first reply inside a tab named `RSVPs` (`Timestamp`, `Full Name`, `Phone / WhatsApp`, `Email`, `Attending`, `Days Joining`, `Guest Count`, `Other Guests`, `Side`, `Dietary Needs`, `Arrival Day`, `Departure Day`, `Message`).

## Step 2: Paste the Apps Script
1. In your new Google Sheet, click **Extensions → Apps Script** in the top menu.
2. A code editor opens with a starter `Code.gs` file containing `function myFunction() {}`. Select all of it and delete it.
3. Open `apps-script/Code.gs` from this folder, copy the entire file, and paste it into the editor.
4. Click the **Save** icon (or `Ctrl+S` / `Cmd+S`).

## Step 3: Deploy as a Web App
1. At the top right of the Apps Script editor, click **Deploy → New deployment**.
2. Click the gear icon beside **Select type** and choose **Web app**.
3. Fill in:
   - **Description**: `RSVP endpoint v1`
   - **Execute as**: **Me** (your Google account)
   - **Who has access**: **Anyone** (required so guests can submit without signing into Google — they still **cannot** see your Sheet!)
4. Click **Deploy**.
5. Google will ask you to **Authorize access**:
   - Choose your Google account.
   - If you see "Google hasn't verified this app", click **Advanced → Go to [your project name] (unsafe)** → **Allow**.
6. Copy the **Web app URL** shown on the confirmation screen (it starts with `https://script.google.com/macros/s/` and ends with `/exec`).

> **Tip:** To double-check the URL is live, open it directly in your browser. You should see:
> `{"ok":true,"service":"Mohit & Anushree RSVP endpoint"}`

## Step 4: Paste the URL into `site.config.js`
1. Open `site.config.js` in this folder.
2. Find the `RSVP_ENDPOINT` line and replace the placeholder string with your copied `/exec` URL:
   ```js
   RSVP_ENDPOINT: "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec",
   ```
3. Save the file. The "Preview mode" banner automatically disappears and the form now submits directly to your Sheet.

## Step 5: Test one reply
1. Open `index.html` (or your deployed site link), fill out a test RSVP, and click **Send our reply**.
2. Switch back to your Google Sheet and confirm a new `RSVPs` tab appeared with the header row and your test entry.
3. Delete your test row before sharing the link with guests.

## Updating the script later
If you ever edit `Code.gs`, go to **Deploy → Manage deployments → Edit (pencil icon) → Version: New version → Deploy**. Your `/exec` URL stays the same.
