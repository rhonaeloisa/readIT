/* books.js — literary catalog database.
   Add or edit entries freely. `epubPath` must point to a file inside /epubs.
   `coverGradient` is used as the cover when no image is supplied. */
const BOOKS_DATA = [
  {
    id: "odyssey", title: "The Odyssey", author: "Homer", category: "Classical Epic", year: "c. 8th century BCE",
    themes: ["Homecoming", "Cunning", "Hospitality", "Fate"],
    summary: "After the fall of Troy, Odysseus spends ten years trying to return to Ithaca, facing monsters, sorceresses and angry gods while his wife Penelope holds off suitors at home.",
    quote: "Tell me, O Muse, of that ingenious hero who travelled far and wide.",
    coverGradient: "linear-gradient(160deg,#4A6B82,#9DB7C6)", epubPath: "epubs/the-odyssey.epub"
  },
  {
    id: "iliad", title: "The Iliad", author: "Homer", category: "Classical Epic", year: "c. 8th century BCE",
    themes: ["Rage", "Honor", "War", "Mortality"],
    summary: "A few weeks in the tenth year of the Trojan War, centered on Achilles' quarrel with Agamemnon and the tragic consequences for both Greeks and Trojans.",
    quote: "Rage — Goddess, sing the rage of Peleus' son Achilles.",
    coverGradient: "linear-gradient(160deg,#8C5A4A,#D9A58F)", epubPath: "epubs/the-iliad.epub"
  },
  {
    id: "oedipus", title: "Oedipus Rex", author: "Sophocles", category: "Greek Tragedy", year: "c. 429 BCE",
    themes: ["Fate", "Blindness", "Truth", "Hubris"],
    summary: "King Oedipus vows to find the murderer of the previous king to end a plague in Thebes, and uncovers a terrible truth about his own identity.",
    quote: "Alas, how terrible is wisdom when it brings no profit to the man that's wise.",
    coverGradient: "linear-gradient(160deg,#5C4A6B,#B9A5C9)", epubPath: "epubs/oedipus-rex.epub"
  },
  {
    id: "gawain", title: "Sir Gawain and the Green Knight", author: "Anonymous (Pearl Poet)", category: "Arthurian Romance", year: "late 14th century",
    themes: ["Chivalry", "Honesty", "Temptation", "Nature"],
    summary: "A mysterious green giant challenges Arthur's court to a beheading game. Gawain accepts, and a year later must keep his bargain, testing his honor along the way.",
    quote: "Gawain was a good knight, but a man may stumble even in virtue.",
    coverGradient: "linear-gradient(160deg,#4F6B4A,#A9C4A1)", epubPath: "epubs/sir-gawain-and-the-green-knight.epub"
  },
  {
    id: "gulliver", title: "Gulliver's Travels", author: "Jonathan Swift", category: "Satire", year: "1726",
    themes: ["Politics", "Human nature", "Reason", "Travel"],
    summary: "Surgeon Lemuel Gulliver visits Lilliput, Brobdingnag, Laputa and the land of the Houyhnhnms, each voyage mocking a facet of European society and human folly.",
    quote: "I cannot but conclude the bulk of your natives to be the most pernicious race of little odious vermin.",
    coverGradient: "linear-gradient(160deg,#B08A4A,#E5CC98)", epubPath: "epubs/gullivers-travels.epub"
  },
  {
    id: "noli", title: "Noli Me Tangere", author: "José Rizal", category: "Philippine Literature", year: "1887",
    themes: ["Colonialism", "Reform", "Love", "Church and state"],
    summary: "Crisostomo Ibarra returns from Europe to the Philippines hoping to build a school and marry Maria Clara, but runs into the entrenched power of friars and colonial officials.",
    quote: "Recorded in the history of human sufferings is a cancer of so malignant a character that the least touch irritates it.",
    coverGradient: "linear-gradient(160deg,#2F5D62,#8DB8B0)", epubPath: "epubs/noli-me-tangere.epub"
  },
  {
    id: "elfili", title: "El Filibusterismo", author: "José Rizal", category: "Philippine Literature", year: "1891",
    themes: ["Revenge", "Revolution", "Injustice", "Sacrifice"],
    summary: "The sequel to Noli: Ibarra returns as the jeweler Simoun, scheming to topple the colonial order, while younger Filipinos debate reform and revolution.",
    quote: "The glory of saving a country is not for him who has contributed to its ruin.",
    coverGradient: "linear-gradient(160deg,#6B3A3A,#C98F8F)", epubPath: "epubs/el-filibusterismo.epub"
  },
  {
    id: "ultimo", title: "Mi Último Adiós (My Last Farewell)", author: "José Rizal", category: "Poetry", year: "1896",
    themes: ["Patriotism", "Sacrifice", "Farewell", "Hope"],
    summary: "Rizal's valedictory poem, written on the eve of his execution, bidding farewell to his homeland, family and friends.",
    quote: "Land I adore, farewell, land of the sun caressed by the sea.",
    coverGradient: "linear-gradient(160deg,#3D4F7A,#A2B0D6)", epubPath: "epubs/mi-ultimo-adios.epub"
  }
];
