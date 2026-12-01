# Poster Alive: the plan (desk version)

On the Content Desk a poster reel is made in two jobs, so the creator can see and change everything before any video is built:

1. **cut**: you cut the poster into pieces and write `plan.json`. The desk shows every piece and a live preview of every scene, and the creator edits words, picks how each piece enters and the voice.
2. **poster** with `usePlan`: you build the video from the plan exactly as he left it.

You never hand-write `scenes.js` in this flow. `auto.js` animates everything from the plan, and the desk preview runs the same `auto.js`, so what he sees is what gets built.

## plan.json

```json
{"version":1, "voice":16, "watermark":"", "accent":"#ffcf33", "bg":"radial-gradient(...)", "capBg":"#2a0b52", "navy":"#181314",
 "lexicon":{"whatsapp":"w ˈ ʌ t s æ p"}, "spoken":{"+6011":"plus six zero one one,"},
 "host":"runner", "decor":[{"piece":"temple","x":150,"y":1500,"s":3,"a":0.33}],
 "pieces":{"runner":{"x":52,"y":0,"w":90,"h":62,"url":"/_blob/<id>"}, "...":{}, "bubble":{...}, "star":{...}},
 "poster":{"url":"/_blob/<id>","w":596,"h":798},
 "scenes":[
  {"name":"hook","lead":0.5,"tail":0.3,"lines":[{"say":"Four things. One WhatsApp.","cap":"4 things. 1 WhatsApp."}],
   "items":[{"text":"4 THINGS","size":150,"color":"#ffcf33","line":0,"word":0,"x":540,"y":430,"enter":"slam"},
            {"piece":"wa","line":0,"word":3,"x":540,"y":835,"s":3.6,"enter":"pop"}]},
  {"name":"poster","kind":"poster","lines":[{"say":"Adam Runner. Happy holiday!"}],"glow":{"x":66,"y":754,"w":289,"h":44},"items":[]}]}
```

- **pieces**: every cut piece, with its box in ORIGINAL poster pixels (copy from `p/meta.json`) and, after upload, its `url`. Always include `bubble` and `star` (burst and sparkle decorations) when you made them.
- **items**: what appears in a scene. Use `piece` for a cut piece or `text` for big typeset words. Fields:
  - `line` and `word` set when it appears. The item enters on that word of that line, so every piece arrives as it is spoken. `delay` is optional and can be negative.
  - `x` and `y` are its centre on the 1080x1920 stage.
  - `s` is the scale: on-screen width = poster width × s.
  - `enter` is one of: drop, slam, left, right, rise, spin, pop, zoom, fade, wipe. Wipe reveals the piece word by word, which suits a phone number or tagline.
  - `box` (optional): "dark" puts a piece cut as a plain rectangle from a dark bar on a dark rounded box. "glass" gives text and icons a dark pill with an accent border.
  - `host` (optional, true): the logo stays in the top-left corner after its scene until the final poster.
- **Layout rules**:
  - Keep every item between y=220 and y=1400 (captions sit at about 1450-1560, and the app interface covers anything below 1600).
  - Keep 40 px side margins and nothing wider than 1000 px.
  - Never let two items overlap once settled. Use one `host` at most.
- **Words**: `say` is spoken (numbers and odd words spelled the way they sound) and `cap` is shown. Facts come only from the poster and the idea. Exact prices, dates and contact details. No invented claims.
- **The last scene** has `"kind":"poster"`, which brings the whole poster back. `glow` is an optional box in poster pixels to highlight, such as the phone or price.
- **Watermark**: add `"watermark":"@yourhandle"` only if the creator asks for it or the poster is his own.

## Cut job steps

1. Follow GUIDE.md steps 1-2 (upscale, grid, cut.py, check sheet.png). Also create `bubble` and `star` pieces.
2. Write plan.json without urls and run `python3 fromplan.py plan.json --local`. Then run `bash make.sh voice` and fix any "unsayable" words with `lexicon`/`spoken`.
3. Run `bash make.sh preview` and Read the sheets. Fix overlaps or anything outside the safe area in plan.json, then preview again.
4. Upload every `p/*.png` plus `p/poster.jpg` to the desk's asset store (Artifact publish with `asset:true` and `file_paths`, up to 25 per call). Put each returned url into `pieces[name].url` and `poster.url`.
5. Save the plan on the idea as `posterPlan`.

## Build job steps (poster + usePlan)

1. Download each piece url and the poster url into `dl/` (Artifact read, `path` = the asset id, `out_dir` = dl).
2. Run `python3 fromplan.py plan.json dl/`.
3. Lines that the creator edited carry `"edited":true`. Their `say` equals the caption, so respell numbers and odd words in `say` for the voice (for example "+6011" becomes "plus six zero one one"). Keep `cap` exactly as he typed it.
4. Run `bash make.sh voice` and fix any "unsayable" words. Then run `bash make.sh`, Read check.jpg and thumbnail.jpg, and fix only clear breakage.
