---
name: xray-vfx-shot
title: X-ray VFX Shot
description: Adds a tracked 3D X-ray effect (skeleton, contents of a carried bag, depth-ordered glitch reveal) to your video in Blender and After Effects; bring the video and the time ranges.
---

`/xray-vfx-shot` turns a video of one person into an X-ray shot: a 3D skeleton tracked to
the body, the contents of a carried object, the surroundings as a depth relief, and a
reveal that travels away from the camera inside the time ranges the user gives.

This process runs on the user's computer. You need a shell on the same computer as
Blender and After Effects; `sandbox_exec` cannot run desktop apps. Without such a shell,
say so and stop. When Blender or After Effects is not reachable, resolve `/use-blender`
and `/use-after-effects` with `get_preset_instructions` and follow them first.

## Inputs

- The video. Required; ask for it. A bare `/xray-vfx-shot` asks for the video and the ranges.
- The time ranges when the effect is on. Required; ask, do not choose them.
- Look references. Optional; default is dark navy film with pale blue-white bones.
- What a carried object contains. Ask when a bag or case is visible; do not guess.

## Steps

1. Probe the video (size, frame rate, frame count) and extract frames. Convert each range
   to frames: start inclusive, end exclusive.
2. Masks. Run a video segmentation model (SAM 2 video predictor) from points on one frame
   where the subject is sharp and unoccluded: one object for the person, one per carried
   object. Propagate forward and backward. Look at a contact sheet; add points and rerun
   when a mask leaks.
3. Pose. Run MediaPipe Pose (heavy) and Holistic (hands, face) on every frame. Once most
   of the body is out of frame, drop the detections and continue the last image-space
   velocity: a frozen skeleton is visible at once.
4. Depth. Use a video depth model (Video Depth Anything); per-frame depth flickers and
   makes the reveal shake. The Small model is Apache-2.0, Base and Large are
   CC-BY-NC-4.0: use Small unless the user confirms non-commercial use. This is a GPU
   step: run it on Higgsfield GPU when `gpu_` tools are in your tool list, otherwise
   locally, or ask the user where to run it. Fit one scale for the whole clip so the
   person sits at the distance found in step 5, and clamp the far plane.
5. Blender. Camera at the origin (35 mm lens on a 36 mm sensor when the lens is unknown),
   everything in camera space, one scene frame per video frame.
   - Skeleton: rigid bone segments keyed per frame from the pose. Root distance by
     fitting the metric pose joints to the image joints; limbs stretched between joints;
     spine segments interpolated between pelvis, ribcage and skull; skull fitted to the
     face landmarks. Use bone meshes with a licence that allows the use (BodyParts3D is
     CC BY-SA 2.1 JP) and keep the credit.
   - Carried object: hang it from the hand toward its mask centroid, turn and scale it to
     the mask width, add the contents as separate objects that lag behind acceleration.
   - Surroundings: displace a grid by the depth sequence with Geometry Nodes and delete
     faces that bridge a jump in depth.
   - Material: transparent plus emission weighted by (1 - |N·V|)^p, plus volume emission
     for solid parts. Render each collection as its own pass: 16-bit, linear, motion blur.
     The renders are the second GPU step: the rule of step 4 applies (Higgsfield GPU when
     `gpu_` tools are in your tool list).
   - Track scene points with the movie clip tracker for the HUD. In background mode set
     the clip editor's `clip_user.frame_current` before `detect_features`; otherwise the
     features are detected on the first frame.
6. Convert each pass with `1 - exp(-k * density)` so the passes combine in Screen mode.
7. After Effects. Turn colour management off (`app.project.workingSpace = ""`) before
   importing; otherwise the untouched parts of the video come out darker. Build:
   structure from the video (difference of a small and a large blur), body fill and rim
   from the person mask, the skeleton pass matted by the person and object masks grown
   about 10 px (bones must not leave the body), the object pass matted by its mask, a
   three-tone film look, glow and grain.
8. Reveal. The matte is a hard threshold on normalised log depth, with the person and
   each object flattened to their median depth. In each range: jump to the subject on the
   first frame, sweep to the far plane in about 2 s in steps of 12 per second, collapse
   over the last 10 frames. No opacity fades, only 0/100 switches. Glitch elements
   (displaced slices, pixel stretch from the subject, flat blocks, tiles) start and end
   inside the range.
9. HUD from data only: markers on pose joints with distances from the solve, boxes from
   the masks, tracker points. Do not invent measurements.
10. Verify before showing a result: per-frame mean absolute difference between the
    render and the source. The frames above codec noise must be exactly the requested
    ranges. Fix and render again until they are.
11. Deliver H.264 at the source size and frame rate. Keep the source audio; when you
    level sound, use a static gain and a limiter, because dynamic loudness
    normalisation lifts the quiet parts.

## Stop and ask

- Before using a non-commercial model or spending on a GPU.
- Before adding what was not requested (sound design, titles, an intro).
- Send a preview after steps 2, 5 and 8, and wait when the user asked to approve them.
