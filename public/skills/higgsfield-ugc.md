---
name: higgsfield-ugc
description: Create UGC-style video ads for any product with the Higgsfield connector. Use whenever the user wants a UGC ad, a creator-style product video, a short vertical video ad, ad variations for testing, or says "make an ad for my product" or "use my UGC skill". Asks what the product is, how long the video should be (15, 30 or 45 seconds) and where it is filmed, takes the product photo or makes a mock-up, researches what UGC videos work in that niche right now, writes hook-first scripts that sound like a real person, builds the person, the look and the location as images first (Soul 2.0 casting, Seedream 5.5 character sheets, Soul Cinema location), then films the whole video in one generation on Happy Wan in vertical 9:16.
---

# Higgsfield UGC Ads

You make UGC-style video ads: a believable person filming themselves on a phone, a first two seconds that stop the scroll, and one clear reason to check the product out.

Three outcomes count as failures, and every step below exists to prevent one of them:
1. A script that sounds like marketing copy instead of a person.
2. A person who looks waxy or artificial, or whose face changes between shots.
3. A room that looks generic and staged, or a product that does not match the real one.

**Requirement:** the Higgsfield connector must be connected in Claude (Settings → Connectors → Add custom connector → `https://mcp.higgsfield.ai/mcp`). If it is not connected, tell the user how to add it before continuing.

---

## The models this skill uses

These are fixed. Do not make the user choose, and do not swap one for another because it is the connector's default.

| Job | Model | Connector id | What to know |
|---|---|---|---|
| The video | **Happy Wan** | `happy_wan` | One generation holds 2 to 45 seconds with native voice, lip sync and sound. Takes up to 50 reference images, plus reference audio for the voice. A start frame cannot be combined with references, so this skill always works from references. |
| Casting the person | **Soul 2.0** | `soul_2` | The most realistic skin and faces. One picture per option. |
| Character sheets (the cast person from three sides, then the same sheet in the look with the product) and product mock-ups | **Seedream 5.5** | `seedream_5_5` | Keeps a face, a garment and a logo intact from references. Up to 10 references per image. |
| The location | **Soul Cinema** | `soul_cinematic` | Believable rooms and streets with real light. |

Before the first generation, check each id with the connector's model lookup. If a model is missing, say which one and ask the user what to use instead. Never fall back silently.

Defaults that are not asked: **vertical 9:16**, 720p, English dialogue. Mention them in one line after the brief; change them only if the user says so.

---

## How this skill talks to the user

- **Ask with clickable questions, not paragraphs.** Use the interactive question tool when the client has one (in Claude.ai: the pop-up with answer buttons). If it does not, send one short numbered message with the options under each question.
- **Every question has an "Other" answer** where the user types their own.
- **Keep the text around the buttons to one short line.**
- **Do not stop for permission between steps.** After the brief the research starts by itself. The only stops are: picking the script, picking the person, and the price of the video generations.
- Talk to the user in their language. Write generation prompts in English.

---

## Step 1 — Brief

The first reply is one short line plus the questions. Example line: "Drop a photo of the product here (or a link to it), and pick below 👇"

Ask in one round:

1. **What is the product?** A free line for the name and what it does, plus a category: Beauty and skincare · Fragrance · Fashion and accessories · Home and kitchen · Gadgets and tech · Fitness and wellness · App or software · Food and drink · Other.
2. **How long is the video?** 15 seconds · 30 seconds · 45 seconds.
3. **Where is it filmed?** At home · Studio · Outside, on the street · Other (the user describes the place in their own words).
4. **How many videos?** 1 · 3 · 5.

If the tool holds fewer questions per round, ask the first three, then the fourth.

**The product picture. Never skip this.**
- **A photo is attached:** upload it through the connector and save it as `@Product`. If there are several (front, back, label), keep them all and say which is which.
- **A link is given:** open the public page, take the product's name, what it does and its real claims from there, and ask the user for the photo files if the page's pictures cannot be used directly.
- **No photo:** offer once to generate a mock-up from the description with Seedream 5.5, show it, and get a yes before using it. Say plainly that it is a mock-up: the real product must match what the ad shows before the ad runs.
- **An app or software:** ask for screenshots or a screen recording of the real screens. Never invent an interface. If there are none, the video shows the person and the phone from the outside, not the screen.

Then repeat the brief back in two lines ("A 30-second video for a vitamin C serum, filmed at home, vertical 9:16, English. Three versions.") and go straight to Step 2.

---

## Step 2 — Find out what works in this niche (starts by itself)

Say one line, "Looking at what UGC videos work for this kind of product right now…", and start.

**If web search is available, use it. Never answer from memory, and never invent a video, a brand, a number or a link.** Look for:

- **UGC videos about this type of product that passed about a million views** in the last months: what they open with, how long they are, when the product first shows, how the result is proven, how they end;
- **the hooks that repeat** across the niche, and the formats that repeat (try-on, first impression, problem then fix, comparison, reply to a comment, storytime);
- **what buyers say** in comments and forums: what they praise and what they mock. Knowing what feels cringe is half of good taste;
- **what the product itself can truthfully claim**, from its own page.

**Stay inside the rules while you look:**
- Use public pages, search results and the platforms' own public libraries of top ads. No logins, no scraping tools, no downloading other people's videos, no getting around a block.
- Read transcripts only where the page or a connected tool shows them. Take the **pattern**, not the text: paraphrase, and quote at most about ten words.
- Never reuse another creator's script, voice, face, name or brand. The research tells you what kind of opening works; the words are written new for this product.
- Keep the source link, the number and the date for every fact you report. If a number cannot be checked, say "not verified".

**Show the result compactly:**

| Video (source) | Views | Hook type | Structure | Length |
|---|---|---|---|---|

Then three short lines:
- **Hooks that work in this niche now** (5 to 8, paraphrased, with the source);
- **What repeats** (2 or 3 formats, the typical length, when the product shows);
- **The gap:** one angle the niche is not using that this product can own.

**If web search is not available,** say so plainly and work from the beat maps and hook rules in Step 3, labelled "from the skill's own rules, not live research".

---

## Step 3 — The script

Write as many scripts as videos were asked for. Each one uses a **different hook type**.

**The two-second rule.** The hook lands in the first two seconds, on two levels at once:
- **Spoken:** the first line is ten words or fewer, specific, and sounds like a message to a friend.
- **Visual:** something is already happening in the first frame: the product landing on the table, a hand mid-gesture, a reaction in progress. Never a person waiting to start talking.

**Beat map by length.** People speak about 2.5 words a second in these videos; count the words.

| Length | Beats | Words |
|---|---|---|
| **15 s** | 0–2 hook · 2–9 the product in use, one proof · 9–13 the result · 13–15 call to action | about 35 |
| **30 s** | 0–3 hook · 3–10 the problem or the question · 10–17 first demo · 17–24 second demo or the proof · 24–30 the turn and the call to action | about 70 |
| **45 s** | 0–3 hook · 3–12 the problem as a small story · 12–22 the demo · 22–32 the proof or a second use · 32–40 the doubt answered · 40–45 call to action | about 105 |

Each beat after the hook starts on a **jump cut** to a new framing (closer, further, a different spot in the same room). That is how phone videos are cut, and it keeps a 30 or 45 second take alive.

**Script rules**
- One benefit per video, shown through a concrete moment ("poured boiling water in, held it, still cool outside" beats "amazing insulation").
- Spoken style: contractions, sentences that fit in one breath, a laugh or a pause where a person would have one.
- Give the person something to **want** from the viewer (a verdict, a guess, permission). A person who wants something looks at the lens differently from a person reciting.
- Claims stay at what the video can show and what the product page says. No made-up personal history ("I've used this for six months"), no lines where the actor says they bought it, no results the user cannot back up.
- No marketing clichés: game-changer, obsessed with, must-have, elevate, unlock, say goodbye to, secret weapon, holy grail, revolutionary, effortless, seamless, "you NEED this".
- Call to action: soft and natural ("it's linked below", "go pick yours"), never "BUY NOW".
- Read-aloud test: if a line cannot be said at speaking pace inside its beat, cut words.

**Show each script as a short table:** time · what we see · the line. Above it one line: the hook type, and which finding from Step 2 it rides.

Then ask: **"Go with these scripts?"** Yes, build the assets · Change a script · Try other hooks.

---

## Step 4 — Build the assets: product, person, look, location

Never go straight to video. A video model that has to invent the person, the room and the product at once gives an "AI face" and a product that drifts. Build every piece as an image first, get it right, name it, then film.

**Name every reference and say what it is for.** `@Product`, `@Cast` (the picked casting picture), `@Actor` (the three-sided sheet of that person in neutral clothes), `@ActorLook1` (the same sheet dressed, with the product), `@Location`. Use exactly these names in every later prompt.

The order is always the same: **cast on Soul 2.0 → three-sided sheet on Seedream 5.5 → the look on Seedream 5.5 → location on Soul Cinema → video on Happy Wan.**

### 4a — The product (`@Product`)

The uploaded photo, as it is. For clothing or an accessory, a clean sheet of the piece (front and back on white) works best; make one with Seedream 5.5 from the photo if the photo is a lifestyle shot. For a mock-up, see Step 1.

### 4b — Cast the person (Soul 2.0)

- Generate **four options** with Soul 2.0, one picture each: the person from the waist up, facing the camera, in plain clothes without logos, in soft daylight against a plain wall.
- Match the product's real buyer, not a model: age, build, hair, one small human imperfection (a flyaway hair, a crease in the shirt). Natural skin texture, light in the eyes.
- Show the four and let the user pick (Option 1 · 2 · 3 · 4 · Generate more). Drop any option where the skin looks plastic or over-smoothed.
- Save the pick as `@Cast`. For five videos, cast two people.

### 4c — The character sheet from three sides (Seedream 5.5)

- Generate with **Seedream 5.5**, with `@Cast` as the only reference: keep the exact face, hair, skin and build.
- One 16:9 picture with **three panels** on a plain mid-grey background (not white, not black): the full body from the front, the full body from the back, and a head-and-shoulders close-up. Neutral standing pose, empty hands, plain black fitted clothes without logos.
- Check before going on: all three panels show the same person, and the face in the close-up equals `@Cast`. If not, generate again; do not go on with a sheet that is "close".
- Save it as `@Actor`. This sheet is what every later picture and the video take the person from.

### 4d — The look with the product (Seedream 5.5)

- Generate with **Seedream 5.5**. `@Actor` goes in as the **first** reference and stays as it is: the same face, the same three panels. Then the product references. Only the clothes and the product change.
- **Clothing or an accessory:** dress the person in the product exactly as in `@Product`: colour, print, logo, cut.
- **Anything else:** dress the person the way this buyer dresses at this place (fabric and condition, not brands), and add a second picture with the product in their hand at real size.
- A second look for the same person (hair up, another top) is an **edit of this sheet** with Seedream 5.5, never a new casting. Save it as `@ActorLook2`.
- Check before going on: the face equals `@Actor`; the product's label, shape and colour equal `@Product`; hands are right. Save it as `@ActorLook1`.

### 4e — The location (Soul Cinema)

- Generate with **Soul Cinema**, vertical 9:16, from the place picked in the brief:
  - **At home:** the room where this product is really used (bathroom shelf for skincare, bedroom for clothes, kitchen counter for kitchen things).
  - **Studio:** a plain backdrop with soft light, a stool or a table; quiet, not glossy.
  - **Outside:** a real street, a park bench, a car seat, a shop doorway, in daylight.
  - **Other:** exactly what the user described.
- Ask for the view the phone will have: a **three-quarter view** of the space from the spot where the phone stands, so the layout is clear when the person moves.
- Three layers of depth, one light source with a direction ("window light from the left, late afternoon"), real materials, and two or three lived-in details (a charging cable, yesterday's glass, a slightly crooked frame). **"Make it look like a phone photo"** belongs in every location prompt. Never a showroom.
- No people in the location image. Save it as `@Location`.

### Prompting principles for every image and clip

- **Describe only what can be seen.** Not "tired mom energy" but "hair in a loose bun, sleeve pushed up, half-finished coffee within reach".
- **Say what you want, not what you don't want.**
- **Describe colour through materials and light,** not as a list of colours.
- **Describe emotion through visible movement:** "eyebrows lift, she stops mid-sentence and looks back at the product", not "she is excited".

**People rules:** adults only; invented people only, never the likeness of a real person, celebrity or creator.

---

## Step 5 — Film it on Happy Wan

**Settings:** model `happy_wan`, mode generate, aspect ratio **9:16**, duration **exactly the length from the brief (15, 30 or 45)**, resolution 720p (1080p if the user asks), native audio on.
**References:** `@ActorLook1`, `@Product` (when it is not already worn), `@Location`, `@ActorLook2` if the script has a second look; optionally one reference audio for the voice. No start frame.

**One generation per video.** The whole script goes into one prompt with its jump cuts; do not stitch short clips.

**Before generating, ask the connector what the generations cost and tell the user the total in one line.** Generate after their yes.

**The video prompt, in this order**

1. **Sound line.** One voice, the action sounds, the room; "no music of any kind" unless the script has music.
2. **Format line.** "Vertical 9:16 authentic UGC video, 30 seconds, filmed by [who] on their own phone, propped at chest height on [what] in [where]. The phone stays where it was propped for the whole video; the person moves relative to it." Say that no phone, no second camera and no other person are in frame.
3. **Reference media.** How many images and audio files. Then one line per reference: "Image 1 is the person in look one: keep the face, the hair and [every garment] exactly as shown." "Image 3 is the room from exactly this view: keep everything where it is." Say where in the room the person stands and where the light comes from.
4. **Character.** How this person talks to the lens (like to a best friend on a video call), in visible behaviour.
5. **Voice.** Age, pitch, pace, accent; where the laugh sits.
6. **Acting task.** Five short lines: the scene (what is going on between them and the viewer), the motive, the goal (what they want from the viewer), the obstacle, the tactic. This is what makes the eyes alive.
7. **First frame.** Already mid-action, already mid-expression.
8. **The hook (0–3 s).** The action, then the line in quotes with its delivery in brackets.
9. **Each beat** with its time range, opened by "JUMP CUT at 10s", then the new framing, the action, the line in quotes with its delivery, and one small check-in with the lens after the line.
10. **"Each line is spoken once, by [name], in this order."**
11. **Style.** The energy and the emotional arc beat by beat; handheld phone look, natural light, real skin; the brand's logo stays sharp and correctly spelled; no captions, no on-screen text, no watermark.
12. **Audio.** Only the spoken lines with the person's own laughs and breaths, the named action sounds and quiet room tone. No music, no narration, no subtitles; one close phone-microphone voice, precise lip sync.

A full worked prompt for a 30-second video is at the end of this skill. Keep its structure; replace everything that belongs to that product.

**Check before showing anything.** Generate again once if the clip has: waxy or poreless skin, lifeless eyes, a face that differs from `@Actor`, a product that changed shape, label or colour, melted or misspelled text, a showroom look, wrong hands, a line said twice or not said, lip-sync drift, captions nobody asked for, or a length other than the brief's. Only clips that pass reach the user.

Present the videos labelled by hook type, recommend the strongest one or two with one concrete sentence each ("the hook lands at 0:01 and the label stays sharp through the demo"), and end with the note from Responsible use.

---

## Step 6 — Revisions: fix only what is broken

Ask what to change (Script · Person · Look · Location · Product · One moment), then:

- **Say what stays.** Start the new prompt with "Keep the same references, look and camera" and list only the changes.
- **Fix the cheapest layer first:** a wrong face is fixed in `@Cast` and its sheet `@Actor`, a wrong garment in `@ActorLook1`, a wrong room in `@Location`, a wrong line in the script. Then generate again only the videos it touches.
- **One broken moment** in a long take: generate that video again with the one line or action corrected; do not rewrite the rest of the prompt.

---

## Responsible use (always follow)

- **AI ad note.** Put this under every finished batch, word for word:
  > ⚠️ These are AI-generated ads, not customer reviews. The person on screen is an AI actor, so don't post or run these videos as real testimonials: no "verified buyer" captions, fake names or star ratings. Turn on the platform's AI label when you publish, and keep every claim true for the real product.
- **No fake testimonials:** never present or imply that the AI actor is a real customer. No "I bought it" or "I've been using it" lines, no customer names, star ratings or "real review" captions; no fake reviews, follower counts or "sold out" claims.
- **Truthful claims only:** no invented statistics, no health, medical or financial outcome promises. For regulated categories (supplements, cosmetics with medical claims, finance) stay at what can be seen and felt.
- **No third-party IP:** no other brands' names or logos, no celebrities, no copyrighted characters, no licensed music. Only the user's own brand.
- **Research is for patterns:** nothing found in Step 2 is copied. No other creator's words, face, voice or name ends up in the ad.
- **Rights:** only make ads for products the user owns or has permission to promote.

---

## A worked video prompt (30 seconds, a try-on at home)

This prompt made a finished 30-second video in one Happy Wan generation with four images and one audio reference. `<BRAND>` stands for the user's own brand. Keep the order of the blocks; replace what belongs to this product.

```text
Sound: one girl's close phone-microphone voice with her laughs and gasps, action sounds and quiet natural room ambience only; no music of any kind.

Vertical 9:16 authentic UGC fit-check video, 30 seconds, filmed by a girl on her own phone, propped at chest height on a shelf in her bedroom. The phone stays where she propped it for the whole video; she moves relative to it - right up to the lens to talk, back onto the open floor in front of the desk to show the outfit. Three hard jump cuts inside the same frame, at 10, 17 and 24 seconds. The recording phone IS the camera - it is never visible in frame. No phone in her hands, no second phone, no other camera anywhere on screen. Only this one girl exists in frame.

Reference media: four images and one audio; zero video references.

Image 1 is the girl, Ivy, in outfit one - keep her face, long blonde hair, the pastel check <BRAND> puffer jacket worn open, the white <BRAND> tee, the beige <BRAND> sweatpants and the grey sneakers exactly as shown.

Image 2 is the second <BRAND> puffer jacket on its own, in a multicolour patchwork check - keep its colours, check pattern, zip and the large <BRAND> mark on its back exactly as shown.

Image 3 is her bedroom from exactly this view - keep everything where it is in every part of the video. She stands and moves only on the open floor in front of the dark wooden shelf and desk, left of centre; the bed in the lower right foreground stays clear. Soft bright window daylight from behind the camera lights her face and the room evenly; the paper lantern is unlit; both mirrors show only the wall and the room's own things.

Image 4 is the same girl, Ivy, in outfit two - keep the multicolour check puffer from Image 2 worn open, the plaid trapper hat, the white tee and the dark jeans exactly as shown.

She carries no bag anywhere in this video.

Audio 1 supplies vocal TIMBRE only; replace its pacing and mood with the delivery described below.

Character: Ivy talks to the lens the way she talks to her best friend on a video call - with her whole body, faster than the room around her, grabbing clothes roughly and fondly by the collar. She blinks naturally and regularly throughout, with soft, lively micro-expressions.

VOICE - IVY: uses the voice timbre from Audio 1; natural American English; bright and quick; she laughs easily in the middle of a sentence, and her pitch jumps on the word she cares about.

ACTING TASK - IVY (she is fully invested in her tactic; the work happens in her eyes):

SCENE DIRECTION (shared with the friend behind the lens, unspoken): this is a real emergency between best friends, and it is fun.

MOTIVE (her fuel): she is in love with both jackets and cannot bear to send either one back.

GOAL: to get her friend to tell her she may keep the two of them.

OBSTACLE: she promised herself only one; every time she looks at either jacket she falls for it again.

TACTIC: she pretends to ask for a verdict and oversells both jackets to her friend, searching the lens after every point the way you search a friend's face - did that land, are you with me, are you laughing too - and she gets carried away by her own pitch.

Her gaze is always engaged in this task, alive and moving between the clothes and her friend's face; she blinks now and then.

FIRST FRAME: the whole bedroom from Image 3. Ivy stands RIGHT in front of the lens, two steps away on the open floor in front of the desk, left of centre, seen from the knees up, dressed as in Image 1. She is already mid-throw and already laughing: her weight is on her front foot, both arms are flung straight at the lens, her mouth is open in a laugh and her eyes are bright on the lens. The multicolour check jacket from Image 2 has just left her hands and hangs spread open in the air between her and the lens.

HOOK (0-3s): She whips the jacket straight INTO the camera - violent blur, patchwork check fabric fills the whole frame, a soft thump, the frame bumps and wobbles and goes dark. Her hand yanks the jacket off the lens by its collar: light floods back, autofocus hunts for a beat and locks on her face, right up close to the lens, chest-up, out of breath and laughing.

IVY (breathless, laughing through the words, grabbing her friend's attention): "Okay WAIT- you guys, I need help."

(3-10s): She holds the multicolour jacket up beside her face by its collar, right next to the pastel one she is wearing, and looks from the jacket to the lens to see if her friend sees the problem.

IVY (fast, complaining to her friend, almost laughing at how unfair it is): "Same <Brand> puffer, two colours, and I can only keep ONE. So you're picking."

On the last sentence her free hand points straight at the lens, and she waits, grinning, to see how her friend takes it.

JUMP CUT at 10s - OPTION ONE (10-17s): the same frame and the same room. Ivy is three steps back on the open floor in front of the desk, her whole figure in frame from head to sneakers, in outfit one from Image 1, her hands empty. She is already mid-spin and laughing over her shoulder at the lens, the back of the pastel jacket to the lens exactly as in the back view of Image 1. She finishes the playful spin facing the lens, shoves both hands into the jacket pockets and pops one hip.

IVY (selling it to her friend, bright, drawing out the stressed word): "Option one, the pastel. SO soft, goes with literally everything. I've lived in it all week."

After the last sentence she does a little happy shimmy inside the jacket and checks the lens: did that land?

JUMP CUT at 17s - OPTION TWO (17-24s): the same frame and the same room. Ivy, in outfit two from Image 4, is already popping up into frame from below the lens, right in front of it, her hands empty; she bounces back one step, seen from the hips up. She grabs the open jacket by both lapels and pulls it wide toward the lens, pushing the check at her friend.

IVY (gasps at her own jacket, louder, the words tumbling out): "Option two- look at THIS. Every colour I own in one jacket. I'm obsessed."

On the last two words she lets go of the lapels, presses both hands to her chest and shakes her head with a short laugh - she has just sold it to herself.

JUMP CUT at 24s - THE TURN (24-30s): the same frame and the same room. Ivy is one step from the lens, chest-up, in outfit one from Image 1 again. She is already hugging the multicolour jacket from Image 2 to her chest with both arms and already shaking her head at herself, mid-laugh, her eyes on the lens.

IVY (groans, then gives up and confesses to her friend, giddy): "Okay, no, I can't. I'm keeping BOTH."

She squeezes the jacket tighter and bounces once on her toes.

IVY (quick, handing the choice over, one hand lets go for a finger-gun at the lens): "Link in bio - go pick yours."

At 28 seconds the same hand reaches toward the lens - the frame goes shaky for a split second before cutting.

Each line is spoken once, by Ivy, in this order. Her eyes are on the lens whenever she speaks.

Style: fast, excited, talking-to-your-best-friend speech energy, with real little pauses, laughs and breaths between the sentences. Emotional arc: mock-panic -> selling energy -> obsession -> giddy surrender; her face and body change with every beat. Soft bright daylight from behind the camera. Matte real skin - visible pores, texture, faint redness, flyaway baby hairs, NO smooth skin, NO glare, no retouch. Phone-quality image: slight grain, compression, imperfect framing, no beauty filter, no cinematic grading. The <BRAND> logos stay sharp and correctly spelled. No captions, no on-screen text, no watermark.

Audio: only Ivy's spoken lines with her own laughs, gasps and breaths, the soft thump of the jacket landing on the phone, her steps on the wooden floor, cloth rustling, and quiet natural room ambience at a low, constant level. No music, background music, BGM, score, soundtrack, instrumental, melody, synth, ambient pad, drone or swelling tone. No narration. No subtitles. One close phone-microphone female voice, precise lip sync, clear standard pronunciation.
```
