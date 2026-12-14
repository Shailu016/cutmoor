/**
 * Screen and camera recordings made by a browser are WebM files that do not state a frame rate. FFmpeg then works with
 * their clock, 1,000 ticks a second, and fills every tick with a copy of the last picture: a 12-second recording
 * becomes 12,000 pictures and the job looks frozen. For such a file the output is told to keep the pictures at their
 * own times, on a grid of 60 a second, without copies.
 */
const MAY_LACK_RATE = /\.(webm|mkv)$/i;
const VIDEO_OUT = /\.(mp4|webm|mov|mkv)$/i;
/** These already decide the rate, or leave the picture out. */
const OWN_RATE = new Set(["-r", "-vsync", "-fps_mode", "-fpsmax", "-vn"]);

/** The inputs worth asking about before this command runs. Empty for every command that cannot be affected. */
export function inputsWithoutRate(command: readonly string[]): string[] {
  const output = command.at(-1) ?? "";
  if (!VIDEO_OUT.test(output) || command.some((part) => OWN_RATE.has(part))) return [];
  if (command.some((part, index) => command[index - 1] === "-c" && part === "copy")) return [];
  return command.filter((part, index) => command[index - 1] === "-i" && MAY_LACK_RATE.test(part));
}

/** True when FFmpeg's description of a file shows the clock in place of a frame rate ("1k tbr"). */
export function lacksRate(lines: readonly string[]): boolean {
  return lines.some((line) => /Stream #.*: Video:.*[\s,]\d+(?:\.\d+)?k tbr/.test(line));
}

export function withSteadyRate(command: readonly string[]): string[] {
  return [...command.slice(0, -1), "-fpsmax", "60", "-vsync", "vfr", command.at(-1) as string];
}
