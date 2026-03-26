import type { Anime } from "../backend";

export interface AnimeWithId extends Anime {
  id: string;
}

export const ANIME_STATUSES = [
  "Watching",
  "Completed",
  "Plan to Watch",
  "Dropped",
] as const;

export type AnimeStatus = (typeof ANIME_STATUSES)[number];

export const STATUS_COLORS: Record<string, string> = {
  Watching: "bg-accent/20 text-accent border-accent/30",
  Completed: "bg-green-500/20 text-green-400 border-green-500/30",
  "Plan to Watch": "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  Dropped: "bg-destructive/20 text-red-400 border-destructive/30",
};

// Generate a stable ID from title
export function titleToId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Sample anime for display (not stored in backend, used as seed data visual)
export const SAMPLE_ANIME: AnimeWithId[] = [
  {
    id: "attack-on-titan",
    title: "Attack on Titan",
    genre: "Action, Dark Fantasy, Post-Apocalyptic",
    rating: BigInt(10),
    status: "Completed",
    episodeCount: BigInt(87),
    description:
      "Humanity lives inside cities surrounded by enormous walls due to the Titans, gigantic humanoid creatures who eat humans seemingly without reason. When a Colossal Titan breaches the wall, Eren Yeager vows to kill all Titans and uncover the truth of their world.",
    createdAt: BigInt(1700000000000),
    image: undefined,
  },
  {
    id: "fullmetal-alchemist-brotherhood",
    title: "Fullmetal Alchemist: Brotherhood",
    genre: "Action, Adventure, Fantasy",
    rating: BigInt(10),
    status: "Completed",
    episodeCount: BigInt(64),
    description:
      "Two brothers search for a Philosopher's Stone to restore their bodies after a failed attempt to bring their mother back to life using alchemy. Their journey uncovers a massive government conspiracy threatening the entire nation.",
    createdAt: BigInt(1700000001000),
    image: undefined,
  },
  {
    id: "demon-slayer",
    title: "Demon Slayer: Kimetsu no Yaiba",
    genre: "Action, Supernatural, Historical",
    rating: BigInt(9),
    status: "Watching",
    episodeCount: BigInt(55),
    description:
      "A boy raised by a family of charcoal sellers sets out on a path to become a Demon Slayer after his family is slaughtered by a demon, with only his younger sister Nezuko surviving — but turned into one.",
    createdAt: BigInt(1700000002000),
    image: undefined,
  },
  {
    id: "death-note",
    title: "Death Note",
    genre: "Psychological, Thriller, Supernatural",
    rating: BigInt(9),
    status: "Completed",
    episodeCount: BigInt(37),
    description:
      "A high school student discovers a supernatural notebook that allows him to kill anyone by writing their name in it. He decides to use it to rid the world of criminals, but a brilliant detective is close on his trail.",
    createdAt: BigInt(1700000003000),
    image: undefined,
  },
  {
    id: "one-punch-man",
    title: "One Punch Man",
    genre: "Action, Comedy, Superhero",
    rating: BigInt(8),
    status: "Watching",
    episodeCount: BigInt(24),
    description:
      "A superhero who can defeat any opponent with a single punch grows bored with his power and seeks a worthy challenge. Despite being the most powerful hero, he struggles to be recognized by others.",
    createdAt: BigInt(1700000004000),
    image: undefined,
  },
];

export const SAMPLE_IMAGES: Record<string, string> = {
  "attack-on-titan": "/assets/generated/anime-aot.dim_400x560.jpg",
  "fullmetal-alchemist-brotherhood":
    "/assets/generated/anime-fmab.dim_400x560.jpg",
  "demon-slayer": "/assets/generated/anime-demonslayer.dim_400x560.jpg",
  "death-note": "/assets/generated/anime-deathnote.dim_400x560.jpg",
  "one-punch-man": "/assets/generated/anime-opm.dim_400x560.jpg",
};
