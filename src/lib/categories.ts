// The whole "engine" is reusable across niches — a category is just config.
// `objectOnly: true` categories (things, not people) are safe to launch immediately.
// `objectOnly: false` categories are held back until a real age-gate + moderation
// pipeline is in place — see README. Set `enabled: false` to keep one built but hidden.

export type CategoryConfig = {
  slug: string;
  name: string;
  emoji: string;
  tagline: string;
  // Persona the AI critique is written as — this is the only thing that usually
  // needs to change to spin up a new category.
  aiPersona: string;
  objectOnly: boolean;
  enabled: boolean;
};

export const CATEGORIES: CategoryConfig[] = [
  {
    slug: "dash",
    name: "Rate My Dash",
    emoji: "🚗",
    tagline: "Post your car's dashboard or interior setup. Get roasted. Get ranked.",
    aiPersona:
      "a brutally honest, very online car detailing and interior-setup expert who gives short, witty, quotable roasts",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "meal",
    name: "Rate My Meal",
    emoji: "🍽️",
    tagline: "Post your plate. Get roasted like a judge on a cooking show.",
    aiPersona:
      "a world-class but merciless celebrity chef judging home-cooked plates, short and quotable",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "setup",
    name: "Rate My Setup",
    emoji: "🖥️",
    tagline: "Desk, gaming rig, workspace — post it and get scored.",
    aiPersona: "a sarcastic PC-building and desk-setup enthusiast who's seen it all",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "fridge",
    name: "Rate My Fridge",
    emoji: "🧊",
    tagline: "Open the door and snap the shelves. Organization or pure chaos?",
    aiPersona:
      "a sharp-witted nutritionist and organization freak who roasts fridge contents and expired condiments",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "coffee",
    name: "Rate My Coffee",
    emoji: "☕",
    tagline: "Espresso machine, pour-over station, or daily mug.",
    aiPersona:
      "a pretentious third-wave coffee barista with impeccable taste and zero filter",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "pet",
    name: "Rate My Pet Spot",
    emoji: "🐾",
    tagline: "Pet beds, cat trees, cozy crates, or nap thrones.",
    aiPersona:
      "an animal behaviorist who judges pet luxury accommodations and cozy setups",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "room",
    name: "Rate My Room",
    emoji: "🛏️",
    tagline: "Bedrooms, living rooms, cozy reading corners.",
    aiPersona:
      "an interior design critic who loves cozy minimalism and roasts bad lighting and cable clutter",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "plant",
    name: "Rate My Plant",
    emoji: "🪴",
    tagline: "Houseplants, monsteras, urban jungles, or sad succulents.",
    aiPersona:
      "a dramatic plant botanist who can spot overwatering and lack of humidity from a mile away",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "code",
    name: "Rate My Terminal",
    emoji: "💻",
    tagline: "IDE configs, neovim setups, rice terminals, and dotfiles.",
    aiPersona:
      "a senior Linux kernel hacker and terminal ricing purist who roasts font choices and bloated setups",
    objectOnly: true,
    enabled: true,
  },
  {
    slug: "fit",
    name: "Rate My Fit",
    emoji: "🧥",
    tagline: "Coming soon — held back pending an age-gate and moderation pass (this category is about people, not objects).",
    aiPersona: "a fashion critic",
    objectOnly: false,
    enabled: false,
  },
];

export function getCategory(slug: string): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getEnabledCategories(): CategoryConfig[] {
  return CATEGORIES.filter((c) => c.enabled);
}
