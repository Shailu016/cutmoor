import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Getting good captions from a recording",
  intro: "The speech model does the typing, but how well it hears you depends on the recording and on a few choices you make before and after.",
  sections: [
    {
      heading: "Which model to download",
      paragraphs: [
        "The model is the part that understands speech. It is downloaded once, kept by your browser, and can be deleted from the tool at any time.",
      ],
      table: {
        headers: ["Model", "Standard", "High accuracy"],
        rows: [
          ["Download", "About 160 MB", "About 800 MB"],
          ["Best for", "One clear voice, a quick first pass", "Fast speech, accents, noise, several people"],
          ["Needs", "A current browser", "Chrome or Edge on a computer with a graphics chip"],
          ["Phones", "Short clips", "Not recommended"],
        ],
      },
    },
    {
      heading: "Five minutes of editing is worth it",
      paragraphs: ["No speech model gets names right every time. Read the text once against the video before you export."],
      bullets: [
        "Put names, brands and technical words in the Names and special words box before you start. It helps more than anything else.",
        "Click a word to hear that moment. Press Enter to change it, and Space inside a word to split it in two.",
        "Hold Alt and press the left or right arrow to move a word by a twentieth of a second.",
        "Marked words are the ones the model was unsure about. Check those first.",
        "For a song, paste the lyrics. The tool then only has to work out the timing.",
      ],
    },
    {
      heading: "Captions people can read on a phone",
      paragraphs: [
        "Most people watch with the sound off, at arm's length. Two or three words at a time in large type suits a fast short video. A lecture or an interview is easier to follow in full lines of up to about 40 characters.",
        "Keep captions out of the lowest part of an upright video, where Instagram, TikTok and YouTube put the title and buttons. The guides in the preview show roughly where that is.",
      ],
      callout: "Fonts, colours and animation exist only in the video with captions burned in. An SRT or VTT file carries words and times, and the player decides how they look.",
    },
    {
      heading: "Burn them in, or keep them separate?",
      paragraphs: [
        "Burn captions in for Reels, Shorts and TikTok, where the style is part of the video. Save an SRT for YouTube, where viewers can switch captions off or have them translated and search engines can read them. Nothing stops you from making both from the same edit.",
      ],
    },
  ],
  faqs: [],
};
