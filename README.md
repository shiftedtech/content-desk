# Content Desk: an AI reel studio you run from one page

A small system for faceless short-video creators. You drop in an idea, a link, photos, clips, a voice note or a finished poster. An AI agent turns it into a reel idea with a storyboard you can watch and edit. Then it renders the 1080x1920 video (narration, captions, sound effects and music) and, when you press Post, publishes it to Instagram, Facebook, YouTube Shorts and TikTok.

Everything that renders runs free and offline: Kokoro text-to-speech, Playwright + Chromium for frames, ffmpeg for video, OpenCV and Real-ESRGAN for cut-outs and upscaling.

This repo shares the **machinery only**. No content, no channel style, no accounts and no keys. Bring your own ideas, voice and look.

## What it can make

| Button on the desk | What comes out |
|---|---|
| **Find / Develop** | One strong reel idea from your input (or from the last 72 hours of news if the input is empty): hook, angle, story, caption, hashtags. The desk draws the storyboard scenes so you see the reel as pictures before anything is built. |
| **Approve** | A storyboard reel: kinetic text, your photos and clips placed in scenes, an optional avatar, AI narration or your own voice note. |
| **Bring poster alive** | A flat poster or flyer cut into pieces (logo, title, price, photo, contact bar). You get a "Poster Studio" to pick how each piece enters and what the voice says, then it builds a story reel. |
| **Comic reel** | A person cut out of a photo, redrawn as a flat-colour comic sticker, put onto a comic version of another photo, and animated with speech bubbles and props. |
| **Post** | Uploads the finished reel to the platforms you tick. |

## How it fits together

```
 Content Desk page (desk/index.html)
   │  you press a button → writes a job to the page's database → fires a scheduled AI agent
   ▼
 Desk agent (agent/desk-agent-prompt.md)
   │  reads the job, downloads the kit files from the page, builds in a cloud sandbox
   ▼
 Kits: desk/engine (storyboard reels) · desk/poster (Poster Alive) · desk/comic (Photo Comic)
   │  render reel.mp4 + thumbnail.jpg → uploaded back to the page → job marked done
   ▼
 Post: social connectors (Composio for IG/FB/YouTube, Higgsfield for TikTok), only when you press Post
```

## What is where

| Folder | What it holds |
|---|---|
| `desk/index.html` | The desk page: Ideas, Building and Post tabs, storyboard editor, voice picker, Poster Studio. |
| `desk/video.html`, `desk/scenes.js` | Storyboard renderer: every scene type, kinetic text, avatar placement, thumbnail. |
| `desk/engine/` | Storyboard build: `make.sh`, `render.js`, `build_audio.py`, `prep_inputs.py`, `prep_media.py`; `look.py` and `transcribe.py` read photos, clips and voice notes (offline speech-to-text). |
| `desk/poster/` | Poster Alive kit. Start with `GUIDE.md` (cutting) and `PLAN.md` (the plan format the desk edits). `example/` is a fictional promo showing the animation patterns. |
| `desk/comic/` | Photo Comic kit. Start with `SKILL.md`. |
| `desk/av/` | Empty: put your own avatar pose PNGs here (`README.md` lists the pose names the scenes use). |
| `desk/voices/` | Short samples of the Kokoro voices offered in the voice picker. |
| `agent/desk-agent-prompt.md` | The agent's full instructions, as a template with `<PLACEHOLDERS>`. |

## Build your own

You need a Claude plan with artifacts, scheduled tasks and connectors (the desk was built on Claude), or you can adapt the agent prompt to any agent that can run a Linux sandbox.

1. **Publish the desk.** Publish `desk/index.html` as an artifact with the database, assets, downloads and user capabilities, plus the scheduled-task (fire trigger) connection. Publish every other file under `desk/` alongside it at the same paths, because the agent downloads the kits from the page.
2. **Create the scheduled task.** Use the text of `agent/desk-agent-prompt.md` after filling in every `<PLACEHOLDER>`: your desk's artifact URL, your channel description, your handle, and your social account IDs. Put its task ID into `desk/index.html` where it says `trig_YOUR_SCHEDULED_TASK_ID`, then republish.
3. **Add your look.** Put your own avatar poses in `desk/av/` (or set `"avatar": false`), and change the channel name, handle and colours in `desk/index.html` and `desk/scenes.js` (search for `My Channel` and `@yourhandle`).
4. **Connect posting (optional).** Connect Instagram, Facebook and YouTube through Composio, and TikTok through Higgsfield. The agent posts only when you press Post.
5. **Try it.** Type an idea on the desk and press the button. The first build downloads the Kokoro voice and upscaling models, so it takes a few minutes longer.

## Notes

- No API keys, passwords or tokens are stored in any file. All accounts connect through the platform's own connectors and stay with whoever runs the desk.
- The voices are Kokoro (Apache-2.0); fonts are Montserrat, Inter and Bangers via @fontsource (OFL).
- The narration is a free AI voice. Always play a reel once with sound before posting.
