/* books.js — literary catalog database.
   Add or edit entries freely. `epubPath` must point to a file inside /epubs.
   `coverGradient` is used as the cover when no image is supplied. */
const BOOKS_DATA = [
  {
    id: "odyssey", title: "The Odyssey", author: "Homer", category: "Classical Epic", year: "c. 8th century BCE",
    themes: ["Homecoming", "Cunning", "Hospitality", "Fate"],
    summary: "After the fall of Troy, Odysseus spends ten years trying to return to Ithaca, facing monsters, sorceresses and angry gods while his wife Penelope holds off suitors at home.",
    quote: "Tell me, O Muse, of that ingenious hero who travelled far and wide.",
    coverGradient: "linear-gradient(160deg,#4A6B82,#9DB7C6)", coverImage: "assets/images/the-odyssey.jpg", epubPath: "epubs/the-odyssey.epub"
  },
  {
    id: "iliad", title: "The Iliad", author: "Homer", category: "Classical Epic", year: "c. 8th century BCE",
    themes: ["Rage", "Honor", "War", "Mortality"],
    summary: "A few weeks in the tenth year of the Trojan War, centered on Achilles' quarrel with Agamemnon and the tragic consequences for both Greeks and Trojans.",
    quote: "Rage — Goddess, sing the rage of Peleus' son Achilles.",
    coverGradient: "linear-gradient(160deg,#8C5A4A,#D9A58F)", coverImage: "assets/images/the-iliad.jpg", epubPath: "epubs/the-iliad.epub"
  },
  {
    id: "oedipus", title: "Oedipus Rex", author: "Sophocles", category: "Greek Tragedy", year: "c. 429 BCE",
    themes: ["Fate", "Blindness", "Truth", "Hubris"],
    summary: "King Oedipus vows to find the murderer of the previous king to end a plague in Thebes, and uncovers a terrible truth about his own identity.",
    quote: "Alas, how terrible is wisdom when it brings no profit to the man that's wise.",
    coverGradient: "linear-gradient(160deg,#5C4A6B,#B9A5C9)", coverImage: "assets/images/oedipus-rex.jpg", epubPath: "epubs/oedipus-rex.epub"
  },
  {
    id: "gawain", title: "Sir Gawain and the Green Knight", author: "Anonymous (Pearl Poet)", category: "Arthurian Romance", year: "late 14th century",
    themes: ["Chivalry", "Honesty", "Temptation", "Nature"],
    summary: "A mysterious green giant challenges Arthur's court to a beheading game. Gawain accepts, and a year later must keep his bargain, testing his honor along the way.",
    quote: "Gawain was a good knight, but a man may stumble even in virtue.",
    coverGradient: "linear-gradient(160deg,#4F6B4A,#A9C4A1)", coverImage: "assets/images/sir-gawain-and-the-green-knight.jpg", epubPath: "epubs/sir-gawain-and-the-green-knight.epub"
  },
  {
    id: "gulliver", title: "Gulliver's Travels", author: "Jonathan Swift", category: "Satire", year: "1726",
    themes: ["Politics", "Human nature", "Reason", "Travel"],
    summary: "Surgeon Lemuel Gulliver visits Lilliput, Brobdingnag, Laputa and the land of the Houyhnhnms, each voyage mocking a facet of European society and human folly.",
    quote: "I cannot but conclude the bulk of your natives to be the most pernicious race of little odious vermin.",
    coverGradient: "linear-gradient(160deg,#B08A4A,#E5CC98)", coverImage: "assets/images/gullivers-travels.png", epubPath: "epubs/gullivers-travels.epub"
    
  },
  {
    id: "color-purple", title: "The Color Purple", author: "Alice Walker", category: "Epistolary Fiction", year: "1982",
    themes: ["Resilience", "Sisterhood", "Identity", "Freedom"],
    summary: "Through letters to God and her sister Nettie, Celie chronicles her journey from hardship and silence in the American South to self-discovery, love, and independence.",
    quote: "I think it pisses God off if you walk by the color purple in a field somewhere and don't notice it.",
    coverGradient: "linear-gradient(160deg,#6B427B,#C8A8D8)", coverImage: "assets/images/the-color-purple.jpg", epubPath: "epubs/the-color-purple.epub"
  },
  {
    id: "road-not-taken", title: "The Road Not Taken", author: "Robert Frost", category: "Poetry", year: "1916",
    themes: ["Choices", "Individualism", "Uncertainty", "Reflection"],
    summary: "Standing at a fork in an autumn forest, a traveler weighs two nearly identical paths, reflecting on how uncertain decisions shape a life and the meaning we assign to them in hindsight.",
    quote: "Two roads diverged in a wood, and I— I took the one less traveled by, And that has made all the difference.",
    coverGradient: "linear-gradient(160deg,#5C7344,#D9A84E)", coverImage: "assets/images/the-road-not-taken.jpg", epubPath: "epubs/the-road-not-taken.epub"
  },
  {
    id: "old-man-and-the-sea", title: "The Old Man and the Sea", author: "Ernest Hemingway", category: "Novella", year: "1952",
    themes: ["Perseverance", "Pride", "Nature", "Dignity"],
    summary: "After eighty-four days without a catch, an aging Cuban fisherman named Santiago ventures far into the Gulf Stream and wages a grueling, solitary battle against a giant marlin.",
    quote: "A man can be destroyed but not defeated.",
    coverGradient: "linear-gradient(160deg,#2B5B78,#8DB6C7)", coverImage: "assets/images/the-old-man-and-the-sea.jpeg", epubPath: "epubs/the-old-man-and-the-sea.epub"
  },
];
