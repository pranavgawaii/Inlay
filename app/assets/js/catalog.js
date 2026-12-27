// Generated from catalog.json by scripts/build-registry.ts
export const components = [
  {
    "id": "halftone",
    "intent": "Halftone hover button",
    "name": "Halftone",
    "alias": "Halftone Button",
    "type": "Buttons",
    "detail": "A white action button with a stippled highlight and an arrow badge.",
    "palette": "Multicolor on lavender",
    "surface": "Paper",
    "usage": "Move the pointer across the white label area or focus the button to reveal the halftone pattern. The arrow changes to a check after activation. Set label and onClick to use it with your own action."
  },
  {
    "id": "sign-in",
    "keywords": "login log in signin authentication",
    "intent": "Rolling text sign-in button",
    "name": "Sign-In Roll",
    "type": "Buttons",
    "detail": "The Inlay sign-in button rolls its letters upward in sequence on hover or keyboard focus.",
    "palette": "Ink and paper",
    "surface": "Paper",
    "usage": "Hover over the button or focus it with Tab to roll the letters. Set label to change the text and onClick to open your own sign-in flow. Reduced motion keeps the label still."
  },
  {
    "id": "lake-castle",
    "intent": "Pixel art castle background",
    "name": "Frostkeep Castle",
    "alias": "Castle",
    "type": "Backgrounds",
    "detail": "A pixel-art castle with independently blinking windows and optional snowfall.",
    "palette": "Indigo, lilac and amber",
    "surface": "Midnight",
    "usage": "Select the tree to start or stop snowfall. With the tree focused, use the left and right arrow keys to steer the wind. With reduced motion enabled, the scene shows a still dusting of snow.",
    "previewHint": "Click the Christmas tree to start snow. Move across the scene to steer the wind.",
    "promptGuidance": "Stagger the window lights and keep them steady with reduced motion. Always render the moonlit night scene, even in a light-themed app. Use the Christmas tree as the snowfall toggle, switch its lights for snowy branches while active, and let the pointer or arrow keys reverse the wind. Preserve roof and ground accumulation and the still reduced-motion state."
  },
  {
    "id": "thought-wave",
    "keywords": "loading dots loader pending reply chatbot typing indicator",
    "intent": "AI thinking indicator",
    "name": "Thought Wave",
    "type": "Loaders",
    "detail": "Two strands of light weave beside a softly shimmering status label.",
    "palette": "Pearl with five accent colors",
    "surface": "Midnight",
    "usage": "Show ThoughtWave while a reply is pending. Use the swatches to preview the wave and shimmer. Set the color prop to Blue, Purple, Red, Orange or Green. The first strand inherits the text color.",
    "promptGuidance": "Keep the status label stable for screen readers. Use staggered CSS motion and a still double wave for reduced motion."
  },
  {
    "id": "web-lens",
    "intent": "Spotlight image reveal",
    "inspiration": {
      "label": "@palakonweb",
      "url": "https://palakonweb.in/"
    },
    "name": "Web Lens",
    "type": "Backgrounds",
    "detail": "A painted Spider-Man banner with a hidden web pattern.",
    "palette": "Scarlet, ink and white",
    "surface": "Midnight",
    "usage": "Move over the silhouette to reveal the suit. Click, tap or press Enter to show the full pattern. Repeat to return to the lens.",
    "previewHint": "Hover over the suit or tap to reveal the full web.",
    "promptGuidance": "Keep the artwork and contours aligned at 3:1. Respect reduced motion and preserve keyboard controls."
  },
  {
    "id": "pool",
    "intent": "Animated koi pond background",
    "name": "Koi Pool",
    "inspiration": {
      "label": "Govvi",
      "url": "https://www.govvi.fun/"
    },
    "type": "Backgrounds",
    "detail": "A mosaic koi swims beneath ripples and shifting sunlight in a blue pool.",
    "palette": "Sky blue, cobalt and porcelain",
    "surface": "Water",
    "usage": "Move the pointer across the water or tap to send out ripples. Press Enter or Space for a ripple in the center. Uses WebGL and respects reduced motion.",
    "previewHint": "Sweep across the water or tap to make a splash."
  },
  {
    "id": "poppy-vale",
    "intent": "Animated meadow background",
    "inspiration": {
      "label": "Backdrops",
      "url": "https://backdrops.fun/daisy-hollow"
    },
    "name": "Poppy Vale",
    "type": "Backgrounds",
    "detail": "A hillside of poppies, a farmhouse and drifting clouds at golden hour.",
    "palette": "Poppy red, wheat and twilight blue",
    "surface": "Meadow",
    "usage": "Brush the field to bend the stems. Click, tap or press Enter to switch between daylight and dusk.",
    "previewHint": "Brush the poppies, then tap for dusk.",
    "promptGuidance": "Keep the rolling breeze independent of the local pointer response. Preserve the accessible dusk toggle and still reduced-motion view."
  },
  {
    "id": "snowdrift",
    "intent": "Interactive snowfall effect",
    "name": "Snowdrift",
    "type": "Backgrounds",
    "detail": "Falling snow collects on a ledge. Sweep it into snowballs and roll them over the edge.",
    "palette": "Charcoal, frost and terracotta",
    "surface": "Midnight",
    "usage": "Sweep along the ledge to roll a base. Drag a second ball above it and release to build a snowman. Toggle snowfall with the snowflake. Pass greeting and children to place the effect above your own content. A fourth ball or enough fresh snowfall crumbles the snowman back into powder.",
    "previewHint": "Roll two snowballs, then drag one above the other and release.",
    "promptGuidance": "Keep snow inside the component, preserve the editable child content and respect reduced motion."
  },
  {
    "id": "folder",
    "intent": "Glass folder with hover previews",
    "mobilePreview": true,
    "name": "CineHub",
    "alias": "Folder Component",
    "type": "Cards",
    "detail": "A frosted glass folder that opens into a shelf of movie posters.",
    "palette": "Blue, purple, red, orange and green",
    "surface": "Paper",
    "usage": "Hover to fan out the posters. Open the folder and tap a side poster or use the arrow keys to bring it forward. Press Escape to close. Choose a color beside the download actions to tint the glass. Pass matching files and covers arrays and handle choices with onSelect. Preview artwork is not included in the download."
  },
  {
    "id": "contribution-heatmap",
    "intent": "Contribution calendar heatmap",
    "mobilePreview": true,
    "name": "Contribution Atlas",
    "alias": "Contribution Calendar",
    "type": "Charts",
    "detail": "Explore GitHub contributions, active days and streaks by username.",
    "palette": "Green, blue, purple, red and orange",
    "surface": "Carbon",
    "usage": "Hover to inspect a day and its week. Click to pin it, or use the arrow keys. Press Escape to clear the selection. The default year spans 53 Sunday-aligned weeks, including the current partial week. Set username to your GitHub handle or search directly. The browser sends the handle to github-contributions-api.jogruber.de for public activity. No API key or Inlay server is needed. Override loadActivity to use your own provider. Pass counts oldest first for offline use."
  },
  {
    "id": "social-links",
    "intent": "Social links with hover arrows",
    "mobilePreview": true,
    "name": "Social Relay",
    "alias": "Social Links",
    "type": "Links",
    "detail": "Social links with an arrow reveal on hover or keyboard focus.",
    "palette": "Inherited",
    "surface": "Transparent",
    "usage": "Replace the link names and destinations with your own. The row wraps on narrow screens, and the arrows appear when a link receives keyboard focus. Set the color prop to match the surrounding theme."
  },
  {
    "id": "voice-note",
    "intent": "Waveform audio player",
    "name": "Voice Memo",
    "alias": "Voice Note",
    "type": "Media",
    "detail": "A seekable audio player with a dotted waveform and three playback speeds.",
    "palette": "Inherited",
    "surface": "Neutral",
    "usage": "Press Play to hear an 18-second morning soundscape. Scrub the waveform or choose 1×, 1.5× or 2×. Pass your audio URL as src and set duration in seconds. Without src the player runs as a silent preview."
  },
  {
    "id": "particle-wordmark",
    "intent": "Interactive particle text",
    "name": "Inlay in Dots",
    "alias": "Dot Matrix Wordmark",
    "type": "Text",
    "detail": "A wordmark made of dots that scatter and spring back.",
    "palette": "Inlay lilac",
    "surface": "Midnight",
    "usage": "Move across the letters to scatter dots and watch them spring back. Press for a pulse of light. Pass wordmark to adapt the lettering. Reduced-motion mode shows a still print."
  },
  {
    "id": "particle-footer",
    "intent": "Animated city skyline footer",
    "mobilePreview": true,
    "name": "Midnight Skyline",
    "alias": "Skyline Footer",
    "type": "Footers",
    "detail": "A city footer with an ASCII skyline, low drifting clouds and Spider-Man on a web.",
    "palette": "Ink on warm paper",
    "surface": "Paper",
    "usage": "Move over the skyline to send Spider-Man swinging. Tap for a ripple. Customize the heading, action and navigation links.",
    "previewHint": "Hover over the city or tap its skyline.",
    "promptGuidance": "Keep the user-supplied Spider-Man design, detailed skyline, pointer interaction, keyboard activation and reduced-motion support."
  },
  {
    "id": "highland-footer",
    "intent": "Animated landscape footer",
    "mobilePreview": true,
    "name": "Highland Express",
    "alias": "Highland Footer",
    "type": "Footers",
    "detail": "A train crosses a stone viaduct below a castle in the Scottish Highlands.",
    "palette": "Parchment, taupe and brass",
    "surface": "Daylight",
    "usage": "Set brand, contactHref and links. Hover or tap the castle to illuminate its windows.",
    "previewHint": "Hover over the castle or tap it to light the windows.",
    "promptGuidance": "Preserve the daylight palette, navigation, mail hover, four carriages and reduced-motion support."
  },
  {
    "id": "tool-stack",
    "intent": "Magnifying app dock",
    "mobilePreview": true,
    "name": "Tool Stack",
    "alias": "Tool Dock",
    "type": "Buttons",
    "detail": "Tool icons lift as you move across the dock. Select one to pin its label.",
    "palette": "Brand colors",
    "surface": "Inherited",
    "usage": "Hover over a tool or use Tab to reveal its name. Select it to pin the label. Pass sound={false} to disable the hover tick."
  },
  {
    "id": "stack-marquee",
    "intent": "Infinite logo marquee",
    "name": "Stack Parade",
    "alias": "Tech Marquee",
    "type": "Tags",
    "detail": "Two rows of technology tags drift in opposite directions.",
    "palette": "Brand colors",
    "surface": "Inherited",
    "usage": "Hover to pause a row. Click a tag to hold its row in place and click again to release it. Pass tools to customize the list."
  },
  {
    "id": "paper-quote",
    "intent": "Paper quote card",
    "name": "Paper Quote",
    "alias": "Quote Card",
    "type": "Cards",
    "detail": "An editable quote and byline on two clipped sheets of paper.",
    "palette": "Graphite and ivory",
    "surface": "Inherited",
    "usage": "Select the quote or author to edit it. Press Escape to finish. Edits stay in this preview until it reloads. Set quote and author for your own page."
  },
  {
    "id": "potterhead",
    "intent": "Animated wizard hat lettering",
    "name": "The Potterhead",
    "type": "Text",
    "detail": "A tilted hat tips above the P as a gold star flashes beside the lettering.",
    "palette": "Walnut and parchment",
    "surface": "Inherited",
    "usage": "Hover, tap or press Enter to tip the hat. Reduced motion uses a color change.",
    "previewHint": "Hover over the lettering or tap the hat."
  },
  {
    "id": "owl-404",
    "intent": "Illustrated 404 page",
    "mobilePreview": true,
    "inspiration": {
      "label": "@palakonweb",
      "url": "https://palakonweb.in/"
    },
    "name": "Owl’s Rest",
    "alias": "Owl’s Rest 404",
    "type": "Pages",
    "detail": "A meadow 404 with a sleeping owl and a crisp Page not found heading.",
    "palette": "Pine green, cream and amber",
    "surface": "Forest",
    "usage": "Use OwlMeadow on a missing-page route and pass recovery actions as children. The artwork is bundled. The scene always uses its light palette. Animation starts paused when reduced motion is enabled.",
    "promptGuidance": "Keep the sleeping owl artwork and pointer-responsive atmosphere. Use the children slot for page-level recovery actions. Respect reduced-motion preferences and preserve the route’s 404 response where applicable.",
    "previewHint": "Sweep the pointer through the foreground to part the grass and attract butterflies."
  }
];
