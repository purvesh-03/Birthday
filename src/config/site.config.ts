/* Everything you might want to change lives in this file. Paths are relative to public/. */

export type Photo = { file: string; alt: string; caption: string }
export type Category = { id: string; title: string; photos: Photo[] }

export const site = {
  fatherName: '', // optional, e.g. 'Rajesh' — shown in the letter greeting
  signature: 'With love, Purvesh.',

  intro: 'Some stories are best told through photographs.',
  scrollHint: 'Scroll to open your surprise.',
  envelopeText: 'For Dad, with love.',
  letter: [
    'You have spent your life waiting patiently for the right light.',
    'So this time, we made something for you to look at.',
    'Open it slowly.',
  ],

  /* Prints that come out of the envelope (up to 5 are used). */
  envelopePhotos: [
    { file: 'assets/memories/print-01.webp', alt: 'A man in a cream hat adjusting a cinema camera with a microphone' },
    { file: 'assets/memories/print-02.webp', alt: 'A man in sunglasses and a green jacket looking at his phone outdoors' },
    { file: 'assets/memories/print-03.webp', alt: 'A man in a brown hat setting up a cinema camera on a tripod' },
    { file: 'assets/memories/print-04.webp', alt: 'A man in an olive padded jacket looking over his shoulder' },
  ],

  gallery: {
    heading: 'Through Your Eyes',
    text: 'You taught us that beauty exists everywhere, if only we take the time to look.',
    /* Set to false to hide the empty mounts (and categories with no photos yet) before sharing. */
    showEmptySlots: true,
    /* Reorder, rename, add or remove categories and photos freely.
       A photo whose file is not there yet shows as an empty mount naming the file. */
    categories: [
      { id: 'birds', title: 'Birds', photos: [
        { file: 'assets/wildlife/bird-01.webp', alt: 'Painted storks and spoonbills wading in blue water', caption: 'Company on the water' },
      ] },
      { id: 'wildlife', title: 'Wildlife', photos: [
        { file: 'assets/wildlife/wildlife-01.webp', alt: 'A tiger resting in water, looking past the camera', caption: 'Cool water, calm eyes' },
        { file: 'assets/wildlife/wildlife-02.webp', alt: 'Two tigers lying side by side among dry leaves and bamboo', caption: 'Side by side' },
      ] },
      { id: 'landscapes', title: 'Landscapes', photos: [
        { file: 'assets/wildlife/landscape-01.webp', alt: 'A hill in blue morning haze behind a young tree', caption: 'Before the mist lifts' },
      ] },
      { id: 'family', title: 'Family memories', photos: [
        { file: 'assets/memories/family-01.webp', alt: 'An illustration of a family of three behind a table with a cake and lamps', caption: 'Together at home' },
        { file: 'assets/memories/family-02.webp', alt: 'A man in a camouflage jacket carrying a long-lens camera on his shoulder', caption: 'Ready for the next frame' },
      ] },
    ] as Category[],
  },

  camera: {
    line: 'Some moments deserve to be captured forever.',
    prompt: 'Capture one more memory.',
    frameCount: 120,
    framePath: 'assets/camera/frames/frame_{n}.webp', // {n} = 0001, 0002 …
    mobileFramePath: 'assets/camera/frames-mobile/frame_{n}.webp', // set to '' to use the full frames on phones
    /* Which frames belong to what. In the supplied footage the shutter closes on 92–97, then it is black. */
    lastScrollFrame: 91,
    shutterEndFrame: 98,
    /* Centre of the lens inside the last scroll frame, as a fraction of width / height. */
    lensPoint: { x: 0.498, y: 0.505 },
    frameSize: { width: 1920, height: 1080 },
    mobileFrameSize: { width: 648, height: 858 },
    mobileCropLeft: 552, // where the phone crop starts in the full frame
    mobileCropWidth: 816,
  },

  birthday: {
    heading: ['Happy Birthday', 'Dad'],
    message:
      'Behind every beautiful photograph is someone who sees the world differently. Thank you for teaching me to appreciate the little things, explore the extraordinary, and capture memories that last forever.',
    closing: 'Today, the spotlight belongs to the man behind the lens.',
    background: 'assets/forest/clearing.webp',
  },

  /* Sounds are generated in the browser. To use your own recordings, put them in
     public/assets/audio/ with these names; they are picked up automatically. */
  sounds: {
    ambience: 'assets/audio/forest.mp3',
    shutter: 'assets/audio/shutter.mp3',
    paper: 'assets/audio/paper.mp3',
    volume: 0.6,
  },

  animation: {
    envelopeScroll: 4.2, // screens of scrolling to open the envelope
    cameraScroll: 3.4, // screens of scrolling to reach the lens
    scrub: 0.8, // smoothing, in seconds
    lenisLerp: 0.09,
    shutterSeconds: 0.9,
    envelopeFrames: 22, // camera frame reached when the envelope is open
    galleryFrames: 34, // camera frame reached at the end of the gallery
  },
}
