---
name: calendar-google-sheet
description: "Google Sheet \"Maxed Out What If: Calendar\" must be updated after every channel task (render, schedule, publish, Shorts, pending fixes)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: c62aa24f-9e54-44f0-a99c-2c6e52335f78
  modified: 2026-12-13T17:34:03.708Z
---

User wants to see progress in a Google Sheet instead of asking: after every task that changes a video's status (script, VO, render, QA, upload, schedule, publish, Shorts, related video, pinned comment, end screen), update the sheet.

- Sheet: https://docs.google.com/spreadsheets/d/16AOhOIwSAS_zySE4-DIa6AEP0ubKehDusLHqooG5Zxs (id 16AOhOIwSAS_zySE4-DIa6AEP0ubKehDusLHqooG5Zxs), tab "Calendar" (sheetId 0)
- Layout: row 2 "Last updated" text + COUNTIF totals; header row 4; data rows 5+ (A Date, B Day, C Type, D Title, E Source video, F Status [Published/Scheduled/Planned/Not started], G YouTube link, H Next task)
- Edit with Sheets connector (update_values / update_spreadsheet), same file, never recreate; update A2 "Last updated" date; read back to verify
- Rows are NOT one per calendar day (days without uploads are skipped), so never compute a row number from the date: first get_values the range, find the row whose column A matches the date, then write. (9–10 Dec writes landed one row too low and had to be fixed on 13 Dec.)
- Upload_Schedule.md stays the local source; keep both in sync

**Why:** user (4 Dec 2026) said they'll look at the sheet to know what's done and which videos are left.
**How to apply:** at end of any channel task, update the sheet row(s) before wrap-up. Related: [[channel-growth-management]], [[what-if-channel]]
