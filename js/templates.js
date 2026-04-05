// WireFrame Studio — Template Definitions

globalThis.TEMPLATES = {
  motivational: {
    name: "Motivational",
    icon: "\u{1F9E0}",
    basePrompt: "3D wireframe holographic figure, {color} neon glow, dark background with subtle grid floor, tron aesthetic, cinematic lighting, 9:16 vertical format",
    sceneVariants: [
      "sitting on a couch in a living room, relaxed thoughtful pose, american flag on wall",
      "working intensely at a desk with glowing laptop, focused determination",
      "two figures in a modern kitchen having a deep conversation, neon wall art",
      "single figure standing powerfully on neon grid floor, arms crossed",
      "figure looking at multiple floating holographic screens, technology hub",
      "figure walking through a dark corridor with dramatic side lighting"
    ],
    defaultColor: "cyan"
  },
  story: {
    name: "Story",
    icon: "\u{1F4A1}",
    basePrompt: "3D wireframe holographic characters, {color} neon glow, dark cinematic environment, tron aesthetic, dramatic narrative lighting, 9:16 vertical format",
    sceneVariants: [
      "two figures sitting across from each other at a table, intense discussion",
      "figure standing alone at a window looking out at a neon cityscape",
      "group of three figures in a meeting room with holographic displays",
      "figure running through a dark alley with neon reflections on wet ground",
      "two figures embracing in an emotional moment, soft purple glow",
      "figure sitting on stairs alone, contemplative mood, dim lighting"
    ],
    defaultColor: "purple"
  },
  facts: {
    name: "Facts",
    icon: "\u{26A1}",
    basePrompt: "3D wireframe holographic figure, {color} neon glow, dark tech environment, tron aesthetic, clean futuristic lighting, 9:16 vertical format",
    sceneVariants: [
      "figure standing in front of a massive holographic data display",
      "figure pointing at floating charts and graphs, presenting information",
      "figure surrounded by orbiting data nodes and connection lines",
      "figure in a server room with rows of glowing equipment",
      "figure holding a glowing holographic globe, rotating data",
      "figure at a command center with multiple screens showing statistics"
    ],
    defaultColor: "green"
  },
  dramatic: {
    name: "Dramatic",
    icon: "\u{1F525}",
    basePrompt: "3D wireframe holographic figure, {color} neon glow, dark dramatic environment, tron aesthetic, high contrast cinematic lighting, 9:16 vertical format",
    sceneVariants: [
      "figure standing on edge of a cliff overlooking a neon abyss",
      "figure smashing through a wall of digital barriers, explosive energy",
      "figure meditating in center of a swirling vortex of data particles",
      "figure facing a massive looming shadow figure, confrontation",
      "figure rising from the ground surrounded by energy waves",
      "figure standing in rain on a rooftop, lightning illuminating the scene"
    ],
    defaultColor: "orange"
  }
};

globalThis.COLOR_MAP = {
  "#7dd3fc": "cyan",
  "#c084fc": "purple",
  "#34d399": "green",
  "#fb923c": "orange",
  "#f472b6": "pink"
};

globalThis.FONTS = ["Impact", "Anton", "Bebas Neue", "Oswald", "Montserrat"];

globalThis.ANIMATIONS = ["fade", "zoom", "slide"];
