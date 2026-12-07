/**
 * MatchPoint. The short version: three decisions and a reflection.
 *
 * One recording, cut into moments: each section names the range of the film
 * it is talking about, so the phone shows the screen being discussed.
 */

export const MATCHPOINT = {
  slug: "matchpoint",
  shape: "phone",
  kicker: "Design engineer · SwiftUI",
  win: "Native iOS, end to end",
  title: "MatchPoint",
  lede: "A native iOS app to find people at your level to play with. Find players and courts, send a challenge, chat, confirm the score. Each sport has its own rating.",

  films: {
    app: {
      src: "/work/matchpoint/matchpoint.mp4",
      poster: "/work/matchpoint/matchpoint-poster.webp",
      aspect: "720 / 1516",
      label: "MatchPoint, running on device",
    },
  },

  sections: [
    {
      id: "sports",
      eyebrow: "Architecture",
      title: "One app, very different sports",
      film: "app",
      clip: [45, 64],
      clipLabel: "Choosing your sports, then configuring each one",
      blocks: [
        { p: "Hard to find someone at your level who's free and actually shows up. We started with pickleball." },
        { p: "When we added cricket, the pickleball setup didn't work for it. So we split sports into two types: individual and dual, and group." },
        { img: "/work/matchpoint/sport-split.svg", alt: "One Sport enum forking into individual and dual sports versus group sports, with a different match model, skill system, second tab and create button on each side", wide: true, bare: true },
        { p: "Every sport uses the same four tabs and create button, and what's inside changes per sport. You switch sports from a dropdown in the app bar." },
      ],
    },

    {
      id: "social",
      eyebrow: "Information architecture",
      title: "Where chat lives",
      film: "app",
      clip: [119, 131],
      clipLabel: "Chats and requests, reached from the app bar",
      blocks: [
        { p: "Matches, courts and ratings are per sport. Chats and notifications are with people, across sports." },
        { p: "So we moved them out of the sport tabs and into the app bar." },
        { img: "/work/matchpoint/ia-layers.svg", alt: "A boundary line with chats, notifications and the sport switcher above it belonging to MatchPoint, and the four sport-scoped tabs below it", wide: true, bare: true },
        { p: "We changed the unread count to a dot, since the count didn't match across sports." },
      ],
    },

    {
      id: "rating",
      eyebrow: "Systems",
      title: "How ratings work",
      film: "app",
      clip: [128, 140],
      clipLabel: "Your rating, and how it moves",
      blocks: [
        { p: "Everyone starts at 80 in each sport. New players' ratings move more than veterans', and under ten games your rating shows as provisional." },
        { img: "/work/matchpoint/rating-move.svg", alt: "Change equals K times the gap between what happened and what was expected, with expectation from a logistic curve and K falling from 12 to 2 as uncertainty decays", wide: true, bare: true },
        { h: "Cricket uses teammate reviews", p: "A team win doesn't show how you played, so teammates review your batting, bowling and fielding." },
      ],
    },
  ],

  reflection: {
    id: "reflection",
    eyebrow: "Reflection",
    title: "From designer to product builder",
    film: "app",
    clip: [0, 20],
    clipLabel: "Play people at your level",
    blocks: [
      { p: "None of these decisions came from a design file." },
      { h: "The sport split was a modelling problem", p: "It only showed up once cricket had to share a data model with pickleball." },
      { h: "The navigation change was a state problem", p: "Where a feature lives and where its state lives turned out to be the same question." },
      { h: "The rating was a question about what a number can claim", p: "The answer ended up being a Postgres function with a row lock." },
      { p: "We designed while building, moving between product, interface, architecture and Swift." },
      { p: "I built it with Sashank and got feedback from a Design VP at JPMorgan Chase and researchers at Google DeepMind." },
    ],
  },
};
