# Through Your Lens

A scroll-driven birthday film for Dad: forest envelope, photo exhibition, a walk into the lens, and the birthday reveal.

## Run it on your computer
Needs Node 20 or newer.

    npm install
    npm run dev        # open the address it prints
    npm run build      # production build in dist/
    npm run preview    # check that build

## Deploy on Vercel
1. Push this folder to a GitHub repository (a private one is fine).
2. On vercel.com choose **Add New > Project** and import it.
3. The settings are picked up from `vercel.json`. Press **Deploy**.

Or from this folder: `npx vercel --prod`.
Anyone with the link can see a Vercel site. The page asks search engines not to index it.

## Photographs and sounds
The gallery pictures are in `public/assets/wildlife/` and `public/assets/memories/family-*.webp`.
Swap in larger originals under the same names for a sharper result.
Optional sounds go in `public/assets/audio/` as `forest.mp3`, `shutter.mp3` and `paper.mp3`.

## Replace or add photographs
Everything is listed in `src/config/site.config.ts`.
- Save the picture with one of the names above, or add your own entry: `{ file, alt, caption }`.
- WebP or AVIF, about 2000 px on the long side, keeps it quick. Exporting a smaller copy does not alter your original.
- Photos are always shown whole, with no cropping or filters, in the gallery.
- Family pictures go in `memories/`. The prints in the envelope are `envelopePhotos`.
- The four envelope prints are `memories/print-01.webp` to `print-04.webp`.
- If you add or remove files while `npm run dev` is running, refresh the page.

## Camera frames
- Full frames: `public/assets/camera/frames/frame_0001.webp`, `frame_0002.webp`, and so on.
- Set `frameCount`, `lastScrollFrame` (where scrolling stops), `shutterEndFrame` and `lensPoint` in the config.
- Phone versions are in `camera/frames-mobile/`. Rebuild them with `npm run mobile-frames` (needs Python and Pillow),
  or set `mobileFramePath: ''`.
- In your footage the shutter closes on frames 92-97. Frames 99-120 are black and are never downloaded.

## Edit the words
`site.config.ts` holds the letter, `fatherName`, `signature`, the birthday message and the closing line.

## Forest art
`forest/clearing.webp` (the birthday background) is a painted placeholder made for this project.
Replace it with a real forest photo of his under the same name.

## Accessibility and fallbacks
Keyboard: Tab to the envelope seal or the lens and press Enter; Escape leaves the birthday screen.
With "reduce motion" on, the same story appears as a still, scrollable page. Sound is off until switched on.
