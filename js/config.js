/*
 * Birthday page settings.
 * Edit this file, then refresh the browser. The pages read everything from here.
 *
 * Photos — up to limits.photos (15)
 *   Put a file path in `src`, or turn on gallery.discover and drop numbered files:
 *   media/photos/01.jpg … media/photos/15.jpg
 *   png, jpeg, webp, and gif work too. Add the extension to gallery.photoExtensions,
 *   or set `src` yourself: "media/photos/04.png"
 *
 * Videos — up to limits.videos (5)
 *   media/videos/01.mp4 … media/videos/05.mp4
 *   Use MP4 (H.264) so phones can play it. webm also works.
 *   `poster` is the still image shown before play. It can be any photo path.
 *
 * Leave `src` as "" to hide a slot. The person opening the page never sees empty slots.
 * While you are arranging things, open the site with ?edit=1 to preview every slot.
 * Set `enabled: false` on an entry to skip it without deleting the text.
 *
 * Paths are relative and have no leading slash, so the site works on GitHub project pages.
 * {name} in any text is replaced with recipient.name.
 */

window.SITE_CONFIG = {
  lang: "en",

  recipient: {
    name: "Babula",
  },

  limits: {
    photos: 15,
    videos: 5,
  },

  landing: {
    eyebrow: "For {name}",
    title: "Happy Birthday",
    greeting: "Hey, you know what? You're the most adorable human I ever met.",
    button: "Apli Duniya (Please click)",
    floating: ["💖", "✨", "🌸", "💫", "💕"],
  },

  wishes: {
    eyebrow: "A few words",
    heading: "Happy Birthday {name}",
    lead: "Take them one at a time.",
    nextButton: "Click here",
    doneButton: "Enter our memories",
    backLabel: "Back",
    counter: "{current} of {total}",
    items: [
      {
        emoji: "🌟",
        text: "You're such a kind and wonderful person, and I feel lucky to share such a good bond with you.",
        image: "media/wishes/01.gif",
        imageAlt: "Animated white kitten. The caption reads: just waitin' for my pookie.",
      },
      {
        emoji: "💗",
        text: "May your day be filled with love, laughter, and endless joy.",
        image: "media/wishes/02.gif",
        imageAlt: "Animated kitten face being squished. The caption reads: socute.",
      },
      {
        emoji: "💕",
        text: "Wishing you success, happiness, and everything your heart desires.",
        image: "media/wishes/01.gif",
        imageAlt: "Animated white kitten. The caption reads: just waitin' for my pookie.",
      },
      {
        emoji: "🥳",
        text: "Stay the amazing girl you are — always spreading positivity around. Have the happiest year ahead.",
        image: "media/wishes/02.gif",
        imageAlt: "Animated kitten face being squished. The caption reads: socute.",
      },
    ],
  },

  gallery: {
    eyebrow: "The album",
    heading: "Our Beautiful Moments Together",
    intro: "Every moment spent with you has been magical. Let's cherish these precious memories.",
    photosHeading: "Photos",
    videosHeading: "Videos",
    backLabel: "Back to wishes",
    photosDir: "media/photos",
    videosDir: "media/videos",
    // Set to true to pick up numbered files whose `src` is still empty.
    // Empty numbers are looked up one extension at a time.
    discover: false,
    showEmptySlots: false,
    photoExtensions: ["jpg", "jpeg", "png", "webp", "gif"],
    videoExtensions: ["mp4", "webm"],
    photos: [
      {
        src: "media/photos/1.jpg",
        alt: "Photo 1",
        title: "Aapli Pahili Bheet",
        caption: "Navratra cha 1st day, 2 cup chaha ankhi apan. I love you baby.",
      },
      {
        src: "media/photos/2.jpg",
        alt: "Photo 2",
        title: "Dusherra Cha Divas",
        caption: "Kurta madhe pahilenda pahila. Kay disat hoti babuli tu. Ekdum Muwwaaahhh.",
      },
      {
        src: "media/photos/3.jpg",
        alt: "Photo 3",
        title: "Lapun Chupun Symbiosis javad",
        caption: "Asa vatey ki aata pan tula ghatta pakdun basava. Kuthech nahi jau dyava. Majhi baby, shona, babula.",
      },
      { src: "media/photos/4.jpg", alt: "Photo 4", title: "Twinning", caption: "Diwali madhe outfit pan same ghetla te pan itka sunder. Amchya Jodi la konachi nazar na lagu de re bappa." },
      { src: "media/photos/5.jpg", alt: "Photo 5", title: "Pahili Date", caption: "Aathvan aahe kay apli pahili date. Mala tr khub chaan paiki aathvan aahe. Majha gulugulu babulu. Tumhaare Sang Awaargi Bhi Awaargi Bhi Deti Hai Jaise Sukoon " },
      { src: "media/photos/6.jpg", alt: "Photo 6", title: "Takkate rehte tujhko", caption: "Shyaam a savere. Majhi cutie baby." },
      { src: "media/photos/7.jpg", alt: "Photo 7", title: "Redbull Masti", caption: "Majha bachula" },
      { src: "media/photos/8.jpg", alt: "Photo 8", title: "Theobroma", caption: "Peach ice tea ankhi blueberry cheese cake with my cake." },
      { src: "media/photos/9.jpg", alt: "Photo 9", title: "Majhi", caption: "Thank you baby majha life madhe yaa sathi." },
      { src: "media/photos/10.jpg", alt: "Photo 10", title: "Shopping", caption: "Apla udaipur shopping spree. Tu mera hoo gaya itna hi kafi hai..." },
      { src: "media/photos/11.jpg", alt: "Photo 11", title: "Pahili trip", caption: "Majha dodya madhe aahe purna trip che memories. Khub majedar trip. Cheers to aple ankhi yenare endless trips sathi..." },
      { src: "media/photos/12.jpg", alt: "Photo 12", title: "Pre wedding shoot", caption: "Sukoon vatey hi photo pahila ni. Dode lavle ki zhop yete ila pahun." },
      { src: "media/photos/13.jpg", alt: "Photo 13", title: "Twinning again", caption: "Batman chi Batwoman. I love you soo much babula." },
      { src: "media/photos/14.jpg", alt: "Photo 14", title: "Kisssi", caption: "Muuuuuwaaaaaahhhhhhhhhh" },
      { src: "media/photos/15.jpg", alt: "Photo 15", title: "Dessert", caption: "Majhi good good babula." },
    ],
    videos: [
      { src: "media/videos/1.mp4", poster: "", title: "", caption: "" },
      { src: "media/videos/2.mp4", poster: "", title: "", caption: "" },
      { src: "media/videos/3.mp4", poster: "", title: "", caption: "" },
      { src: "media/videos/4.mp4", poster: "", title: "", caption: "" },
      { src: "media/videos/5.mp4", poster: "", title: "", caption: "" },
    ],
  },

  finale: {
    image: "media/photos/1.jpg",
    imageAlt: "Closing portrait",
    heading: "Thank You for the Memories",
    paragraphs: [
      "Every laugh, every chat, and every moment we've shared has been truly special. I'm so grateful for the bond we have, and for the positivity you always bring into my life.",
      "On your birthday, I just wish for endless happiness, love, and success to come your way. You deserve all the joy in the world — keep shining and spreading your beautiful energy.",
    ],
    button: "LOVE YOU SOO MUCH BABY",
  },

  // Optional colours. They map onto the variables in css/styles.css.
  theme: {
    // accent: "#b4336c",
    // accentDeep: "#8d234f",
    // ink: "#2c2428",
    // paper: "#fff7f9",
    // muted: "#5e5158",
  },
};
