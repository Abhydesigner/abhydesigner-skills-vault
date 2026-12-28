---
name: stylized-vfx-camera
description: Plan, render and prompt stylized action VFX for AI video. Covers lens/camera physics for space distortion, composable effect cards with a tested numpy/OpenCV engine, and prompt assembly for the Wan video model. Use when designing impact shots, energy effects, camera moves, or writing and fixing Wan prompts.
---

# Stylized VFX + Camera + Wan Prompting

One skill, three layers that work in this order:

1. **Camera & optics** (Part A): how space bends and how the camera move causes it.
2. **Effect cards** (Part B): energy, particles, trails and impacts layered on top of the plate.
3. **Wan prompt assembly** (Part C): how to write all of it as a prompt for the Wan video model.

Code lives in `scripts/vfx_engine.py`. Run `python scripts/selftest.py` after any change. It checks
the optics maths and renders every primitive. Don't ship if any check fails.

Pipeline: camera blocking → lens/distortion → effect layers → impact/palette → glow → grade → grain (always last).

---

## 0. Content rules (read first)

- Describe **looks, not sources**. Don't name franchises, characters, signature techniques, studios,
  or living artists and directors in prompts or presets. Write "translucent violet guardian aura with a
  ribbed silhouette", not a character or technique name.
- Don't use third-party clips as training or reference material unless you hold the rights. When you
  study a look, record only generic parameters (colour, timing, density), never the clip.
- No readable logos, text or brand marks in generated frames.
- No real people's names or likenesses in prompts.

---

# PART A: CAMERA & OPTICS

## A1. Optical fundamentals

| Topic | Formula | Note |
|---|---|---|
| Perspective | image height `h = f·H/d` | FOV = `2·atan(sensor/(2f))` |
| Near/far size ratio | `d_far / d_near` | Set by **distance only**. A wide lens doesn't cause it; it only lets you stand close enough while keeping the subject in frame. Example with 3 m between near and far objects: 0.5 m → 7:1, 2 m → 2.5:1, 6 m → 1.5:1. |
| Dolly zoom | keep `f/d` constant → `f2 = f1·d2/d1` | Background magnification = `f2/f1 = d2/d1`. Dolly in + zoom out: background shrinks, space opens. Dolly out + zoom in: background grows, space closes in. |
| Radial distortion (Brown–Conrady) | `r_d = r_u(1 + k1·r² + k2·r⁴)` | k1<0 barrel, k1>0 pincushion. The engine uses the first-order inverse, which is good for \|k1\| ≤ 0.3. |
| Fisheye (equidistant) | `r = f·θ` vs rectilinear `r = f·tanθ` | A rectilinear source can't exceed 180°; the engine clamps at 170°. |
| Circle of confusion | `CoC = \|do−df\|·f² / (N·do·(df−f))` | 0 at focus. 50 mm f/2, focus 2 m, subject 1 m → 0.641 mm. |
| Shutter | exposure = `(θ/360)/fps` | At 24 fps: 45° = 5.21 ms (staccato), 180° = 20.83 ms (natural), 360° = 41.67 ms (smear). Blur px = velocity × exposure. |
| Lateral CA | R scaled up, B scaled down | Split ∝ radius: zero at centre, max at edge. |
| Impact shake | `x(t) = A·e^(−ζωt)·sin(ω_d t)`, `ω_d = ω√(1−ζ²)` | Along the impact vector, decaying, never random noise. A=14, ζ=0.35, ω=40 → 14 → 0.21 px envelope by 0.3 s. |
| Parallax | screen shift = camera move / depth | Near layers move more than far layers. |

**Rule:** distortion should come from the lens, the distance and the move. A post warp only
reinforces what the camera already implies.

## A2. Distortion cards

Format: **Physics / Camera / Params (axes) / Engine / Prompt phrase / QC / Pairs with**

**SD-01 Wide-angle loom.** Physics: close distance inflates the near/far ratio. Camera: crash in to 0.4–1 m, low angle, fist or weapon toward the lens, keep lead room. Params: f 12–24 mm, d 0.4–1.0 m, k1 −0.25…−0.1. Engine: `brown_conrady`. Prompt: "14mm extreme wide angle, fist huge in foreground, body recedes, strong foreshortening". QC: near/far ≥3:1, composition intact. Pairs: SD-03, CW-02, SD-10. Vary: 0.3 m for a grotesque loom.

**SD-02 Dolly zoom.** Physics: `f2 = f1·d2/d1`, subject locked ±3%. Camera: track plus counter-zoom, 0.8–1.6 s ease-in-out, preceded by a still hold. Params: d0 3–8 m, d1 1–12 m. Engine (2.5D fallback): keep subject scale 1, scale the background layer by `d1/d0`. Prompt: "dolly zoom, subject stays the same size while the background stretches away". QC: subject bounding box ±3%. Pairs: SD-06, CW-06. Vary: reverse direction to flip the mood.

**SD-03 Lens-bend pulse.** Animate k1 0 → −0.25 → 0 over 0.3–0.8 s, centred on the contact point. Params: k1 −0.3…0.2, k2 −0.05…0.1. Engine: `brown_conrady`. QC: grid lines bow the correct way (selftest). Pairs: SD-01, CW-02. Vary: pincushion (k1>0) reads as implosion or pressure.

**SD-04 Fisheye.** Ultra-wide near-lens action with a wrap-around feel. Params: fov 120–170°, strength 0–1. Engine: `fisheye`. Prompt: "fisheye ultra-wide, curved horizon". QC: horizon bows, centre stable. Vary: blend rectilinear ↔ fisheye during a move.

**SD-05 Shockwave refraction.** Expanding Gaussian ring, radial displacement 5–40 px, σ 0.05–0.25·R. Camera: shake along the blast vector (SD-15) plus a 1-frame exposure spike; go wide to show scale. Engine: `shockwave`. QC: the ring expands and the displacement is radial. Pairs: SD-07. Vary: a double echo ring for bigger blasts.

**SD-06 Heat haze.** Displacement 4–12 px, noise scale 0.02–0.05, scrolling upward. A telephoto lens compresses the haze so it reads. Engine: `heat_haze(mask=...)`. Keep it local; whole-frame shimmer looks like a bad encode. Vary: downward scroll for a cold mirage.

**SD-07 Chromatic aberration pulse.** ca 0–0.02, pulse up to 0.03 for 4–8 frames on impact or whip. Engine: `ca_radial`. QC: zero at centre, growing to the edge. Vary: drive ca from the audio level.

**SD-08 Anamorphic look and focus breathing.** Horizontal streak flares, oval bokeh, and a ±2–3% scale shift during a rack focus. Engine: `streak_flare`, `anamorphic_breath`. Prompt: "anamorphic oval bokeh, horizontal blue lens streak". QC: flare horizontal, bokeh oval.

**SD-09 Rolling-shutter skew.** Shear ∝ angular velocity × readout time, 2–12°. Camera: whip pan of 90–180° in 2–4 frames; verticals lean into the pan. Engine: `rolling_skew`. Pairs: CW-03, SD-10.

**SD-10 Shutter and motion blur.** θ 45–360°, ramped over 2–6 frames. Staccato on beat hits, smear on fast moves. Engine: `shutter_ms`, `blur_px`. QC: blur length = velocity × exposure.

**SD-11 Depth of field and rack focus.** N 1.4–4, snap rack in 2–4 frames. Engine: `coc_blur(depth, focus)`. Prompt: "shallow depth of field, snap rack focus foreground to background". Vary: deep focus (f/8) for scale-jump clarity.

**SD-12 Parallax orbit and frozen time.** Orbit of 90–360° over 0.6–1.2 s with foreground, midground and background staged. Engine: `multiplane(layers, alphas, depths, cam_dx)`. Prompt: "frozen-time orbit, particles suspended mid-air, strong parallax". QC: the near layer outruns the far one.

**SD-13 Keystone and ground rush.** Homography, skew ≤8%. Camera: crane dive plus tilt. Engine: `keystone`. Prompt: "camera dives toward the ground, steep perspective". QC: verticals converge correctly.

**SD-14 Nested scale jump.** About ×10 per cut over 3–4 cuts (person → giant machine → planet → galaxy), with the centre locked ±2% and the motion vector continuous. Prompt: "nested zoom out through scales to a galaxy".

**SD-15 Impact shake.** A 6–18 px, ζ 0.2–0.5, ω 25–60. Engine: `osc_shake`. Lower ζ rings longer; higher ζ gives a short thud. QC: the envelope fits a damped sine (selftest).

## A3. Camera grammar

- **CW-01 Lens choice:** 12–24 mm for energy, loom and distortion; 35–50 mm neutral; 85–135 mm for compression, intimacy and haze. Don't use a wide lens on a quiet moment.
- **CW-02 Crash zoom:** 4–6 frames, 6% overshoot, 2-frame settle, landing on the beat. Pair with SD-03.
- **CW-03 Whip pan:** 2–4 frames, 360° shutter, SD-09 skew. The pan direction matches the next shot's motion, which hides the cut.
- **CW-04 Orbit:** 90–360° over 0.6–1.2 s with staged depth layers; freeze time for SD-12.
- **CW-05 Handheld vs stabilized:** micro-shake of 1–3 px only where motivated; a beat-synced variant for music edits; stabilized for elegant scenes.
- **CW-06 Energy blocking:** the camera holds still during the build and moves on the burst. One move per beat, and the move lands on contact.
- **CW-07 Framing:** lead room toward the motion, the 180° rule, consistent eyeline. Distortion must not break the composition.

## A4. Pairing rules

| Distortion | Camera | Order |
|---|---|---|
| SD-01 loom | CW-02 crash in | move → distortion |
| SD-02 dolly zoom | CW-06 hold, then track + zoom | hold → move |
| SD-03 pulse | CW-02 crash zoom | together |
| SD-05 shock | SD-15 shake along the vector | contact → both |
| SD-09 skew | CW-03 whip | together |
| SD-12 orbit | CW-04 + freeze | freeze → orbit |
| SD-14 scale jump | CW-02 chain | cut chain |

Warp the plate before adding effect layers. Use at most 2 simultaneous space warps and keep the
distortion centred on the contact point or the subject.

---

# PART B: EFFECT CARDS

Format: **Look / Timing (frames @24 fps) / Params / Engine / Prompt phrase / QC / Axes / Pairs / Vary**.
Colours are hex; the engine converts them to BGR.

### Energy & aura
**FX-01 Spectral guardian aura.** A giant translucent violet figure or ribcage around the subject, with layered glow. Materializes over 6–10 frames. Params: #8A3FFF, intensity 1.2, height 2.0. Engine: `aura` plus `ribbon_trail` for the arcs. Prompt: "giant translucent violet spectral guardian aura with a ribbed silhouette, layered glow". QC: semi-transparent, never solid. Axes: hue ±40, intensity 0.6–1.6, height 1.5–2.5. Pairs: FX-14 after it, SD-03 before it. Vary: violet → crimson for a corrupted variant.

**FX-02 Matte orbiting spheres.** Black spheres orbiting on an ellipse with a faint rim and no glow. Continuous. Params: #0A0A0A, n 6, radius 90, sphere r 14. Engine: `orbs` (normal blend). QC: matte, with an elliptical orbit. Axes: n 3–9, radius 50–160, r 8–22. Vary: more and smaller spheres for a swarm.

**FX-09 Opposed dual auras.** Green and pale-blue auras facing each other, kept distinct. Params: #39FF6A vs #BFE9FF. Engine: `aura` ×2 with split masks. Axes: intensity 0.5–1.5, separation 0.2–0.8. Vary: swap the colours.

**FX-19 Restrained glow.** Subtle bloom 0.05–0.3 and halation 0.05–0.3 with few particles. Engine: `glow_composite` with a low halo_gain. QC: highlights never blow out. Vary: push the bloom for an overcharge beat.

### Beams & slashes
**FX-06 Energy breath beam.** Wide, aerial beam with core, glow and particles. Fires for 12–20 frames. Params: #39FF6A or #BFE9FF, width 14, pulse 0.6. Engine: `beam` + `particles`. Axes: width 8–24, pulse 0.2–1. Vary: a split two-colour beam.

**FX-08 Beam cross clash.** Two beams cross mid-air with an X-flare and a shockwave. 6–10 frames. Engine: `beam` ×2 + `streak_flare` + `shockwave`. QC: the X sits on the intersection. Axes: angle 30–150°. Vary: rotate the cross over time.

**FX-12 Dual-tone neon slash.** Paired pink and green trails, 4–8 frames. Params: #FF3FA4 + #39FF6A. Engine: `ribbon_trail` ×2. QC: the two tones stay distinct. Axes: hue ±30, width 6–18. Vary: invert the tones.

**FX-16 Thin piercing beam.** Thin, clean, high-contrast black-and-white beam. 8–16 frames. Params: core #FFFFFF, glow #B0B0B0, width 6, pulse 0.1. Engine: `beam` with low glow. QC: thin and restrained. Vary: a rapid burst of 5 thin beams.

**FX-29 Erasing dark slash.** A black slash with a red edge that wipes other effects on the beat. 4–6 frames. Params: #0A0A0A, edge #FF2A2A. Engine: `ribbon_trail(edge=...)`, then mask other layers out. Vary: an X cross-slash on the drop.

**FX-11 Flowing sash ribbon.** Wide flowing ribbon, neon pink-green, slashing. 6–10 frames. Params: width 20, fade 0.5. Engine: `ribbon_trail`. QC: flows, never rigid. Vary: braid two ribbons.

**FX-27 Fluid ink weapon trail.** The weapon path becomes an ink ribbon. 6–10 frames. Engine: `ribbon_trail` in an ink palette. Vary: the trail breaks into droplets.

### Fire, ink, impacts
**FX-03 Expanding fireball.** Orange ink-fire body: 6-frame charge, 10-frame expansion. Params: core #FF7A1A, body #1A1A1A. Engine: `aura` + `shockwave` after it. QC: reads as fire, not gas. Vary: blue fire (#3FA9FF).

**FX-24 Ink firestorm.** Large-scale brush fire with black and orange tendrils. Params: spread 0.4–1. Vary: blue ink.

**FX-05 Falling meteor.** The sky darkens and a massive rock with a burning rim descends over 20 frames, then a 6-frame impact with dust and a radial shock. Params: body #5A5046, rim #FF7A1A, size 60–200. Engine: `meteor` + `shockwave`. QC: the descent has weight and the impact is radial. Vary: three smaller meteors.

**FX-04 Gravity ripple.** Concentric violet rings from the subject's focal point push the surroundings away. 8–12 frames. Engine: `shockwave` with a tint. Axes: disp 10–35, thickness 0.08–0.2. Vary: a negative disp pulls inward.

**FX-21 Two-colour impact frame.** 1–2 frames, posterized with a thick outline. Engine: `posterize_impact`. QC: exactly two colours. Vary: three colours.

**FX-07 Transformation burst.** Scale-like particles, a wing-shaped aura and a white flash in 4–6 frames. Engine: `particles` + `aura` + `streak_flare`. QC: a hard 4–6 frame burst, not a smooth fade.

### Particles, geometry, rhythm
**FX-14 Dense neon particle bloom.** Count 100–400, glow 0.4–1, at night with particles spread through depth. Engine: `particles`. Vary: fewer, larger particles for a sparse, elegant look.

**FX-18 Drifting petals.** Gentle gold-white petals at low density. Count 20–120, rise 5–25. Engine: `particles`. Vary: petals turn into sparks on impact.

**FX-15 Geometric rune circle.** Gold concentric rings with tick marks, rotating slowly. Params: #FFD34D, rings 3, spin 0.4. Engine: `magic_circle`. QC: geometric, not organic. Axes: rings 2–5, radius 60–220. Vary: add a counter-rotating second circle.

**FX-17 Hex barrier.** Translucent hexagonal lattice that shatters in 4 frames on a hit. Engine: `barrier_hex(shatter=0..1)`. QC: a regular lattice with a radial shatter. Vary: a partial arc barrier.

**FX-10 Rhythmic note beads.** Beads spaced along a path to the rhythm. Engine: `note_beads`. Axes: spacing 10–30, size 2–7. Vary: lock the spacing to the kick drum.

**FX-13 Sound-ring pulse.** Concentric rings over 8–12 frames. Engine: `shockwave` + `note_beads`. Vary: rings turn into a spiral on the beat.

### Timing & edit
**FX-20 Liquid smear morph.** Extreme squash-and-stretch over 2–3 frames, only on bursts. Engine: `brown_conrady` + directional blur. Axes: strength 0.2–0.6.

**FX-22 Hold-then-burst.** A 3–7 frame pose hold, then an explosive 6-frame burst. QC: the hold reads as a pose. Vary: pose → pose → burst.

**FX-23 Rough speedlines.** Hand-drawn radial lines over 2–4 frames. Engine: `speedlines`. Axes: density 30–120, length 0.3–0.8.

**FX-25 Ink-splash wipe.** An ink splash fills the frame for 4–6 frames and hides the cut. Vary: a left-to-right directional wipe.

**FX-26 Perspective dive.** A 6–10 frame camera dive with painted streaks. Engine: `brown_conrady` (k1 −0.3…−0.1) + `speedlines`. Vary: add a roll for a corkscrew.

**FX-28 Beat shake and flash.** Shake of 6–18 px plus a +1…+3 EV flash on each kick. Engine: `osc_shake` driven by audio onsets. Vary: half-time during the breakdown.

**FX-30 Beat zoom pulse.** A 2–3 frame zoom pulse per beat (20–35 mm → 80–150 mm). Vary: alternate in and out.

## B1. Recipes
- **Guardian clash** = FX-01 + FX-12 + FX-08 + hard palette.
- **Clean duel** = FX-15 + FX-16 + FX-17 + FX-19.
- **Neon rhythm** = FX-10 + FX-11 + FX-14, driven by audio.
- **Sky beams** = FX-06 ×2 + FX-08 + SD-05.
- **Ink storm** = FX-24 + FX-27 + FX-20.
- **Beat edit** = FX-28 + FX-29 + FX-30.
- **Meteor fall** = SD-14 → FX-05 + SD-05 + SD-15.

## B2. Blend & stack rules
| Pair | Blend | Order |
|---|---|---|
| aura + particles | screen | aura → particles |
| spheres + aura | normal over screen | spheres on top, no glow |
| thin beam + flare | screen | beam → small flare |
| barrier + slash | erase on shatter | barrier → slash |
| meteor + shock | screen | descent → impact |
| speedlines + smear | screen | lines under smear |

Warp first. Use ≤3 additive layers (peak ≤5), ≤1 erase layer and ≤3 hues per shot. Grain goes last.
Use 16-bit intermediates in production compositors.

---

# PART C: WAN PROMPT ASSEMBLY

Target: **wan3.0-video / wan3.0-video-prime** (fallback wan2.7). Limits below were checked against
Alibaba Cloud Model Studio documentation in December 2026. Re-check before relying on them:
- Prompt guide: alibabacloud.com/help/en/model-studio/wan3-video-generation-prompt-guide
- API reference: help.aliyun.com/en/model-studio/wan3-video-generation-api-reference

## C1. Hard limits (check before writing)
| Field | Value |
|---|---|
| prompt | ≤ 20,000 characters, **English or Chinese only**; extra is truncated |
| duration | integer up to 30 s; smart duration available; input video + output ≤ 30 s |
| resolution | 480P / 720P / 1080P |
| ratio | adaptive, 16:9, 4:3, 1:1, 3:4, 9:16 (some endpoints also list 21:9) |
| prompt_extend | default true; set **false** for long, tightly specified prompts |
| media | reference_image ≤10; reference_video ≤5 (total ≤15 s); reference_audio ≤5 (total ≤15 s); file OR link, 1 |
| conflict | first_frame / last_frame can't be combined with reference_* / file / link |
| negatives | no separate negative field in 3.0: write negatives inside the prompt (2.7 has a field) |

Anything over 30 s needs two calls joined on a dust or smoke wipe (FX-25), or fewer shots. Say so in one line.

## C2. Prompt formula (block order)
```
[Overall description]
+ [Reference citation: Image N / Video N / Audio N]
+ [Shot N (start–end s): subject + scene + motion + camera/optics + effects]
+ [Dialogue: X says: "..."]
+ [Sound effects / music]
+ [Style / mood]
+ [Negative list]
```
Only include the blocks you need. Take the optics and effect phrasing from the **Prompt phrase**
fields in Parts A and B.

## C3. Block rules
- **Shots:** `Shot 1 [0-3s] …`, one format for the whole prompt. Segments run back to back with no gaps or overlaps, **2–5 s each**. Shorter segments blur and merge cuts.
- **Single take:** start with `Generate single shot. One continuous take.` and add `no cuts` to the negatives.
- **Transitions:** `hard cut` / `dissolve` at the end of a segment, or `seamlessly continue from the last frame of the previous segment` at the start of the next.
- **Camera:** plain words such as push in, pull out, pan right, orbit, handheld follow, dolly right. Optics: `24mm wide-angle, deep focus` or `85mm telephoto, shallow depth of field`. Slow motion: `high-speed photography, slow motion`.
- **References:** numbered in upload order; images, videos and audio are counted separately. A single asset can be "reference image"; with two or more, always use numbers.
- **Platform tokens:** if a tool binds assets with tokens (`<<<uuid>>>`, `@tag`), copy them character for character, never rename, unwrap or line-break them.
- **Dialogue:** `Character + speaking verb + colon + "line"`. Write `No dialogue.` when there's none.
- **Sound:** ambience is inferred from materials, action and weather. SFX go on their own line, optionally timecoded. Music: omit it, describe it, or write `No background music.`
- **Style:** art style + colour tone + mood, at the start or the end.
- **Negatives:** only things that must not appear. Don't pad, and don't restate positives.

## C4. Vocabulary
Light: daylight, moonlight, practical light, firelight, fluorescent, overcast, mixed. Quality: soft/hard, high/low contrast, side light, underlight, rim light, silhouette, low-key.
Shot size: extreme wide, wide, medium, medium close-up, close-up, extreme close-up, insert.
Composition: centred, symmetrical, left/right-weighted, frame-within-frame, over-the-shoulder.
Angle: low, high, aerial, eye level, Dutch. Movement: push in, pull out, pan, tilt, truck, follow, orbit, handheld, drone.
Special: tilt-shift, time-lapse, high-speed.

## C5. Anti-patterns
Real people's names; franchise, character or technique names; readable on-screen text; high-frequency
actions ("nods 3 times a second"); long choreography in one segment; segments under 2 s; percentages
and pseudo-precise measurements ("11% of frame"), which the model can't count, so use image language;
the same rule repeated across blocks; more than 3 background groups with micro-actions.

## C6. Continuity engineering (multi-shot)
1. **Single source of truth:** describe the world, scale and light once; shots describe only action and framing.
2. **END state** at the end of every shot: positions and open/closed states, plus who is in and out of frame. The next shot opens on exactly that state.
3. **State chain:** explicit progressions between shots (e.g. hatch closed → open from 14 s to the end).
4. **Axis and eyeline:** on a reverse angle, world-left = screen-right. A character looking at someone behind the camera looks into or just past the lens.
5. **Light and background:** a source behind the camera can't appear in the background; it lights the subject from the front.
6. **Visibility:** check that edges and parapets don't hide what you describe from that camera height.
7. **Counts and scale anchors:** fix exact counts and keep a human-scale anchor in every shot.
8. **Background extras:** at most 3 stations with one looping action each, the same people in the same places throughout.

## C7. Compression
Cut: percentage blocks, duplicated rules, summaries, repeated size descriptions, extra crowd groups, meta-instructions.
Keep: geometry and visibility, axis and eyeline, counts, END states, cut timings, practical light sources, asset tokens.
Target −30…−45% length. Below −50% precision drops.

## C8. Workflow
1. Pick the mode: t2v / first-frame / first+last / reference / edit / extend.
2. Check limits (C1) and shot count × segment length.
3. Block the camera (Part A), choose effects (Part B), build the skeleton (C2), fill it in (C3–C4).
4. Run continuity (C6) and the pre-flight checklist (C9).
5. Output: the prompt as one block + a JSON parameter set + short notes.

## C9. Pre-flight checklist
- [ ] duration ≤30 s; every segment 2–5 s; no gaps
- [ ] prompt in English or Chinese, ≤20,000 characters
- [ ] asset tokens intact; media order = reference numbering
- [ ] first/last frame not mixed with reference_*
- [ ] `prompt_extend: false` for long, tight prompts
- [ ] axis, eyeline and background checked per shot
- [ ] END state on every shot; the state chain is unbroken
- [ ] counts fixed; scale anchor in every shot
- [ ] negatives don't duplicate positives
- [ ] no real names, franchise names, readable text or percentages

## C10. Symptom → cause → fix
| Symptom | Cause | Fix |
|---|---|---|
| Solid object turns into water or smoke | liquid words repeated near it | describe it as "solid opaque metal, dry top edge"; add "waterfall" to the negatives |
| Background people vanish | camera too high or far | go lower and closer, ≤3 stations |
| Fewer characters than specified | long lens + shallow DOF + tight crop | go wider with moderate depth and state the count explicitly |
| Character turns around | head and gaze not locked | "head and eyes locked forward, never turns" + negative |
| Object resets between shots | no per-shot state | END state + state chain + negative |
| Assets not bound | token wrapper removed | restore the tokens exactly |
| Blurry cuts | segments under 2 s | regroup into 2–5 s |
| Pan instead of travel | only "pan" written | "dolly right, real lateral travel, not a stationary pan" |

## C11. Templates
**Single take**
```
Generate single shot. One continuous <N>-second take, no cuts. <ratio>.
<Overall>. <Refs: Image 1 defines …>. Camera: <one move, lens>. Effects: <FX phrases>, full strength from the first frame.
No dialogue. Sound: <…>. No background music.
Style and mood: <style, colour tone, mood>.
Negative list: <…>
```
**Multi-shot**
```
Generate multi-shot video. <N> seconds, <K> shots, hard cut between shots.
<Refs>. World: <single source of truth>. Scale: <anchor>. Light: <sources>.
Shot 1 [0-Xs] <size + lens + move + action + FX>. END: <world state>. Hard cut.
…
Audio: <…>. Negative list: <…>
```
**Extend**
```
Extend Video 1 forward: <action>, preserving <state, effect density, light>.
```
