# Paste a story and render an animated video

This repository now has a GitHub Actions workflow that accepts a story directly in the GitHub UI.

## One-time setup

1. Open **Settings → Secrets and variables → Actions → New repository secret**.
2. Name the secret exactly `GEMINI_API_KEY`.
3. Paste a Google Gemini API key as its value and save it. Do not put the key in a workflow file or in the story text.

The workflow uses Gemini 2.5 Flash to turn the story into a constrained storyboard JSON. It does **not** generate or execute source code from the AI response; the renderer only accepts a small, validated set of visual objects and motions.

## Make a video

1. Open the repository's **Actions** tab.
2. Select **Story to Animated Video**.
3. Click **Run workflow**.
4. Paste the story (Hindi or English) in the Story field.
5. Choose a visual style, or leave it on Auto.
6. Choose the approximate seconds per scene and start the workflow.
7. When it finishes, open the run and download the **story-video** artifact. It contains `story-video.mp4` and `storyboard.json`.

The story can contain up to 18,000 characters. The generated short contains 4–12 scenes. The output is a silent 1080×1350 MP4; this first version creates animated 2D vector-like scenes using the story's key objects, not photorealistic AI video. Very detailed stories may be simplified, and visual accuracy depends on the storyboard returned by Gemini. The original 39 style demonstrations and their source files are kept intact.
