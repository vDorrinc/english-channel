---
name: yt-agent-skills
description: "User asked to keep the youtube-agent-skill pack; 11 yt-* skills installed in the project, with a channel voice profile"
metadata:
  node_type: memory
  type: reference
  originSessionId: c62aa24f-9e54-44f0-a99c-2c6e52335f78
  modified: 2026-11-29T17:35:34.968Z
---

On 2026-11-29 the user asked to keep (install) https://github.com/Jakeschincariol/youtube-agent-skill (MIT). After a full read (stdlib-only Python, no network, nothing publishes), the 11 skills were copied to `C:\English Channel\.claude\skills\yt-*`: yt-script (hookscore.py + 21 formulas in hooks.json), yt-package (title.py title/thumbnail linter), yt-edit (deadair.py), yt-chapters, yt-retention (Studio retention CSV), yt-shorts, yt-seo, yt-comment, yt-plan, yt-audit, yt-viral (swipe.py outlier ranking).

The skills read the channel voice profile at `C:\Users\hp\.claude\youtube\voice.md`, written for this channel.

**How to apply:** score every new hook with `python hookscore.py` and lint titles with `python title.py` before handing scripts over (use `python`, not `python3`, on this PC). Related: [[what-if-channel]], [[max-character]].
