LinkedIn Post Scheduler - V1 PRD
Success Metric

Name: LinkedIn Library

It's easier for Josh to post his 26 best posts on a consistent schedule than his current method.
Core Problem
Josh has 26 high-quality LinkedIn posts but no system to consistently post them twice weekly without manual tracking and formatting issues.
V1 Features

1. Post Library

Display all 26 posts in a scrollable list
Each post shows:

First 50 characters as preview
Last posted date (or "Never posted")
"Copy" button



2. Copy to Clipboard

One-click copy that preserves all formatting (line breaks, spacing, etc.)
Visual confirmation ("Copied!")

3. Posting Schedule

Set two posting days per week (e.g., "Tuesday, Thursday")
Browser notification on those days: "Time to post on LinkedIn"

4. Track What's Posted

Mark post as "Posted today" button
Updates "Last posted" date
Simple queue: shows next post to use based on oldest "last posted" date

What's NOT in V1

❌ Rating system (can add later based on performance)
❌ Performance tracking (likes/comments)
❌ Editing posts (they're already written)
❌ Multiple posting times per day
❌ Calendar view
❌ Analytics
❌ Auto-posting to LinkedIn
❌ Multiple post sets/campaigns

Technical Approach

Simple web app (HTML/CSS/JS)
localStorage for data persistence
Browser Notification API for reminders
Local HTML file (single computer, single browser)
No backend, no auth, no server

User Flow

Josh loads app on posting day (Tuesday)
Sees notification: "Time to post on LinkedIn"
App shows next post in queue (oldest unposted or least recently posted)
Clicks "Copy"
Pastes into LinkedIn, posts
Clicks "Mark as Posted"
Repeats Thursday

Definition of Done
Josh uses this app instead of his current method for at least one 13-week cycle.

Future Enhancements (Post-V1)
Quick Wins

Deploy to GitHub Pages - access from any browser/device
Add post ratings (1-5 stars) - prioritize best performers
Sort/filter options - by rating, by date posted, by never posted
Edit post content - fix typos or update posts over time
Export data - download posting history as CSV

Medium Effort

Performance tracking - manually log likes/comments after posting
Analytics dashboard - which posts perform best over time
Multiple posting schedules - different days for different post types
Post categories/tags - organize by topic (legal tips, business advice, etc.)
Draft posts section - staging area for posts not ready for rotation

Bigger Features

Chrome extension version - better notification integration, always accessible
Calendar view - see posting history and upcoming schedule
LinkedIn API integration - auto-fetch performance metrics
Auto-posting - schedule posts to go live automatically (requires backend + OAuth)
Multi-user version - ship as product for other professionals
Multiple campaigns - run different 13-week cycles simultaneously
AI suggestions - recommend which post to use based on recent topics
Team collaboration - multiple users managing same post library

Infrastructure Upgrades

Backend + database - enable cross-device sync, user accounts
Mobile app - post from phone
Backup/restore - protect against data loss

## Production log
- Built the MVP web app scaffold (HTML/CSS/JS) with localStorage-backed post library seeded from `posts.json` (converted from CSV of 26 posts).
- Implemented UI for next-post queue, list, detail editing, copy-to-clipboard, mark-as-posted, new post creation, delete, and custom favicon.
- Verified local server usage to avoid file:// CORS, confirmed edits persist across refreshes, and ensured status feedback for all core actions.

Future feature ideas:
- Add export/import of posts to JSON for backup and portability.
- Show “posting day” reminders with Notification API prompts and a “posted today” badge.
- Add simple filters/sorting (never posted, oldest first, recently edited) and a rating field to prioritize posts.
