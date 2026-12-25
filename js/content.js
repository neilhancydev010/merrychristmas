// Everything she reads, sees or hears. Edit the words between the quotes.
// {name} and {nickname} can be used in any line. An empty "" is simply left out of the site.
export default {
  recipient: { name: "Cosmilu", nickname: "Cosmica" },
  signature: "", // how the letter ends

  invitation: {
    title: "Psst...",
    lines: ["Someone left a little something for you."],
    card: ["Actually, someone made an entire little world.", "And it's waiting for you, {name}."],
    button: "Let's explore ♡",
    open: "Open the envelope",
  },

  village: {
    title: "Hehe, you found it!",
    lines: ["Welcome to your little winter wonderland.", "It's a little cold outside, so I've made sure there's plenty of warmth here."],
    present: ["Oh, wait. I almost forgot.", "There's something under the tree."],
    fox: ["I was told to act natural."],
  },

  gifts: {
    title: "For {name}",
    star: "The little things about you deserve to be celebrated too.",
    // Until there is a photo or a few words, the globe holds the village and says the last line.
    globe: { photo: "", alt: "", text: "", without: "A tiny world, inside a tiny world." },
    letter: [
      "Merry Christmas in advance, my little {nickname}.",
      "I wanted to make you something rather than just send you another ordinary greeting.",
      "So here's a tiny world, filled with little things, made with you in mind.",
    ],
    button: "Keep walking",
  },

  // items: { text: "", photo: "", alt: "" }
  museum: {
    title: "The {name} Museum",
    button: "Leave the museum",
    fox: ["I helped. Mostly by sitting here."],
    guide: ["Between you and me, the creator spent a suspiciously long time making this place."],
    exhibitions: [
      { id: "little-things", title: "The Little Things", text: "The little habits that make you unmistakably you.", items: [] },
      { id: "smiles", title: "The Smile Collection", text: "Some moments are memorable simply because you were there.", items: [] },
      { id: "curious", title: "The Curious One", text: "I hope you never lose that part of yourself that makes you curious about the world.", items: [] },
      { id: "comfort", title: "The Comfort Corner", text: "A reminder that you deserve kindness, patience and peaceful days too.", items: [] },
      { id: "unrepeatable", title: "The Unrepeatable", text: "There is only one {name}. That's a pretty wonderful thing.", items: [] },
    ],
  },

  garden: {
    title: "The memory garden",
    button: "Follow the light",
    lines: ["Some moments don't need to be extraordinary.", "Sometimes, they're special because of who was there."],
    closing: ["I wonder if you remember this one the way I do.", "A little moment. A little memory. Something worth keeping."],
    // One snow globe for each: { photo: "", alt: "", title: "", message: "", date: "" }
    memories: [],
  },

  letter: {
    title: "A letter before the year ends",
    button: "Look outside",
    whole: "Show the whole letter",
    plain: "Plain writing",
    paragraphs: [
      "Hey, my {name}.",
      "Before another year begins, I wanted to make a little space to tell you something.",
      "Thank you for being part of my days. For all the little conversations, the silly moments, the things that made me laugh and the memories I get to keep.",
      "I hope you know that you don't have to be anything other than yourself to be appreciated.",
      "I hope you get to experience more of the things that make you happy. I hope you discover new places, achieve the things you've been working towards, find reasons to be proud of yourself and have days that feel wonderfully peaceful.",
      "And whenever things get a little overwhelming, I hope you remember that you deserve gentleness too.",
      "I'm really glad this year had you in it.",
    ],
  },

  transition: {
    title: "Look at that...",
    lines: ["Another year is almost here."],
    closing: ["And just like that, a new chapter begins."],
    skip: "Skip",
  },

  newYear: {
    title: "HAPPY NEW YEAR IN ADVANCE, COSMILU!",
    lines: [
      "I hope this year brings you beautiful surprises.",
      "New adventures, little victories, exciting opportunities, peaceful mornings, happy evenings and countless reasons to smile.",
      "Keep discovering, keep growing, keep being wonderfully you.",
      "And please remember to celebrate yourself along the way.",
    ],
    farewell: [
      "One last thing...",
      "This entire little world was made for you. Every little light, every tiny surprise, every silly detail.",
      "I hope you enjoyed exploring it as much as I enjoyed putting it together.",
      "Merry Christmas and Happy New Year, {name}.",
    ],
    button: "Explore again",
    next: "Go on",
    fox: ["Is it over? It can't be over. Tap that button."],
  },

  hidden: {
    constellation: "", // the message for finding all five stars
    postOffice: ["Official notice:", "You have been selected for an unlimited supply of little reasons to smile.", "No expiration date. No conditions."],
    creatorsRoom: ["You found the little room where all the magic was put together.", "Warning: excessive amounts of love, questionable sleep schedules and a suspicious number of tiny details were involved."],
  },

  // Paths such as "assets/audio/forest.mp3". Without any, the sound control is not shown.
  audio: { forest: "", village: "", garden: "", cabin: "", newYear: "" },
};
