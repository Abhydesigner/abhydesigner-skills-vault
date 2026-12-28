---
name: universal-camera-angles
description: |
  Re-shoot any existing clip from a new camera angle or camera move with Seedance 2.5 — the same moment and the same action, seen from a new viewpoint — using universal prompts that need no previz or 3D guide. Covers 25 named moves (tilt, pan, dolly in/out, truck, tracking in/follow, sideways, handheld, boom, arc, drone, crane, static, whip pan, roll, low/high/Dutch angle, bird's-eye, worm's-eye, zoom in/out, floating, combination) for any footage: interviews, podcasts, presenters, products, dance, sports, car races. Triggers: "new angles for this video", "re-angle this clip", "camera moves from one take", "orbit / drone / dolly this shot", "multicam from a single camera".
---

# Universal Camera Angles (one take → any camera move)

Re-photograph an existing clip as if a second camera had filmed the same moment. The action stays frame-for-frame; only the camera changes. Works on any footage because the prompt describes the move physically instead of relying on a previz.

## Inputs
- The source clip (required). One continuous take, 4–15 s works best.
- Which moves / how many angles, and which time ranges of the clip (default: full length).
- Optional: a face crop of each person (identity), room/location photos (for sides the original camera never saw), a pinned start frame, a camera guide video, a delivery aspect (16:9 or 9:16).

## Workflow
1. **Inspect the clip.** Probe duration, fps, resolution. Run scene detection (`ffmpeg -i in.mp4 -filter:v "select='gt(scene,0.3)',showinfo" -f null -`). If there are cuts, split into single shots and re-angle each shot separately — a video reference carries its cuts into the result.
2. **Cut the ranges.** Trim each requested range with re-encode (`ffmpeg -ss A -i in.mp4 -t D -c:v libx264 -crf 16 -c:a aac out.mp4`). Seedance needs ≥4 s: pad shorter ranges with a held last frame + silence (`tpad=stop_mode=clone`, `apad`) and trim the output back afterwards. Never strip the source audio.
3. **Describe the scene once.** Note subjects, wardrobe/livery, who is where (their left/right), what is behind/left/right of them, the eyeline target, and second-by-second actions. Use it to write the room/geometry line so new viewpoints show the correct walls/background.
4. **Pick the moves.** For multi-person interviews give every cut a balanced set, e.g. one shot on person A, one on person B, one creative hook, one safe shot (over-the-shoulder, close-ups, ultra close-ups and moves are the most useful coverage).
5. **Assemble each prompt** = LOCK + scene/geometry line + one CAMERA block (from the library below) + GUARDRAILS. Add frame/second beats for gestures when timing matters.
6. **Submit** with `seedance_2_5`, `mode: omni_reference`, `@Video1` = the clip, optional `@Image1..` refs, `duration` = clip length (strict), `resolution: 1080p`, `generate_audio: true`, aspect = source or 9:16 for vertical (the model renders the portrait field natively — never crop old outputs). Batch up to 10 requests per call; use count 1–4 for takes of the same prompt.
7. **QA side by side** before delivering: build `[original | new]` hstack previews and check (a) the angle really changed, (b) the person does not look into the new lens, (c) gestures/mouth match in timing, (d) the room is consistent from the new viewpoint, (e) the move lands on time. Report honestly what passed and what did not.
8. **Deliver**: trim to edit length if needed, name files `NN_Move_name.mp4`, include a CSV of cue → job ID → resolution/fps/duration, zip.

## Rules that make it work (learned in production)
- **Name the shot physically** ("a worm's-eye camera bolted to the table, pointing up") — bare degrees get ignored.
- **Eyeline lock is essential.** Say who they talk to and that this camera is an invisible second camera beside the original one; otherwise the model turns the new lens into the interviewer.
- **Finish the move early, then hold** (land in ~1–1.4 s). Clean cut points, less drift.
- **Omni reference changes the angle reliably; edit mode** (`video_edit`) locks performance better but often keeps the original framing — use it only when performance fidelity matters more than a big angle change.
- **A pinned start frame can freeze the camera.** If a pinned first frame is required and the move matters, also provide a camera guide that actually moves, or drop the pin and use the still as a grade reference only.
- **Landscape start frames into 9:16** force a recomposition of frame 0 — check the opening.
- **Locked cameras (static, worm's-eye) can still drift** — state "zero pan/tilt/zoom/sway on every frame, only the subject moves".
- **Matched pairs** (zoom in → zoom out): render the first, extract its landing frame, pin it as the start of the second.
- Fisheye: ask for "full rectangular frame, no black circle".

## Prompt library
See `references/camera_moves.md` for the LOCK, GUARDRAILS and all 25 CAMERA blocks plus two combo moves. Use them verbatim and change only the subject/geometry line.
