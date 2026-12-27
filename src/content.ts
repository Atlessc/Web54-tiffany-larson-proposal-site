export const instagram = "https://www.instagram.com/tiffanydotpng/";
export function projectImage(slug: string, index?: number) {
  const file = index === undefined ? "cover" : String(index).padStart(2, "0");
  return `/images/projects/${slug}/${file}.webp`;
}

export const projects = [
  [
    "meximodo",
    "Meximodo",
    "Hospitality · Brand identity",
    "2022–23",
    "When I started with Le Malt Hospitality Group in 2022, one of the first things I did was draft a logo for a far-off restaurant concept. In November 2023, it came full circle when Meximodo opened in Metuchen, NJ. As the creative director for a small company, I’m honored to be trusted with all of the creative and design — especially for my branding magnum opus.",
    "From the first mark to the table, explore menus, apparel and packaging for Meximodo, a Mexican restaurant and tequila bar in Metuchen, NJ.",
    "#ff5983",
    "Logo family and circular marks|Teal and pink business cards|Record-breaking margarita shirts|Black tequila bar shirt|Cocktail menu|Restaurant menus|Postcards|Circular sticker collection|Printed wax paper|Takeaway bag|Social posts|Vertical stories|Magazine spread",
  ],
  [
    "stonecrop",
    "Stonecrop Counseling",
    "Brand identity",
    "2023",
    "In 2023, I was honored to design the branding of a new counseling center founded by a dear friend. Stonecrop Counseling opened its doors in Concord, New Hampshire and continues to serve the area with both traditional therapy and newer approaches, such as therapeutic tabletop gaming.",
    "Explore Tiffany Larson’s botanical illustration, stationery and visual identity for Stonecrop Counseling in Concord, New Hampshire.",
    "#ceacef",
    "Botanical wordmark on plum|Business cards on wood|Palette and typography|Flower illustration on textured purple|Primary and secondary marks|Color variations",
  ],
  [
    "stepping-stones",
    "Stepping Stones Learning Center",
    "Visual identity",
    "",
    "Stepping Stones Learning Center is a pre-school and daycare located in Marlboro, New Jersey. They wanted to do a visual refresh of the brand, while keeping it colorful to still match their interiors.",
    "See the colorful identity refresh for Stepping Stones Learning Center in Marlboro, New Jersey, from playful symbols to the complete palette.",
    "#ffae54",
    "Footprint symbol, primary lockup, color palette and alternate icons",
  ],
  [
    "logos",
    "Logos & Cover Art",
    "Podcast covers · Identity",
    "",
    "A collection of favorites! I was honored to design the cover art for three launched podcasts, as well as some miscellaneous logos for friends over the years.",
    "Browse podcast covers and custom logos by Tiffany Larson, including Blaseball Dailies, Fic Clique and So Emo I Fell Apart.",
    "#ff9476",
    "So Emo I Fell Apart cover and phone|Blaseball Dailies sunset cover|Fic Clique book cover|Gold crown identity and applications|Black Tab Gallery marks|Reflecting His Heart script and monograms",
  ],
  [
    "personal-projects",
    "Personal Projects",
    "Illustration · Apparel",
    "",
    "A collection of designs I did for myself or for freelance clients, including fan merch for bands, fun podcast patterns, and an homage to the best F1 driver.",
    "Visit Tiffany Larson’s personal sketchbook of fan merchandise, illustrated prints, podcast patterns and motorsport graphics.",
    "#bbf4db",
    "Fight to Drive racing poster|Smells Like Team Spirit poster|Repeating blue and pink pattern|Beautiful flower print|Trials and tribulations lettering|Three retro prints|Tie-dye lettering|Black shirt with white lettering",
  ],
  [
    "blaseball",
    "Blaseball Team Logos",
    "Sports identity · Fan art",
    "",
    "Blaseball was a sports simulation game with… a twist. With made up teams, made up players, and a very real fanbase, I began redesigning their logos in my spare time. The Yellowstone Magic have unofficially adopted this logo, and the Atlantis Georgias have officially adopted it and sold merchandise with this design! The game is now defunct, but these silly teams will live on forever.",
    "Meet six team identities for the sports simulation game Blaseball, from the Seattle Garages to the Atlantis Georgias.",
    "#ffba48",
    "Seattle Garages|Yellowstone Magic|Atlantis Georgias|Baltimore Crabs|Hades Tigers|Ohio Worms",
  ],
].map(([slug, name, category, year, story, description, color, labels], i) => ({
  slug,
  name,
  category,
  year,
  story,
  description,
  color,
  labels: labels.split("|"),
  number: "0" + (i + 1),
  path: "/home/" + slug,
  cover: projectImage(slug),
  title:
    [
      "Meximodo Restaurant Branding",
      "Stonecrop Counseling Brand Identity",
      "Stepping Stones Learning Center Branding",
      "Logo Design & Podcast Cover Art",
      "Personal Design Projects & Illustration",
      "Blaseball Team Logo Designs",
    ][i] + " | Tiffany Larson",
}));
export type Project = (typeof projects)[number];
export const pages = [
  {
    slug: "home",
    path: "/",
    title: "Tiffany Larson | Graphic Designer & Creative Director",
    description:
      "Explore Tiffany Larson’s New Jersey graphic design portfolio, including hospitality branding, illustration, packaging and podcast artwork.",
  },
  {
    slug: "about",
    path: "/about",
    title: "About Tiffany Larson | Designer & Creative Director",
    description:
      "Meet Tiffany Larson, a Southern transplant in New Jersey designing everything from mobile interfaces to band shirts and brand identities.",
  },
  {
    slug: "contact",
    path: "/contact",
    title: "Contact Tiffany Larson | Design & Creative Projects",
    description:
      "Get in touch with Tiffany Larson to discuss freelance branding, illustration, print design and podcast cover artwork.",
  },
  ...projects,
];
export const theme = (slug: string) =>
  slug === "contact" ? "#baff42" : slug === "about" ? "#fff5df" : "#140b1b";
