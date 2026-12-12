export type SurfaceId = "canvas" | "docs" | "board";

export interface SurfaceFeature {
  id: SurfaceId;
  title: string;
  description: string;
  bullets: [string, string, string];
}

export interface WorkflowStep {
  step: string;
  waypoint: string;
  title: string;
  description: string;
}

export const LANDING_COPY = {
  hero: {
    eyebrow: "Early access",
    headline: {
      prefix: "An ",
      highlight: "outpost",
      suffix: " for whatever you're building",
    },
    subtitle:
      "One live workspace where your team's docs, architecture canvas, and an AI agent write and draw side by side—synced in real time.",
    primaryCta: {
      label: "Start building free",
      href: "/sign-up",
    },
    secondaryCta: {
      label: "See how it works",
      href: "#how-it-works",
    },
    video: {
      webm: "/videos/hero.webm",
      mp4: "/videos/hero.mp4",
      poster: "/videos/hero-poster.jpg",
      ariaLabel:
        "Outpost workspace demo showing an AI agent drawing architecture diagrams and entity tables live alongside a team",
    },
  },
  audience: {
    label: "Built for",
    items: [
      "Product teams",
      "Founders",
      "Solo builders",
      "Agencies",
      "Consultants",
    ],
  },
  features: {
    eyebrow: "Workspace surfaces",
    heading: "One agent, one workspace, your whole team",
    surfaces: [
      {
        id: "canvas",
        title: "Canvas",
        description:
          "An infinite whiteboard where the agent draws flowcharts, ERDs, architecture diagrams, and org charts shape by shape—and edits them in place when you ask.",
        bullets: [
          "Draws flowcharts, ERDs, system architectures, and org charts",
          "Streams shapes, connectors, and labels directly onto the board",
          "Edits existing diagrams in place instead of starting over",
        ],
      },
      {
        id: "docs",
        title: "Docs",
        description:
          "A block editor where the agent turns a diagram into a written spec, and rewrites or summarizes sections on command.",
        bullets: [
          "Turns any canvas diagram into a structured technical spec",
          "Rewrites, tightens, or summarizes selected sections on command",
          "Real-time collaborative editing synced across your workspace",
        ],
      },
      {
        id: "board",
        title: "Team board",
        description:
          "A kanban board of every workspace in your org, with live cursors so teammates can jump in together.",
        bullets: [
          "Organizes every org workspace from planning through review",
          "Live multiplayer cursors and presence across teammates",
          "Open any card to jump straight into its shared doc and canvas",
        ],
      },
    ] satisfies SurfaceFeature[],
  },
  howItWorks: {
    eyebrow: "How it works",
    heading: "Three waypoints from prompt to shipped plan",
    steps: [
      {
        step: "01",
        waypoint: "WP-01",
        title: "Describe it",
        description:
          "Tell the agent what you're building—a system architecture, an ERD, a feature spec, or an org chart.",
      },
      {
        step: "02",
        waypoint: "WP-02",
        title: "Watch the agent draw",
        description:
          "Nodes, connectors, tables, and structured doc blocks appear shape by shape in real time.",
      },
      {
        step: "03",
        waypoint: "WP-03",
        title: "Keep iterating together",
        description:
          "Edit the doc, move shapes on the canvas, and ask for in-place updates alongside your team.",
      },
    ] satisfies WorkflowStep[],
  },
  pricing: {
    eyebrow: "Pricing",
    heading: "Simple pricing, coming soon",
    badge: "Early access",
    title: "Free while we're in early access",
    description:
      "Pricing plans are on the way. Right now, every workspace, doc, live canvas, and AI agent session is free to try while we build in the open.",
    cta: {
      label: "Start building free",
      href: "/sign-up",
    },
  },
  closingCta: {
    headlinePrefix: "Ready to set up your ",
    headlineHighlight: "outpost",
    headlineSuffix: "?",
    subtitle:
      "Open a shared workspace, prompt the agent, and start mapping what you're building next.",
    cta: {
      label: "Start building free",
      href: "/sign-up",
    },
    mascot: {
      src: "/brand/mascot-dark.png",
      alt: "Outpost mascot",
    },
  },
  footer: {
    credit: "Made with 😂 by vishal",
    links: [
      { label: "Product", href: "#product" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
} as const;
