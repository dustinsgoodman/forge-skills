---
name: forge-catchup-video
description: "Catch the user up like forge-catchup, with a short subtitled video of slides for what happened, including where each task and PR stands, and the waiting calls as text under it. Use for /forge-catchup-video or /forge catchup video."
disable-model-invocation: true
---

# Catchup video

Follow [`forge-catchup`](../forge-catchup/SKILL.md), but show what happened in a short subtitled video instead of its summary and visuals. Its window starts at the last message the user wrote before `/forge-catchup-video`, not before any earlier catchup. Gather the tasks and PRs exactly as forge-catchup says, read-only. Writing and rendering the video, outside the repo, is the one exception to its read-only rule. The reply is forge-catchup's opening sentence, the embedded video, one line naming any work left that you can do yourself, and the action items. When the video shows a call's options, call each option by the name the video gives it.

## Tools

The render needs `ffmpeg`, `ffprobe`, and a headless Chrome or Chromium (Playwright's `chrome-headless-shell` counts) for HTML slides. Check them first. If one is missing, say so in one line, naming the tool, and give forge-catchup's full reply instead. If the render or its check fails, say so in one line and give only the calls.

## Slides

Use the screenshots, recordings, diffs, and data the work produced, not the chat's prose about them. Before you draw, write the one sentence the user should leave with and one line per slide. Drop each slide that does not change what the user knows. Use at most 10 slides, and fewer is better. Neither note goes in the reply.

Each slide makes one point. Build the slides on one picture and change it from slide to slide, rather than cut to an unrelated one. A color or shape means the same thing on every slide. Show the work in pictures, such as how a system works, a PR set with each PR's state, a task's path through its statuses, a before and after of a fix, or options side by side. Point at what changed with arrows, highlights, and motion. A slide is never a bullet list, a status list, a table, or boxes with nothing connecting them.

Keep text to the minimum. Put each label on the thing it names, in plain words a person would say, not tags like "Tests: pass". Never caption what a picture shows, and never give a fact twice, across slides or in the text under them.

Show what came of each thing the user asked for, and whether it is done, still running, failed, or not checked. Never show something done that still waits on the user. Show where each task and PR stands when it changed, such as merged, waiting on review, or deployed. Show any bug found and fixed on the way. If a visible change has no screenshot, say so on its slide and name what changed on screen. Draw only from facts you have. Never invent a number, and never draw a screen you did not capture.

Write each slide as a 1280 by 720 HTML file: the slide on top, and a 100-pixel subtitle strip at the bottom of every slide. Embed screenshots with absolute `file://` paths.

## Subtitles

Give each slide one short subtitle line, about ten words, that says its point the way you would tell the user, from only what that slide shows. Say what the picture means rather than read out its labels. Put the subtitle in the strip below the slide, the same height on every slide and empty except for the subtitle, so it never covers the slide. Set it small, but readable when the video plays at chat size: about 28 pixels.

## Render

Render one silent landscape mp4 with motion between slides. Every frame is the slide itself, edge to edge, above its subtitle strip. Make the frames from the slides, never by recording a screen, and burn each subtitle into its slide's frames so it stays on screen for the slide's whole hold. The hold is the time a slide is fully on screen, not counting the motion into or out of it. Hold each slide long enough to read the words it adds, at least one second for each three words, and never under one second. A slide adds its subtitle and each word that was not on the slide before it, including a label it changes. The first slide adds all its words. Words inside a screenshot do not count.

Write a TSV with one line per slide, `<slide .html or image path><TAB><hold seconds>`, and run:

```bash
bash <this skill's dir>/scripts/render-slides.sh <slides.tsv> <out.mp4>
```

It crossfades the slides, writes the mp4, and measures each slide's hold by matching every frame of its lossless master against the slide, not with a still-frame detector. It prints one row per slide (`wanted_s`, `measured_s`, `match` or `MISMATCH`) and exits 2 on any mismatch. Write the mp4 outside the repo: in a cloud run, under `/opt/cursor/artifacts/` so it shows in chat; locally, in a temp folder.

Before you embed the video, check the rendered file. Extract one frame from the middle of each slide's hold (`ffmpeg -ss <t> -i <out.mp4> -frames:v 1 -vf scale=640:-1 <frame.png>`) and look at it at that chat size: its subtitle is readable and covers nothing. Count the words each slide adds against its measured hold. Fix any slide you cannot read in that time or any `MISMATCH`, render again, and check again.
