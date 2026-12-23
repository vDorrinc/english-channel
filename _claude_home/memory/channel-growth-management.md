---
name: channel-growth-management
description: Claude manages Maxed Out What If; since 19 Dec 2026 a 30-day native-vertical-Shorts plan (no new longs after V08), weekly Saturday review
metadata:
  type: project
---

**Current plan (user approved 2026-12-19, runs 20 Dec 2026 to 18 Jan 2027; replaces the cadence below):** at the user's request all finished Shorts were pulled forward to 2 a day, 20-24 Dec (12 PM + 5 PM ET), done in Studio 19 Dec; then new native 9:16 Shorts start (target 27 Dec), written standalone (Max large, action in the first second, 20-35 s, food/money/parents/danger). V07 (22 Dec) and V08 (25 Dec) still publish; V10 is paused; no other new longs. 2 Shorts a day only if the first 4 verticals reach 45%+ stayed to watch (check a few days after the fourth). Longs return when 3 Shorts have 5k+ views and 50%+ stayed, on the winning topic. Scripts: `Shorts_Vertical_Batch1_Scripts.md`. The live `~/.claude/youtube/voice.md` belongs to Amin's Hub; use `C:\English Channel\Voice_MaxedOutWhatIf.md` for this channel.

**Why:** 12-18 Dec longs were about 0.5% of views while one Short (Berries) got 9.8k; winners show Max large.

Earlier cadence: since 2026-12-03 the user wants Claude to run the channel. Cadence changed the same day to **2 long videos per week (Tue + Fri) and one Short on each other day (Sat/Sun/Mon/Wed/Thu)**, starting the week of 11 Dec 2026; 3 Shorts are cut from each long video. All at 5 PM ET (a test time). Each long video's VO needs to arrive ~1 week before publish. Use the youtube-growth-manager skill for audits, topic research and weekly reviews. Plan, evidence and topic scores: `C:\English Channel\Growth_Plan.md`. Upload table and Shorts metadata: `Upload_Schedule.md`.

Key findings (3 Dec): the 1,025 subs came from old reused concert-clip Shorts (now Private), so the What If audience is effectively starting from zero. V03 had CTR 1% and AVD 1:34 on very few impressions. Exact-duplicate titles are a problem: V03's title matches a 2.09M-view video, and V02's title matches 6+ small videos.

**Why:** the user does not remember the routine themselves and asked Claude to guide and manage it.

**How to apply:**
- The user supplies the VO and keeps Chrome signed in.
- Claude does Studio work through Claude in Chrome. Get an OK before any publish, schedule or title change.
- Every Saturday, run a weekly review of the Studio metrics.
- Give titles a distinct angle; never reuse the exact title of a competitor's video.
- See [[what-if-channel]], [[yt-agent-skills]], [[studio-production-system]].

**Vertical Shorts batch 1:** 4 scripts approved by the user 2026-12-19 (Sandwich, Dollar, Box, Horse). Pipeline in `studio/episodes/vshorts/`: `vo_gen.py 1 2 3 4` then `sh finish.sh 1 2 3 4` (retimes shots to the real VO, mixes, renders, QA). Finals done 2026-12-21 (24.4/28.0/29.7/20.5 s, QA pass), user approved the previews; V08 finished 2026-12-21: 4:13, QA pass, final studio/episodes/video08/renders/Video08_FINAL.mp4 (67 MB, needs a <10 MB copy for Chrome upload), thumbnail + EN srt in renders/, SEO in Video08_SEO_YouTube.md, mix in video08/audio/mix.py; uploaded full quality 21 Dec via a localhost file server + fetch into Studio's file input (beats the 10 MB extension limit); scheduled F5MC935UxK8 for 25 Dec 10 PM London. After live: pinned comment (needs OK), Horse Short Related video = V08. Upload/schedule (27-30 Dec) still needs the user's OK. Scheduled 2026-12-21: Sandwich Dbimk3XS4LI + Dollar eEOZ3uyxuec on 26 Dec, Box IIWCAcFw6wg + Horse kGtOMIrxyck on 27 Dec (12 PM / 5 PM ET). Upload copies under 10 MB in renders/upload/. Still to do: Horse Related video = V08, pinned comments (need OK).

**Vertical Shorts batch 2 (scripts approved and finals built 2026-12-22 as S5-S8 in studio/episodes/vshorts; uploaded and scheduled for 28-29 Dec: Christmas Day utxCYWuDch0, Oldest YKgwQHpIFXw, Middle iZb0gNGGrTM, Youngest 134VpbUR3og; pinned comments not yet approved):** "Which one are you?" whole-life-in-under-a-minute Shorts with family roles (Christmas Day birthday, Oldest, Middle, Youngest), in `Shorts_Vertical_Batch2_Scripts.md` + `VO_Vertical_Batch2.txt`; proposed 28-29 Dec. **Why:** user asked for the type @ifbornthere makes (1,390 subs, 488k views in 9 days, countries format). **How to apply:** use identity topics that suit US/UK viewers; never copy its globe/spin, countries, jokes or ending. Compare results 3-4 days after posting before making it a series.

**Every Short needs a cover (user asked 2026-12-22):** make one with each new vertical Short and set it in Studio (Details > Thumbnail > Upload file) at upload time. **Why:** the first 8 vertical Shorts went up with auto frames and the user noticed. **How to apply:** add the shot to `COVERS` in `studio/src/episodes/vshorts/Short.tsx`, raise the VSCovers frame count in Root.tsx, run `studio/episodes/vshorts/covers.sh`; style = big white line + yellow line, Archivo Black.

**Long thumbnails must show Max's face, big and in front (user asked 2026-12-22):** V07 had only his back and V08 did not show him, so both were redone. **How to apply:** put Max in front in every long-video thumbnail.

**Vertical Shorts batch 3 (New Year, scripts approved by the user 2026-12-23, built the same day as S9-S12):** Only Child + The Text for 30 Dec, The Resolution + Midnight for 31 Dec (12 PM / 5 PM ET), in `Shorts_Vertical_Batch3_Scripts.md`; finals and covers in `studio/episodes/vshorts/`. Uploaded and scheduled 2026-12-23 with covers: C1 xHE826cD1zg (30 Dec 5 PM), C2 RP8fqu3XxJ8 (30 Dec 10 PM), C3 Bz5KrHlTbL8 (31 Dec 5 PM), C4 q5hmvQN2FjQ (31 Dec 10 PM), London time. Pinned comments still need the user's OK. New scripts are needed for 1 Jan onward.
