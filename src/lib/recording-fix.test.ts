// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  BlobSource,
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacket,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Input,
  MkvOutputFormat,
  Output,
  WEBM,
  WebMOutputFormat,
} from "mediabunny";
import { describe, expect, it } from "vitest";
import { fixRecording, inspectRecording } from "./recording-fix";

const SECONDS = 4;
const PICTURES = 30;
const SOUNDS = 50;
/** The four bytes that start the index (Cues) of a WebM. */
const INDEX = Buffer.from([0x1c, 0x53, 0xbb, 0x6b]);

/** What a browser's recorder makes: written front to back, so there is no length and no index. */
async function recording({ picture = true, live = true } = {}): Promise<Blob> {
  const target = new BufferTarget();
  const output = new Output({ format: live ? new WebMOutputFormat({ appendOnly: true }) : new MkvOutputFormat(), target });
  const video = new EncodedVideoPacketSource("vp8");
  const audio = new EncodedAudioPacketSource("opus");
  if (picture) output.addVideoTrack(video);
  output.addAudioTrack(audio);
  await output.start();
  for (let second = 0; second < SECONDS; second += 1) {
    if (picture)
      for (let index = 0; index < PICTURES; index += 1) {
        const data = new Uint8Array(400).fill(second * PICTURES + index);
        await video.add(new EncodedPacket(data, index === 0 ? "key" : "delta", second + index / PICTURES, 1 / PICTURES), { decoderConfig: { codec: "vp8", codedWidth: 320, codedHeight: 180 } });
      }
    for (let index = 0; index < SOUNDS; index += 1) {
      const data = new Uint8Array(90).fill(200 - index);
      await audio.add(new EncodedPacket(data, "key", second + index / SOUNDS, 1 / SOUNDS), { decoderConfig: { codec: "opus", sampleRate: 48_000, numberOfChannels: 1 } });
    }
  }
  await output.finalize();
  const bytes = Buffer.from(target.buffer!);
  // This library ends the file with an index, which a browser does not.
  return new Blob([live ? bytes.subarray(0, bytes.lastIndexOf(INDEX)) : bytes], { type: "video/webm" });
}

async function packets(blob: Blob) {
  const input = new Input({ formats: [WEBM], source: new BlobSource(blob) });
  const read = async (track: Awaited<ReturnType<typeof input.getPrimaryVideoTrack>> | Awaited<ReturnType<typeof input.getPrimaryAudioTrack>>) => {
    const found: string[] = [];
    if (track) for await (const packet of new EncodedPacketSink(track).packets()) found.push(`${packet.timestamp.toFixed(2)} ${packet.type} ${packet.data.length} ${packet.data[0]}`);
    return found;
  };
  return { video: await read(await input.getPrimaryVideoTrack()), audio: await read(await input.getPrimaryAudioTrack()) };
}

/** A file from the sample files page. The two without a length were recorded by Chrome and Firefox. */
const sample = (name: string) => new Blob([new Uint8Array(readFileSync(join(process.cwd(), "public", "samples", "test", name)))]);

const hasIndex = async (blob: Blob) => Buffer.from(await blob.arrayBuffer()).includes(INDEX);

describe("repairing a browser recording", () => {
  it("writes the missing length and index, and copies every packet as it is", async () => {
    const raw = await recording();
    expect((await inspectRecording(raw)).storedSeconds).toBeNull();
    expect(await hasIndex(raw)).toBe(false);

    const fixed = await fixRecording(raw);
    expect(fixed).toMatchObject({ extension: "webm", cutShort: false, video: { codec: "vp8", width: 320, height: 180 }, audio: { codec: "opus", channels: 1 } });
    expect(fixed.blob.type).toBe("video/webm");
    expect(fixed.seconds).toBeCloseTo(SECONDS, 1);
    expect((await inspectRecording(fixed.blob)).storedSeconds).toBeCloseTo(SECONDS, 1);
    expect(await hasIndex(fixed.blob)).toBe(true);

    const before = await packets(raw);
    expect(before.video).toHaveLength(SECONDS * PICTURES);
    expect(before.audio).toHaveLength(SECONDS * SOUNDS);
    expect(await packets(fixed.blob)).toEqual(before);
  });

  it.each(["no-length.webm", "no-length-sound.webm"])("repairs a real one: %s", async (name) => {
    const raw = sample(name);
    expect((await inspectRecording(raw)).storedSeconds).toBeNull();
    const fixed = await fixRecording(raw);
    const { storedSeconds } = await inspectRecording(fixed.blob);
    expect(storedSeconds).toBeGreaterThan(4.9);
    expect(storedSeconds).toBeLessThan(6);
    expect(await hasIndex(fixed.blob)).toBe(true);
    const [before, after] = [await packets(raw), await packets(fixed.blob)];
    expect(before.audio.length).toBeGreaterThan(50);
    const contents = (list: string[]) => list.map((packet) => packet.slice(packet.indexOf(" ")));
    expect([contents(after.video), contents(after.audio)]).toEqual([contents(before.video), contents(before.audio)]);
  });

  it("repairs a recording that holds only sound", async () => {
    const fixed = await fixRecording(await recording({ picture: false }));
    expect(fixed).toMatchObject({ extension: "webm", video: null });
    expect(fixed.blob.type).toBe("audio/webm");
    expect((await inspectRecording(fixed.blob)).storedSeconds).toBeCloseTo(SECONDS, 1);
  });

  it("saves what is there when the file stops in the middle", async () => {
    const raw = await recording();
    const fixed = await fixRecording(raw.slice(0, Math.round(raw.size * 0.6)));
    expect(fixed.seconds).toBeGreaterThan(SECONDS * 0.4);
    expect(fixed.seconds).toBeLessThan(SECONDS * 0.8);
    const [all, kept] = [await packets(raw), await packets(fixed.blob)];
    expect(kept.video.length).toBeGreaterThan(40);
    expect(kept.video).toEqual(all.video.slice(0, kept.video.length));
  });

  it("reads the length of a file that already has one", async () => {
    expect((await inspectRecording(await recording({ live: false }))).storedSeconds).toBeCloseTo(SECONDS, 1);
  });

  it("says so when the file is something else, and stops when asked", async () => {
    await expect(fixRecording(new Blob([new Uint8Array(5000).fill(7)]))).rejects.toThrow("This is not a WebM, MKV, or MP4 file");
    await expect(inspectRecording(sample("cut-off.mp4"))).rejects.toThrow("The part of this file that says what is inside it is missing");
    const raw = await recording();
    await expect(fixRecording(raw, { signal: AbortSignal.abort() })).rejects.toThrow("Cancelled");
  });
});
