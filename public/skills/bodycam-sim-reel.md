---
name: bodycam-sim-reel
title: Bodycam Simulation Reel
description: Builds a short photoreal film of physical simulations shot like body-camera footage, with speed ramps locked to an original soundtrack; bring the concept and the references.
---

`/bodycam-sim-reel` makes a short film (default 20 s, 1920x1080, 30 fps) of several physical
simulations in one location, filmed like night-time body-camera footage, cut as a velocity edit
on the beat, with a soundtrack made for it. The work is split between several agents in Blender.

This process runs on the user's computer. You need a shell on the same computer as Blender 4.5
LTS and the ability to start sub-agents; `sandbox_exec` cannot run Blender. Without such a shell,
say so and stop. When Blender is not reachable, resolve `/use-blender` with
`get_preset_instructions` and follow it first.

## Inputs

- The concept: the location and what each simulation is. Required; ask. A bare
  `/bodycam-sim-reel` asks for it and offers the default: five simulations (a ball through a
  mirror, a sand block, a ball into liquid metal, inflating foil, a smoke canister) in an
  underground car park at night.
- Length and the music style (a tempo, or reference artists and tracks). Ask.
- Look references (links or images). Optional.
- Defaults: no text, no logos, no chromatic aberration, monochrome palette.

## Steps

1. Lock the edit before anything else: shots, frame ranges and one accent frame per shot on the
   beat grid. At 30 fps pick a tempo with a whole number of frames per beat (150 BPM = 12,
   112.5 BPM = 16). Frames never move later; a new tempo must keep cuts on kicks and impacts on
   beats.
2. Write one shared brief: film spec, the edit table, units (metres, Z up, floor at z = 0),
   camera rules, quality bar (real scale and speeds, bevelled edges, wear, no interpenetration or
   jitter) and machine etiquette (headless Blender, thread and memory limits, one folder per
   agent, every resolution behind one switch: draft or final). Then one short brief per agent:
   director, environment, one per simulation, look, audio. Start the agents.
3. Shared kit, imported by every agent:
   - environment builder for the location;
   - time warp: speed keys over output seconds plus an anchor that pins the accent frame to the
     impact time in the bake; render fractional scene frames, shutter set from the speed;
   - body-camera rig: 18 mm equisolid fisheye, path through keys, walking bob, shake that slows
     in slow motion, whips on cuts, a small jolt on accents, a flashlight that lags. Keep the
     hand-held motion low; strong shake reads as amateur.
4. Each shot is a velocity edit: fast approach, accent on its frame, extreme slow motion, ramp
   up, whip out. Caches must evaluate between frames. Bake Mantaflow liquid and smoke through
   the ramp (keyframe the domain time scale with the speed curve). Avoid pure mirror chrome as
   the hero surface: under a harsh grade it reads as black.
5. Draft and preview on the user's computer. Final bakes and final frames (1920x1080, 128
   samples, linear EXR) are GPU steps: run them on Higgsfield GPU when `gpu_` tools are in your
   tool list, otherwise ask the user where to run them.
6. Review without watching: contact sheets through the final grade; check from the baked data
   that each contact happens on its accent frame; lens clearance of at least 0.3 m in every
   frame; sub-frame interpolation; no missing frames and no non-finite pixels.
7. Look: a small-sensor camera pipeline on the EXR frames, in this order: auto-exposure with
   inertia measured across the whole film, rolling shutter, optics (glare, softness, vignette),
   sensor noise and clipping, processing (white balance, noise reduction, tone curve,
   sharpening), a real H.264 round trip. Identical operators for R, G and B.
8. Sound: synthesise the music; measure references for tempo, key, loudness and balance and
   never sample them. Foley only from real recordings whose licence allows the use (CC0), with
   credits. Dense groove while the picture is fast, sparse in slow motion, impacts out of a short
   silence. Every picture cue must have an onset within one frame.
9. Assemble, mux and deliver H.264 with AAC at the film's size and frame rate.

## Stop and ask

- Before spending on a GPU and before every final re-bake.
- When the concept, the length or the music style is missing.
- Send graded preview sheets after the drafts and the first full cut, and wait when the user
  asked to approve them.
