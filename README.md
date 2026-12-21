# Live Congress & Senate Voter Educator

A non-partisan civic web app, live at [knowwhatyourvotingfor.com](https://knowwhatyourvotingfor.com), that shows what the U.S. House and Senate are working on, complete with:

- **Live Congress.gov bill tracking**: the most recently updated bills with their real latest action, filterable by chamber, subject and keyword. Only real bills are shown; there is no sample data.
- **Ranked by live news coverage** from a Google News search for each bill.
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
