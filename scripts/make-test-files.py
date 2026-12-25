"""Makes the awkward test files offered in the guide /guides/sample-files, in public/samples/test.

The pictures come from our own sample clip (scripts/make-sample.mjs) and the sounds are made here, so nothing is
downloaded and the files are ours to give away. Each has one thing that trips up uploads, players or converters.

    python scripts/make-test-files.py

Needs Pillow, and ffmpeg with libx264, libx265, libsvtav1, libvpx, libopus, libmp3lame, libaom and libjxl.
FONT names the font of the clock on the video. Two files cannot be made here, because only a browser makes them:
no-length.webm (Chrome) and no-length-sound.webm (Firefox), recorded with MediaRecorder.start(1000). They are kept.

A test (src/content/sample-files.test.ts) compares every file with its size in the guide and with SHA256SUMS.txt.
"""
import hashlib
import os
import struct
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
CLIP = ROOT / "public" / "samples" / "sample-clip.mp4"
OUT = ROOT / "public" / "samples" / "test"
WORK = tempfile.TemporaryDirectory(prefix="cutmoor-files-")
TMP = Path(WORK.name)
FONT = os.environ.get("FONT", "C:/Windows/Fonts/consolab.ttf").replace(":", "\\:")
OUT.mkdir(parents=True, exist_ok=True)


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def clock(size):
    return f"drawtext=fontfile='{FONT}':text='%{{pts\\:hms}}  picture %{{n}}':x=12:y=12:fontsize={size}:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6"


# ---- video: five seconds with a clock, and a beep each second that changes sides ----
BEEPS = "aevalsrc=exprs='0.5*sin(2*PI*880*t)*lt(mod(t,2),0.1)|0.5*sin(2*PI*880*t)*lt(mod(t+1,2),0.1)':s=48000:d=5"
MASTER = TMP / "master.mkv"
ffmpeg("-t", 5, "-i", CLIP, "-f", "lavfi", "-i", BEEPS, "-map", "0:v", "-map", "1:a", "-vf", f"scale=640:360:flags=lanczos,{clock(22)}", "-c:v", "ffv1", "-c:a", "pcm_s16le", MASTER)

H264 = ["-c:v", "libx264", "-preset", "veryslow", "-crf", 31, "-pix_fmt", "yuv420p"]
AAC = ["-c:a", "aac", "-b:a", "48k"]
OPUS = ["-c:a", "libopus", "-b:a", "32k"]
FRONT = ["-movflags", "+faststart"]
NORMAL = OUT / "normal.mp4"

ffmpeg("-i", MASTER, *H264, *AAC, *FRONT, NORMAL)
ffmpeg("-i", NORMAL, "-c", "copy", OUT / "index-at-end.mp4")
# As a phone held upright does it: the pixels lie on their side, and a note tells players to turn them back.
ffmpeg("-t", 5, "-i", CLIP, "-f", "lavfi", "-i", BEEPS, "-map", "0:v", "-map", "1:a", "-vf", f"crop=404:720,scale=360:640:flags=lanczos,setsar=1,{clock(16)},transpose=1", *H264, *AAC, TMP / "side.mp4")
ffmpeg("-display_rotation", 90, "-i", TMP / "side.mp4", "-c", "copy", *FRONT, OUT / "rotated-90.mp4")
ffmpeg("-i", NORMAL, "-c:v", "copy", "-an", *FRONT, OUT / "no-sound.mp4")
# All pictures for two seconds, then only one in six, then all again.
ffmpeg("-i", MASTER, "-vf", "select='if(between(t,2,3.5),not(mod(n,6)),1)'", "-fps_mode", "vfr", *H264, *AAC, *FRONT, OUT / "variable-frame-rate.mp4")
ffmpeg("-i", MASTER, "-c:v", "libx265", "-preset", "slow", "-crf", 33, "-pix_fmt", "yuv420p10le", "-tag:v", "hvc1", "-x265-params", "log-level=error", *AAC, *FRONT, OUT / "hevc-10bit.mp4")
ffmpeg("-i", MASTER, "-c:v", "libsvtav1", "-preset", 4, "-crf", 48, "-pix_fmt", "yuv420p", *OPUS, OUT / "av1.webm")
ffmpeg("-i", MASTER, "-vf", "scale=321:181:flags=lanczos,setsar=1", "-c:v", "libvpx-vp9", "-b:v", 0, "-crf", 42, *OPUS, OUT / "odd-size.webm")
ffmpeg("-i", MASTER, "-vf", "scale=320:180", "-c:v", "mpeg4", "-vtag", "XVID", "-q:v", 9, "-c:a", "libmp3lame", "-b:a", "48k", OUT / "old-xvid.avi")
ffmpeg("-t", 0.75, "-i", MASTER, "-vf", "scale=320:180", "-c:v", "prores_ks", "-profile:v", 0, "-vendor", "apl0", "-an", OUT / "prores.mov")
ffmpeg("-f", "lavfi", "-i", "color=c=0x0b5f6e:s=320x180:r=1/10:d=3600", "-vf", clock(16), "-c:v", "libx264", "-preset", "veryslow", "-crf", 34, "-pix_fmt", "yuv420p", *FRONT, OUT / "one-hour.mp4")
CIRCLE = "color=c=black:s=320x180:r=24:d=2,format=yuva444p,geq=lum='170':cb='70':cr='190':a='255*clip(52-hypot(X-160-90*sin(PI*T),Y-90),0,1)'"
ffmpeg("-f", "lavfi", "-i", CIRCLE, "-pix_fmt", "yuva420p", "-c:v", "libvpx-vp9", "-b:v", 0, "-crf", 30, "-auto-alt-ref", 0, OUT / "transparent.webm")

(TMP / "words.srt").write_text("1\n00:00:00,500 --> 00:00:02,000\nFirst line\n\n2\n00:00:02,500 --> 00:00:04,500\nSecond line\n", encoding="utf8")
LOW = "aevalsrc=exprs='0.5*sin(2*PI*330*t)*lt(mod(t,1),0.1)':s=48000:d=5"
ffmpeg("-i", NORMAL, "-f", "lavfi", "-i", LOW, "-i", TMP / "words.srt", "-map", "0:v", "-map", "0:a", "-map", "1:a", "-map", "2:s", "-c:v", "copy", *AAC, "-c:s", "srt",
       "-metadata:s:a:0", "language=eng", "-metadata:s:a:0", "title=High beeps", "-metadata:s:a:1", "language=hin", "-metadata:s:a:1", "title=Low beeps", "-metadata:s:s:0", "language=eng", OUT / "two-soundtracks.mkv")

whole = (OUT / "index-at-end.mp4").read_bytes()
(OUT / "cut-off.mp4").write_bytes(whole[: len(whole) * 6 // 10])


# ---- pictures: one frame of the clip ----
ffmpeg("-ss", 1.5, "-i", CLIP, "-frames:v", 1, "-vf", "scale=800:450:flags=lanczos", TMP / "still.png")
STILL = Image.open(TMP / "still.png").convert("RGB")


def exif(tags, gps=None):
    """A small EXIF block. Each tag is (number, type, value); type 2 is text, 3 a number, 5 a list of fractions."""

    def table(entries, start):
        rows, data = b"", b""
        for tag, kind, value in sorted(entries):
            if kind == 2:
                raw = value.encode("ascii") + b"\0"
                count = len(raw)
            elif kind == 3:
                raw, count = struct.pack("<HH", value, 0), 1
            elif kind == 4:
                raw, count = struct.pack("<I", value), 1
            else:
                raw, count = b"".join(struct.pack("<II", *pair) for pair in value), len(value)
            if len(raw) > 4:
                position = start + 2 + 12 * len(entries) + 4 + len(data)
                data += raw + b"\0" * (len(raw) % 2)
                raw = struct.pack("<I", position)
            rows += struct.pack("<HHI", tag, kind, count) + raw.ljust(4, b"\0")
        return struct.pack("<H", len(entries)) + rows + struct.pack("<I", 0) + data

    if gps:
        size = len(table([*tags, (0x8825, 4, 0)], 8))
        body = table([*tags, (0x8825, 4, 8 + size)], 8) + table(gps, 8 + size)
    else:
        body = table(tags, 8)
    return b"Exif\0\0II*\0\x08\0\0\0" + body


STILL.save(OUT / "progressive.jpg", quality=72, progressive=True)
STILL.convert("CMYK").save(OUT / "cmyk.jpg", quality=60)
# The pixels lie on their left side, and the note says: turn a quarter to the right.
STILL.transpose(Image.Transpose.ROTATE_90).save(OUT / "rotated-exif.jpg", quality=72, exif=exif([(0x0112, 3, 6)]))
EVEREST = [(1, 2, "N"), (2, 5, [(27, 1), (59, 1), (17, 1)]), (3, 2, "E"), (4, 5, [(86, 1), (55, 1), (31, 1)])]
STILL.save(OUT / "with-location.jpg", quality=72, exif=exif([(0x010F, 2, "Cutmoor"), (0x0110, 2, "Pretend phone"), (0x0132, 2, "2026:12:25 12:00:00")], EVEREST))
STILL.resize((400, 225), Image.Resampling.LANCZOS).quantize(64).save(OUT / "really-a-png.jpg", format="PNG", optimize=True)

ffmpeg("-i", TMP / "still.png", "-c:v", "libaom-av1", "-still-picture", 1, "-crf", 34, "-pix_fmt", "yuv420p", OUT / "photo.avif")
ffmpeg("-i", TMP / "still.png", "-c:v", "libjxl", "-distance", 2.5, OUT / "photo.jxl")


def heic(picture, path, crf):
    """A HEIC still from one HEVC picture, stored in one piece. A phone stores the same kind of picture in tiles."""
    raw = TMP / "still.hevc"
    ffmpeg("-i", picture, "-vf", "scale=out_range=full:out_color_matrix=bt601,format=yuv420p", "-c:v", "libx265", "-x265-params",
           f"crf={crf}:keyint=1:info=0:annexb=1:repeat-headers=1:aud=0:range=full:colorprim=bt709:transfer=iec61966-2-1:colormatrix=smpte170m:total-frames=1:still-picture=1:log-level=error", "-f", "hevc", raw)
    width, height = Image.open(picture).size
    parts = [part.rstrip(b"\0") for part in raw.read_bytes().split(b"\0\0\1") if part.strip(b"\0")]
    kind = lambda nal: (nal[0] >> 1) & 0x3F
    of = lambda number: [nal for nal in parts if kind(nal) == number]
    plain = bytearray()
    for byte in of(33)[0]:
        if not (byte == 3 and plain[-2:] == b"\0\0"):
            plain.append(byte)
    config = struct.pack(">B", 1) + bytes(plain[3:15]) + struct.pack(">HBBBBHBB", 0xF000, 0xFC, 0xFD, 0xF8, 0xF8, 0, 0x0F, 3)
    for number in (32, 33, 34):
        config += struct.pack(">BH", 0x80 | number, len(of(number))) + b"".join(struct.pack(">H", len(nal)) + nal for nal in of(number))
    box = lambda name, data: struct.pack(">I", 8 + len(data)) + name + data
    full = lambda name, version, data: box(name, struct.pack(">I", version << 24) + data)
    item = b"".join(struct.pack(">I", len(nal)) + nal for nal in parts if kind(nal) < 32)
    properties = [box(b"hvcC", config), full(b"ispe", 0, struct.pack(">II", width, height)), box(b"colr", b"nclx" + struct.pack(">HHHB", 1, 13, 6, 0x80)), full(b"pixi", 0, bytes([3, 8, 8, 8]))]
    use = full(b"ipma", 0, struct.pack(">IHB", 1, 1, len(properties)) + bytes([0x81, 2, 3, 4]))
    head = box(b"ftyp", b"heic" + struct.pack(">I", 0) + b"mif1heic")

    def meta(offset):
        place = full(b"iloc", 0, bytes([0x44, 0]) + struct.pack(">HHHHII", 1, 1, 0, 1, offset, len(item)))
        entry = full(b"infe", 2, struct.pack(">HH", 1, 0) + b"hvc1\0")
        return full(b"meta", 0, full(b"hdlr", 0, bytes(4) + b"pict" + bytes(13)) + full(b"pitm", 0, struct.pack(">H", 1)) + place + full(b"iinf", 0, struct.pack(">H", 1) + entry) + box(b"iprp", box(b"ipco", b"".join(properties)) + use))

    path.write_bytes(head + meta(len(head) + len(meta(0)) + 8) + box(b"mdat", item))


heic(TMP / "still.png", OUT / "photo.heic", 32)

# A soft-edged disc on nothing, 16 bits a channel.
ffmpeg("-f", "lavfi", "-i", "color=c=black:s=240x240:d=1,format=rgba64be,geq=r='65535':g='35000+X*60':b='23000':a='65535*clip((105-hypot(X-120,Y-120))/12,0,1)'", "-frames:v", 1, "-pix_fmt", "rgba64be", OUT / "transparent-16bit.png")


def dot(step):
    frame = Image.new("RGBA", (240, 135), (0, 0, 0, 0))
    ImageDraw.Draw(frame).ellipse([10 + step * 16, 45, 54 + step * 16, 89], fill=(255, 138, 92, 255))
    return frame


DOTS = [dot(step) for step in [*range(12), *range(10, 0, -1)]]
DOTS[0].save(OUT / "animated.webp", save_all=True, append_images=DOTS[1:], duration=60, loop=0, lossless=True)
DOTS[0].save(OUT / "animated.png", save_all=True, append_images=DOTS[1:], duration=60, loop=0, optimize=True)
DOTS[0].save(OUT / "animated.gif", save_all=True, append_images=DOTS[1:], duration=60, loop=0, disposal=2, transparency=0)

HUGE = Image.new("1", (12000, 8000), 1)
pen = ImageDraw.Draw(HUGE)
for edge in range(0, 12000, 1000):
    pen.line([(edge, 0), (edge, 8000)], fill=0, width=20)
    pen.line([(0, edge), (12000, edge)], fill=0, width=20)
HUGE.save(OUT / "huge-12000x8000.png", optimize=True)

# No line break in it: Git on Windows changes those, and then the published fingerprint would be wrong.
(OUT / "no-size.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#0b5f6e"/><circle cx="320" cy="180" r="110" fill="#ff8a5c"/></svg>', encoding="utf8")

# ---- sound ----
ffmpeg("-f", "lavfi", "-i", BEEPS.replace("s=48000", "s=96000"), "-c:a", "flac", "-sample_fmt", "s32", "-compression_level", 12, OUT / "studio-24bit-96khz.flac")
ffmpeg("-t", 4, "-i", CLIP, "-vn", "-ac", 1, "-ar", 8000, "-c:a", "pcm_u8", OUT / "phone-8khz.wav")
# One beep after another from each speaker. The fourth channel is the subwoofer, so its beep is low.
SIDES = "|".join(f"0.5*sin(2*PI*{60 if side == 3 else 440 + 110 * side}*t)*between(t,{side}*0.8,{side}*0.8+0.4)" for side in range(6))
ffmpeg("-f", "lavfi", "-i", f"aevalsrc=exprs='{SIDES}':s=48000:d=5:c=5.1", "-c:a", "aac", "-b:a", "96k", *FRONT, OUT / "surround.m4a")
# Four seconds of silence and then music, so the first part says nothing about the rest.
ffmpeg("-i", CLIP, "-vn", "-af", "adelay=4000:all=1", "-c:a", "libmp3lame", "-q:a", 6, "-write_xing", 0, "-id3v2_version", 0, OUT / "no-header.mp3")
STILL.resize((200, 112)).crop((44, 0, 156, 112)).save(TMP / "cover.jpg", quality=70)
ffmpeg("-t", 4, "-i", CLIP, "-i", TMP / "cover.jpg", "-map", "0:a", "-map", "1:v", "-c:v", "copy", "-disposition:v", "attached_pic", "-c:a", "libmp3lame", "-b:a", "64k", "-metadata", "title=Lake", "-metadata", "artist=Cutmoor", OUT / "with-cover.mp3")
ffmpeg("-t", 5, "-i", CLIP, "-vn", "-ac", 1, "-c:a", "libopus", "-b:a", "24k", OUT / "voice-message.opus")

# ---- subtitles in the letters Windows used before Unicode ----
(OUT / "old-encoding.srt").write_bytes("1\r\n00:00:01,000 --> 00:00:02,500\r\nCafé, naïve, Straße\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,500\r\n“Curly quotes” cost 5 €\r\n".encode("cp1252"))

files = sorted(path for path in OUT.iterdir() if path.name != "SHA256SUMS.txt")
(OUT / "SHA256SUMS.txt").write_text("".join(f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n" for path in files), encoding="utf8", newline="\n")
for path in files:
    print(f"{path.stat().st_size:>9,}  {path.name}")
print(f"{sum(path.stat().st_size for path in files):>9,}  in {len(files)} files")
