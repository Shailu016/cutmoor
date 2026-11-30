import type { ToolBody } from "../../types";

export const body: ToolBody = {
  title: "Trim video with exact start and end times",
  intro:
    "Trim video keeps one continuous section from a source file. It is made for removing an introduction, ending early, or isolating a moment without building a timeline. The cut is re-encoded for accuracy, so plan the range carefully and check both boundaries in the downloaded result.",
  sections: [
    {
      heading: "What this trimmer can and cannot cut",
      paragraphs: [
        "Enter a start, an end, or both. Cutmoor keeps the range between them and discards everything outside it. This handles head and tail edits, clip extraction, and shortening a recording to a single continuous excerpt.",
        "The tool does not remove a section from the middle, join two remaining pieces, split one file into several outputs, or arrange clips on a timeline. For a middle edit, export the material before and after the unwanted section as two clips and join them in an editor that supports multiple segments.",
      ],
      table: {
        headers: ["Edit", "Possible here?", "Workflow"],
        rows: [
          ["Remove the first 10 seconds", "Yes", "Set Start to 10 and leave End empty or at the file's end."],
          ["Keep only the first 30 seconds", "Yes", "Leave Start at 0:00 and set End to 0:30."],
          ["Keep one 20-second excerpt", "Yes", "Set both boundaries; End must be later than Start."],
          ["Remove a mistake in the middle", "No", "Export the two surrounding pieces, then join them elsewhere."],
          ["Split a long recording into chapters", "No", "Run separate trims from the original for each chapter."],
        ],
      },
    },
    {
      heading: "Enter timecodes the parser understands",
      paragraphs: [
        "The fields accept plain seconds, minutes and seconds, or hours, minutes and seconds. Decimal seconds are allowed. Spaces around the value are ignored. A blank Start is treated as zero; a blank End means “keep the rest” when the source duration is known.",
      ],
      table: {
        headers: ["Input", "Meaning", "Use"],
        rows: [
          ["12", "12 seconds", "A short clip with no minute or hour component."],
          ["0:12", "12 seconds", "The usual minute:second form."],
          ["1:02", "1 minute 2 seconds", "A boundary after the first minute."],
          ["1:02:03", "1 hour 2 minutes 3 seconds", "A long recording."],
          ["0:04.5", "4.5 seconds", "A fractional boundary supported by the parser."],
          ["Blank End", "Through the end of the source", "A start-only trim, provided duration was read."],
        ],
        caption: "Minute and second components use two digits conventionally, but the parser also accepts values such as 1:2.",
      },
      callout:
        "The initial End value is formatted to the nearest second. If the source duration includes a fraction, adjust it if you need to avoid including a final partial second.",
    },
    {
      heading: "How the range becomes an export",
      paragraphs: [
        "Cutmoor converts Start to seconds, subtracts it from End to get the length, and asks FFmpeg to seek to the start and encode that length. The selected video and audio are re-encoded to H.264 and AAC in an MP4 container. There is no resize filter, so the tool is not intended to change the frame dimensions.",
        "Because it re-encodes instead of copying compressed packets, the cut is not snapped to the nearest keyframe. The trade-off is time and a generation of lossy encoding. A short trim can still take longer than expected on a phone, and a low-bitrate source may not improve simply because it was exported again.",
      ],
      table: {
        headers: ["Export property", "Actual setting"],
        rows: [
          ["Container", "MP4 with fast-start layout."],
          ["Video", "H.264, veryfast preset, CRF 22."],
          ["Audio", "AAC at 160 kbps when a supported track is present."],
          ["Range", "Start seek plus the calculated End-minus-Start duration."],
          ["Resolution", "No explicit scale or crop filter."],
          ["Quality controls", "None on this page; settings are fixed."],
        ],
      },
    },
    {
      heading: "A reliable trimming workflow",
      paragraphs: [
        "Use the source player in the output panel to find useful moments, then write the boundaries as timecodes. The panel is a preview and progress area, not a visual timeline with draggable handles. For a precise edit, replay the moments around each boundary before starting the job.",
      ],
      bullets: [
        "1. Load the original file and check the displayed duration. If no duration appears, enter an explicit End instead of relying on a blank one.",
        "2. Play to the first frame you want to keep and note its time. Do the same for the first frame you want to exclude.",
        "3. Enter Start and End. The range preview must show a positive length before the Trim button becomes available.",
        "4. For a start-only edit, clear End. For an end-only edit, leave Start at 0:00.",
        "5. Run the trim and keep the tab active. Progress and the time estimate depend on whether the encoder can measure the job.",
        "6. In the result, check the first and last two seconds, dialogue near the cuts, and the total duration. Download only when those boundaries look and sound right.",
      ],
    },
    {
      heading: "Trim before you spend bytes on compression",
      paragraphs: [
        "Seconds you remove do not need to be encoded, stored, or uploaded. Trimming a ten-minute recording to a two-minute excerpt before compression gives the compressor a much smaller job and avoids spending quality on footage that will not survive the edit.",
        "Keep the original as the master. If the excerpt also needs a new aspect ratio or a smaller file, use the trimmed result for that next step rather than repeatedly processing intermediate downloads. Each re-encode adds a little loss, so avoid exporting the same range more times than necessary.",
      ],
      table: {
        headers: ["Goal", "Order of operations"],
        rows: [
          ["Short social clip", "Trim → resize if needed → compress to the upload limit."],
          ["Compatible excerpt for an older app", "Trim → convert to H.264 MP4."],
          ["Exact clip with no further changes", "Trim once, check it, and keep that export."],
          ["Several chapters from one recording", "Trim each chapter from the unchanged original."],
        ],
      },
    },
    {
      heading: "Troubleshoot ranges, boundaries, and slow jobs",
      paragraphs: [
        "A validation message usually means the range itself is impossible. A short or odd-looking result is more likely to involve source duration, timestamps, or the first and last decodable frames. Read the error and compare the entered times with what the source player shows.",
      ],
      table: {
        headers: ["Symptom", "Likely cause", "Next step"],
        rows: [
          ["“The end time must be after the start time”", "End is equal to or earlier than Start, or a value did not parse.", "Use a supported timecode and keep End later than Start."],
          ["Trim stays disabled with End blank", "The browser did not provide a usable source duration.", "Type an explicit End within the recording."],
          ["The result is shorter than requested", "The requested End is beyond the real end of the file.", "Set End inside the source duration."],
          ["The first frame freezes or flashes black", "The source or boundary decode is unusual.", "Move Start slightly later and inspect the source around that point."],
          ["Speech sounds cut off at a boundary", "The chosen time lands inside a word or the audio needs a boundary check.", "Move the cut into a natural pause and replay both sides."],
          ["The export looks softer", "H.264 re-encoding added a generation of loss.", "Keep the master and avoid compressing the trimmed copy again unless needed."],
          ["The job takes a long time", "The selected range is long and FFmpeg is encoding in the browser.", "Trim a shorter range, close heavy tabs, or use a more capable device."],
        ],
      },
      callout:
        "The tool does not clamp an entered End to the source length. If you type a time beyond the recording, FFmpeg stops when the input ends rather than inventing more footage.",
    },
  ],
  faqs: [
    {
      question: "Which time formats can I enter?",
      answer:
        "Use seconds such as 12, minute:second such as 1:02, or hour:minute:second such as 1:02:03. Decimal seconds such as 0:04.5 are also accepted.",
    },
    {
      question: "Can I trim from a start time to the end of the video?",
      answer:
        "Yes. Enter Start and leave End blank when Cutmoor has read the duration. If duration is unavailable, enter an explicit End time instead.",
    },
    {
      question: "Can I keep only the beginning of a video?",
      answer:
        "Yes. Leave Start at 0:00 and enter the End boundary. For example, Start 0:00 and End 0:30 keeps the first thirty seconds.",
    },
    {
      question: "Why does trimming re-encode the whole selected range?",
      answer:
        "An exact cut needs frames decoded at the requested boundaries rather than copied from nearby keyframes. Cutmoor therefore re-encodes the selected range to H.264 and AAC.",
    },
    {
      question: "Can I trim without any quality loss?",
      answer:
        "Not with this tool. It always re-encodes for accurate boundaries. A single high-quality pass is usually subtle, but it is still lossy and the original should be kept.",
    },
    {
      question: "Why is there no draggable timeline?",
      answer:
        "This is a timecode-based trimmer. Use the source player's controls to locate moments, then type Start and End. It does not offer visual in/out handles or multi-clip editing.",
    },
    {
      question: "Can the trimmed MP4 be larger than the source?",
      answer:
        "Yes. A short excerpt of an efficiently encoded source can still be larger if the original used a lower bitrate or a more efficient codec. Trim changes duration, not guaranteed byte size.",
    },
    {
      question: "Does trimming keep the original audio?",
      answer:
        "It keeps the selected time range of a supported audio track, but re-encodes it to AAC at 160 kbps. Check words near both boundaries before publishing.",
    },
  ],
};
