/* One object the scenes write to and the background canvas reads from. */
export const stage = {
  envelope: 0, // scroll progress 0–1 of each scene
  gallery: 0,
  camera: 0,
  shutter: 0, // driven by the click, 0–1
}
