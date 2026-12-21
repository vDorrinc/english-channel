# Vertical Shorts, batch 1 (4 scripts)

**Status:** approved 19 Dec 2026. Finals done 21 Dec (VO, mix, QA pass): `studio/episodes/vshorts/renders/VShort_N_FINAL.mp4`. Scheduled 21 Dec: Sandwich + Dollar 26 Dec, Box + Horse 27 Dec (12 PM / 5 PM ET).

Native 9:16, 20–35 s each. Every one opens on a physical action and stands alone (no lore, no long video needed).
Voice: the channel's original voice.md. VO: "Aminmax", speed 0.90. Runtime is an estimate at 150 words per minute; measure it once the VO exists.
Opening frames: `studio/episodes/shorts/vertical/`. Code: `studio/src/episodes/vshorts/Vertical.tsx`.

hookscore.py numbers are only a guide: Berries, our best Short (9.8k views), scored 53.

---

## S1. The Sandwich (food + regret)
**Title:** Why His Future Self Slapped the Sandwich Out of His Hand
**On screen (0–2 s):** WHY DID HE SLAP IT?

| Hook | Score | Specificity | Address | Stakes | Curiosity | Brevity |
|---|---|---|---|---|---|---|
| **A (use)** Why did your future self just slap a sandwich out of your hand? | 46 | 29 | 96 | 22 | 59 | 100 |
| B If an old man with your face slaps your sandwich, don't get mad. Ask him why. | 45 | 40 | 96 | 22 | 41 | 100 |

Formula: The Question. It names a strange act and leaves out the reason, the same shape as the Berries title.

1. [ON SCREEN: the slap, sandwich in the air, both faces] Why did your future self just slap a sandwich out of your hand?
2. [ON SCREEN: close on the old man, same glasses, hands starting to fade] He has your face. Your glasses. And ten seconds left. <break time="0.3s" />
3. [ON SCREEN: Max points at the sandwich on the floor] You ask if it's poison. He shakes his head. "Worse. It takes four minutes to eat."
4. [ON SCREEN: bus pulling up in the window] "So you miss that bus. And I've spent sixty years wondering who was on it."
5. [ON SCREEN: Max runs, door swings] You run.
6. [ON SCREEN: Max looks back through the window; the old man sits on the floor, chewing] Then you look back. He's eating the sandwich. <break time="0.3s" /> Sixty years. He missed that too.

**Loop:** the last line sends the viewer back to the slap. **Ask (pinned comment):** Would you run for the bus?

---

## S2. The Dollar (money + danger)
**Title:** Never Pick Up a Dollar That Doubles Every Minute
**On screen (0–2 s):** IT DOUBLES EVERY MINUTE

| Hook | Score | Specificity | Address | Stakes | Curiosity | Brevity |
|---|---|---|---|---|---|---|
| **A (use)** What if you found a dollar that doubled every minute, but you could never stop it? | 59 | 34 | 96 | 74 | 76 | 100 |
| B You pick up one dollar, it doubles every minute, and in thirty minutes it destroys your house. | 42 | 34 | 96 | 22 | 24 | 100 |

Formula: The Question, with the cost built in ("never stop it").

1. [ON SCREEN: Max grabs one bill, it splits into two] What if you found a dollar that doubled every minute, but you could never stop it?
2. [ON SCREEN: counter MINUTE 10: $1,024] Ten minutes in, you have a thousand dollars. You're dancing.
3. [ON SCREEN: waist deep, MINUTE 20: $1,048,576] Minute twenty. A million. In ones. It weighs more than two thousand pounds. <break time="0.3s" /> The floor creaks.
4. [ON SCREEN: bills push the door shut] You try the door. It won't open.
5. [ON SCREEN: outside, windows burst with bills, MINUTE 29] Minute twenty nine. Your whole house is full. <break time="0.3s" /> You're the richest person on your street.
6. [ON SCREEN: one hand sticking out of the pile, holding a phone] And nobody can find you. <break time="0.3s" /> One more minute, and there's twice as much.

**Loop:** "twice as much" goes back to the one bill. **Ask (pinned comment):** Which minute would you run?

**Checked:** 2^10 = 1,024 · 2^20 = 1,048,576 · a US note weighs about 1 gram (uscurrency.gov), so about 2,300 lb at minute 20. Minute 29 = 536,870,912 notes, roughly 600 m³ stacked flat; a 2,000 sq ft house with 8 ft ceilings holds about 450 m³. Both volumes are our own arithmetic.

---

## S3. The Box (parents + money)
**Title:** Why He Tackled His Own Mom Over a Box of Trash
**On screen (0–2 s):** MOM, DON'T THROW THAT!

| Hook | Score | Specificity | Address | Stakes | Curiosity | Brevity |
|---|---|---|---|---|---|---|
| A For 24 hours, you see what everything will be worth in 20 years, and your mom is holding the trash. | 57 | 78 | 96 | 36 | 41 | 100 |
| **B (use)** Why did you just tackle your own mom over a box of trash? | 46 | 29 | 96 | 22 | 59 | 100 |

Formula: The Question. A scores higher, but it explains the rule before anything happens. B starts on the action, which is what this batch tests; A's idea becomes line 2.

1. [ON SCREEN: Max dives at the box in Mom's arms] Why did you just tackle your own mom over a box of trash?
2. [ON SCREEN: price tags pop up over everything in the kitchen] Because today, you can see what everything will be worth in twenty years.
3. [ON SCREEN: tags: TV $0, couch $4, box $400,000] The TV? Zero. The couch? Four dollars. Your old toys? <break time="0.3s" /> Four hundred thousand.
4. [ON SCREEN: Max hugs the box, Mom laughs and shakes her head] You hug that box like a baby. Mom laughs and walks away.
5. [ON SCREEN: Max's phone, one missed call from Mom; its tag spins past every number and stops on PRICELESS] Then your phone gets a tag. One voicemail, from her. "Hi honey, call me back." <break time="0.4s" /> It's worth more than everything in the house.
6. [ON SCREEN: Max puts the box down, phone to ear; Mom's phone rings in the next room] You put down the box. And you call her back.

**Loop:** quiet end, cuts straight back to the tackle. **Ask (pinned comment):** What did your mom throw away that you still think about?

---

## S4. The Horse (parents + food)
**Title:** Never Let Your Mom Say She's Hungry
**On screen (0–2 s):** "I COULD EAT A HORSE."

| Hook | Score | Specificity | Address | Stakes | Curiosity | Brevity |
|---|---|---|---|---|---|---|
| **A (use)** Why are you holding your hand over your mom's mouth? | 47 | 34 | 100 | 22 | 59 | 100 |
| B For 24 hours, everything your mom says comes true, and she just said she could eat a horse. | 44 | 51 | 76 | 36 | 24 | 100 |

Formula: The Question. Shares its premise with Video 08 (25 Dec), so it goes out after that video and can link to it.

1. [ON SCREEN: hand over Mom's mouth, horse behind them] Why are you holding your hand over your mom's mouth?
2. [ON SCREEN: the horse eats the dish towel] Because today, whatever she says comes true. And she said she could eat a horse.
3. [ON SCREEN: Mom through Max's fingers; rain of cats and dogs at the window] You open the window. She says it's raining cats and dogs. <break time="0.3s" /> You close the window.
4. [ON SCREEN: Max frozen, finger to his lips] "Mom. Please. Say something nice."
5. [ON SCREEN: Mom thinks, smiles, hand on his cheek] She thinks about it. "You'll always be my baby."
6. [ON SCREEN: POP. Tiny Max in a huge bomber jacket on the floor; the horse looks down] <break time="0.4s" /> Oh no.

**Loop:** "Oh no" cuts back to the hand over her mouth. **Ask (pinned comment):** What does your mom say that should never come true?
