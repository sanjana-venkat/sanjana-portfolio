/**
 * Jefit: growth design, Sep 21 to Dec 6, 2026.
 *
 * Numbers are from her Jefit work log (Plane JEFIT2 tickets, the baselines in
 * each ticket, and Amplitude for the 2025 recap). Written the way she writes
 * her other studies: short, phrasey, her own voice.
 */

export const JEFIT = {
  slug: "jefit",
  shape: "phone",
  kicker: "Growth designer · Jefit",
  win: "Onboarding won its split test",
  tools: "Claude Code, Figma MCP",
  title: "Rebuilding Jefit's growth engine and revenue",
  lede: "13M lifters. My first 11 weeks designing the moments that make Elite worth it.",

  films: {
    connector: {
      image: "/work/jefit/chat-progress.webp",
      aspect: "402 / 970",
      label: "Jefit in ChatGPT: “How's my training going?”",
    },
    headless: {
      image: "/work/jefit/chat-balance.webp",
      aspect: "402 / 1047",
      label: "Jefit in ChatGPT: what to focus on next",
    },
    recap: {
      image: "/work/jefit/card-year.webp",
      aspect: "360 / 640",
      label: "Year in Review 2026: my year in lifting",
    },
    winback: {
      image: "/work/jefit/squat-sheet.webp",
      aspect: "402 / 874",
      label: "Win-back, built from their own lifts",
    },
    onboarding: {
      image: "/work/jefit/onboarding-2.webp",
      aspect: "375 / 814",
      label: "New onboarding, Design System V5",
    },
    email: {
      image: "/work/jefit/launch-email.webp",
      aspect: "375 / 815",
      label: "Year in Review launch email",
    },
  },

  sections: [
    {
      id: "research",
      eyebrow: "Research",
      title: "Where it started",
      film: "connector",
      blocks: [
        { p: "I joined at the right time. Lifters were churning, and I got to lead the interviews to find out why." },
        { img: "/work/jefit/research-tree.webp", alt: "FigJam opportunity solution tree from the Adaptive Plan workshop", wide: true },
        { pull: "The algorithm isn't the gap anymore. The experience is." },
        { h: "Two kinds of lifters", p: "Since then we track it and bucket active lifters into two: beginners, and lifters with their own plans." },
        { h: "Product market fit", p: "Adaptive Plan is for beginners. The heavy customizers, the ones using Elite features, needed something else." },
        { img: "/work/jefit/research-priorities.webp", alt: "FigJam prioritization: quick fixes, strategic initiatives, fill-ins, deprioritize and action items", wide: true },
        { h: "Still coming", p: "Adaptive Plan improvements for beginners. Prioritized, on the way." },
      ],
    },

    {
      id: "connector",
      eyebrow: "AI",
      title: "Designing for headless interfaces",
      film: "headless",
      blocks: [
        { p: "So we launched Connectors for the heavy customizers. Connect ChatGPT or Claude to Jefit, it reads your workouts and builds your plan. Elite only. Live at jefit.com/connect." },
        { p: "We also promote it as the simple way to use Jefit. Asking ChatGPT is easier than tapping through the app, and that's where apps are heading." },
        { h: "Our UI inside ChatGPT", p: "ChatGPT was our best search visibility, but it drew its own UI for Jefit. So our MCP server returns data plus an HTML template, and ChatGPT shows our real Progress Index card." },
        {
          carousel: [
            { img: "/work/jefit/chat-strength.webp", alt: "ChatGPT answer with muscles trained and strength progression cards" },
            { img: "/work/jefit/agents-page.webp", alt: "AI agents page with steps for ChatGPT and Claude" },
            { img: "/work/jefit/connector-email.webp", alt: "Connector launch email, first screen" },
          ],
        },
      ],
    },

    {
      id: "winback",
      eyebrow: "Revenue",
      title: "Earn the ask, then make it personal",
      film: "winback",
      blocks: [
        { p: "Old way: one discount pop-up for everyone. 6.6% paid within 7 days. So I split it in two." },
        { h: "1. Soft nudges", p: "Where they already are. A push at the hour they usually train, a “short on time?” banner, a line under their lift log. No price yet." },
        {
          carousel: [
            { img: "/work/jefit/nudge-push.webp", alt: "Push at their usual hour: Training today? Starting is the hardest part" },
            { img: "/work/jefit/nudge-banner.webp", alt: "Workout tab with a one-line banner: Short on time? 20-min, no equipment" },
            { img: "/work/jefit/deadlift-history.webp", alt: "Deadlift history with an inline line on what Elite would plan" },
            { img: "/work/jefit/nudge-stuck.webp", alt: "Workout Complete: lunge 1RM flat 4 weeks, ready to go up?" },
          ],
        },
        { h: "2. Then the pop-up", p: "Triggered after a threshold of soft nudge impressions. Personalized by exit reason and their own lift data. Still training: their numbers + 24% off. Stopped training: a lighter comeback week, no price first." },
        {
          carousel: [
            { img: "/work/jefit/welcome-back.webp", alt: "Welcome-back sheet: easy start or Adaptive Plan" },
            { img: "/work/jefit/balance-sheet.webp", alt: "Paywall: you push 3x more than you pull, with a push/pull balance chart" },
            { img: "/work/jefit/volume-sheet.webp", alt: "Paywall: you've lifted 1.2M lb since 2021, weekly volume chart" },
            { img: "/work/jefit/muscle-sheet.webp", alt: "Paywall: look how far you've come, volume growth by muscle" },
            { img: "/work/jefit/deadlift-paywall.webp", alt: "Paywall: with your strength, your deadlift could be soaring" },
          ],
        },
      ],
    },

    {
      id: "onboarding",
      eyebrow: "Onboarding",
      title: "Onboarding that won",
      film: "onboarding",
      blocks: [
        { p: "Same screens, same order. The hypothesis was older assets, since our target audience is in their 30s to 40s. Real Jefit lifters and Design System V5." },
        { stat: "Won", p: "its split test against the old onboarding. Now the new baseline." },
        {
          compare: true,
          pair: [
            { img: "/work/jefit/ob-gender-before.webp", alt: "Before. Gender", cap: "Before" },
            { img: "/work/jefit/ob-gender-after.webp", alt: "After. Gender", cap: "After" },
          ],
        },
        {
          compare: true,
          pair: [
            { img: "/work/jefit/ob-cutin-before.webp", alt: "Before. Cut-in", cap: "Before" },
            { img: "/work/jefit/onboarding-4.webp", alt: "After. Setting up your training mix", cap: "After" },
          ],
        },
        {
          compare: true,
          pair: [
            { img: "/work/jefit/ob-zones-before.webp", alt: "Before. Target zones", cap: "Before" },
            { img: "/work/jefit/ob-zones-after.webp", alt: "After. Target zones", cap: "After" },
          ],
        },
      ],
    },

    {
      id: "recap",
      eyebrow: "Year in Review",
      title: "Game design for shareability",
      film: "recap",
      blocks: [
        { p: "Biggest moment of the year for Jefit. Can we beat 2025?" },
        { p: "Designing with Claude Code, we wanted to actually be game designers. We pitched different interactions and ways of showing achievements, and went with building each lifter their own gym room in a low poly art style." },
        {
          row: true,
          cards: [
            { name: "154.7K", lines: ["saw it"] },
            { name: "78.8K", lines: ["opened it"] },
            { name: "11.8K", lines: ["shared it"] },
          ],
        },
        { h: "Cards worth posting", p: "Your gym, top 5%, 1.46M lb moved. Every card carries the Jefit mark + their username." },
        {
          carousel: [
            { img: "/work/jefit/card-top5.webp", alt: "Share card: top 5% for consistency, your gym" },
            { img: "/work/jefit/card-250.webp", alt: "Share card: I trained 250 days" },
            { img: "/work/jefit/card-146m.webp", alt: "Share card: 1.46M lb moved" },
            { img: "/work/jefit/card-top01.webp", alt: "Share card: top 0.1% of Jefit lifters, 405 lb" },
            { img: "/work/jefit/card-zebra.webp", alt: "Share card: POV you lifted a zebra, 825 lb" },
            { img: "/work/jefit/card-signed.webp", alt: "Share card: signed by the Jefit team" },
            { img: "/work/jefit/card-cardio.webp", alt: "Share card: my top cardio" },
          ],
        },
        { h: "Launch", p: "Teaser Dec 7, launch Dec 14. Stories, push, email and a landing page at jefit.com/2026gym." },
        {
          carousel: [
            { img: "/work/jefit/teaser-story.webp", alt: "Instagram story teaser: Something big is coming" },
            { img: "/work/jefit/launch-story.webp", alt: "Instagram story launch: What kind of lifter were you in 2026?" },
            { img: "/work/jefit/teaser-push.webp", alt: "Teaser push notification" },
            { img: "/work/jefit/landing-page.webp", alt: "jefit.com/2026gym landing page on a phone" },
          ],
        },
        { h: "Then the paywall", p: "Names your lifter persona, 50% off Elite. Last year's recap paywall: 468 upgrades." },
        { img: "/work/jefit/recap-paywall.webp", alt: "Year in Review paywall for the Powerhouse persona", bare: true },
      ],
    },

    {
      id: "email",
      eyebrow: "System",
      title: "One email system",
      film: "email",
      blocks: [
        { p: "47 emails across lifecycles, 7 clear templates. Light + dark mode, offer above the fold." },
        { img: "/work/jefit/email-board.webp", alt: "Board of Jefit email templates: onboarding, feature launches, reports, win-back and more", wide: true },
        { h: "Figma → Claude → Mautic", p: "Claude builds each email from the Figma design, Mautic fills in each lifter's numbers. Engineering only writes the data fields." },
      ],
    },
  ],
};
