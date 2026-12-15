# Live Congress & Senate Voter Educator

A non-partisan civic web app that shows what the U.S. House and Senate are scheduled to vote on next, complete with:

- **Live Floor Vote Countdowns** for House and Senate bills (filterable by chamber, subject, and keyword).
- **Neutral Plain-English Summaries** with key provisions and CBO fiscal impact notes.
- **Official Source Material** linking directly to Congress.gov, Full Bill Text, and GovInfo PDFs.
- **Related Short Courses** mapped automatically to each bill so voters can read primary-source background context.
- **Representative Contact Flow**: Ask where the voter lives (address + ZIP, saved locally), highlight which representative(s) are voting on that bill's chamber, let the voter choose who to contact, and pre-fill the exact bill number & title in the subject line.

## Quick Start

No `npm install` required (uses Node.js built-in modules):

```bash
npm start
```

Then open `http://localhost:3000` in your browser.

## Enabling Live Congress.gov API Sync (Free)

1. Get a free API key at https://api.congress.gov/sign-up/
2. Copy `.env.example` to `.env` and add your key:
   ```env
   CONGRESS_API_KEY=your_key_here
   PORT=3000
   ```
3. Restart the server with `npm start`. The app will automatically sync live bills from `api.congress.gov` and match your exact House Representative alongside the U.S. Census Geocoder.
