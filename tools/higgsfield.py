#!/usr/bin/env python3
"""Generate images and videos with the Higgsfield API (pay-per-generation).

Dependency-free (stdlib only). Billed in dollars from the API balance at
console.higgsfield.ai -- NOT the subscription plan credits the official
`higgsfield` CLI / MCP spend.

Credentials live outside the repo, in ~/.keys/rizzher/higgsfield.txt:
    HF_KEY=key-id:key-secret
(or set HF_KEY in the environment). Never print, log or commit it.

Usage:
    python higgsfield.py gen bytedance/seedance-2.5/text-to-video \
        --prompt "..." -p duration=5 -p aspect_ratio=9:16 -p resolution=720p \
        --out ../assets/reels/opener-01

    # image-to-video: a local file is uploaded and passed as image_url
    python higgsfield.py gen <image-to-video endpoint> --image mia.jpg --prompt "..."

    # Genjutsu: recast a real clip with Mia (up to 8 refs; $0.318/s at 480p,
    # $0.681/s at 720p, billed on input seconds). Object swap:
    # higgsfield/genjutsu/object-swap/v1.0
    python higgsfield.py gen higgsfield/genjutsu/motion-transfer/v1.0 \
        --video take.mp4 --ref mia-face.jpeg --ref mia-body.jpeg \
        --prompt "swap the main character to the attached woman" -p resolution=480p

    # Cinema Studio 4.0 (4-30 s, 480p/720p, 9:16, up to 30 image refs as
    # image_urls; optional era, genre, light, pacing, camera_lens,
    # camera_model, color_palette). About $0.21/s at 480p, $0.46/s at 720p.
    python higgsfield.py gen higgsfield/cinema-studio/4.0 --ref mia-face.jpeg \
        --prompt "..." -p aspect_ratio=9:16 -p duration=5 -p light=practicals

    # Silent UGC motion transfer: actor scene image + source hook video.
    # 4-30 s output; about $0.86 for a 3 s hook at 480p (input seconds bill too).
    python higgsfield.py gen bytedance/seedance-2.5/reference-to-video \
        --ref scene.png --ref-video hook.mp4 --prompt "..." \
        -p aspect_ratio=9:16 -p resolution=480p -p duration=4 -p generate_audio=false

    # Actor in a new scene / face swap: up to 16 reference images.
    python higgsfield.py gen marketing-studio/image --ref actor.jpg --prompt "..." \
        -p aspect_ratio=9:16 -p resolution=1k   # quality defaults to low here

    python higgsfield.py status <request_id>
    python higgsfield.py cancel <request_id>

Model endpoint paths come from console.higgsfield.ai. The prompt is saved
next to the output (prompt.json), per marketing/README.md: keep the prompt,
not just the render.
"""
import argparse
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

API = "https://api.higgsfield.ai"
KEY_FILE = Path.home() / ".keys" / "rizzher" / "higgsfield.txt"
TERMINAL = {"completed", "failed", "canceled", "nsfw"}


def load_auth():
    # HF_KEY is "key-id:key-secret" (the official SDK's format); the split
    # HF_API_KEY_ID / HF_API_KEY_SECRET pair is accepted too.
    found = {k: os.environ.get(k) for k in ("HF_KEY", "HF_API_KEY_ID", "HF_API_KEY_SECRET")}
    if not any(found.values()) and KEY_FILE.exists():
        for line in KEY_FILE.read_text(encoding="utf-8-sig").splitlines():
            name, _, value = line.partition("=")
            if name.strip() in found:
                found[name.strip()] = value.strip().strip('"')
    if found["HF_KEY"] and ":" in found["HF_KEY"]:
        return f"Key {found['HF_KEY']}"
    if found["HF_API_KEY_ID"] and found["HF_API_KEY_SECRET"]:
        return f"Key {found['HF_API_KEY_ID']}:{found['HF_API_KEY_SECRET']}"
    sys.exit(f"No usable Higgsfield key. Put HF_KEY=key-id:key-secret in {KEY_FILE}")


def call(method, url, auth=None, body=None, headers=None, data=None):
    headers = dict(headers or {})
    # Cloudflare in front of the API rejects urllib's default User-Agent (403, error 1010).
    headers.setdefault("User-Agent", "vca-tools/1.0")
    if auth:
        headers["Authorization"] = auth
    if body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=120) as res:
            raw = res.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"{method} {url} -> {e.code}: {e.read().decode(errors='replace')}")
    return json.loads(raw) if raw.strip() else {}


def upload(auth, path):
    content_type = mimetypes.guess_type(path)[0] or "image/jpeg"
    slot = call("POST", f"{API}/files/generate-upload-url", auth, {"content_type": content_type})
    # The presigned upload must NOT carry our credentials.
    call("PUT", slot["upload_url"], headers=slot.get("upload_headers", {}),
         data=Path(path).read_bytes())
    return slot["public_url"]


def parse_value(v):
    try:
        return json.loads(v)  # numbers, booleans, lists
    except json.JSONDecodeError:
        return v


def wait(auth, request_id, every=5, limit=1800):
    start = time.time()
    while True:
        status = call("GET", f"{API}/requests/{request_id}/status", auth)
        state = status.get("status")
        print(f"  {state} ({int(time.time() - start)}s)", file=sys.stderr)
        if state in TERMINAL:
            return status
        if time.time() - start > limit:
            sys.exit(f"Timed out; check later with: status {request_id}")
        time.sleep(every)
        every = min(every * 1.5, 20)


def download(status, out):
    urls = [i["url"] for i in status.get("images") or []]
    for key in ("video", "audio"):
        if status.get(key):
            urls.append(status[key]["url"])
    urls += [a["url"] for a in status.get("audios") or []]
    saved = []
    for n, url in enumerate(urls, 1):
        ext = Path(url.split("?")[0]).suffix or ".bin"
        dest = out / f"output-{n}{ext}"
        urllib.request.urlretrieve(url, dest)
        saved.append(str(dest))
    return saved


def describe_video(path):
    # Resolve timelines run at 24 fps: say so when a model delivers anything else.
    import subprocess
    res = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate", "-of", "csv=p=0", path],
                         capture_output=True, text=True)
    if res.returncode:
        return
    w, h, rate = res.stdout.strip().split(",")
    num, den = (int(x) for x in rate.split("/"))
    fps = num / den
    note = "" if abs(fps - 24) < 0.01 else "  <- not 24 fps: conform it in Resolve"
    print(f"  {w}x{h} @ {fps:g} fps{note}", file=sys.stderr)


def cmd_gen(args):
    auth = load_auth()
    body = {k: parse_value(v) for k, v in (p.split("=", 1) for p in args.param)}
    # Marketing Studio's default quality is far pricier: $0.022 at 2k low vs
    # ~$0.29 unset (2026-10-01). Ask for more with -p quality=medium|high.
    if args.endpoint.startswith("marketing-studio/") and "quality" not in body:
        body["quality"] = "low"
    if args.prompt:
        body["prompt"] = args.prompt
    if args.image:
        body["image_url"] = upload(auth, args.image)
    if args.video:
        body["video_url"] = upload(auth, args.video)
    if args.ref:
        body["image_urls"] = [upload(auth, path) for path in args.ref]
    if args.ref_video:
        body["video_urls"] = [upload(auth, path) for path in args.ref_video]
    out = Path(args.out or f"higgsfield-{int(time.time())}")
    out.mkdir(parents=True, exist_ok=True)
    (out / "prompt.json").write_text(json.dumps({"endpoint": args.endpoint, **body}, indent=2))

    sub = call("POST", f"{API}/{args.endpoint.strip('/')}", auth, body)
    request_id = sub["request_id"]
    print(f"submitted {request_id}", file=sys.stderr)
    status = wait(auth, request_id)
    (out / "result.json").write_text(json.dumps(status, indent=2))
    if status["status"] != "completed":
        sys.exit(f"{status['status']}: {status.get('error')}")
    for path in download(status, out):
        print(path)
        if path.endswith((".mp4", ".mov", ".webm")):
            describe_video(path)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("gen", help="submit, wait, download")
    g.add_argument("endpoint", help="e.g. bytedance/seedance-2.0/text-to-video")
    g.add_argument("--prompt")
    g.add_argument("--image", help="local reference image, uploaded as image_url")
    g.add_argument("--video", help="local source video, uploaded as video_url (Genjutsu)")
    g.add_argument("--ref", action="append", default=[],
                   help="local reference image, repeatable, uploaded into image_urls")
    g.add_argument("--ref-video", action="append", default=[],
                   help="local reference video, repeatable, uploaded into video_urls")
    g.add_argument("-p", "--param", action="append", default=[], help="key=value, repeatable")
    g.add_argument("--out", help="output folder")
    for name in ("status", "cancel"):
        s = sub.add_parser(name)
        s.add_argument("request_id")
    args = ap.parse_args()

    if args.cmd == "gen":
        cmd_gen(args)
    elif args.cmd == "status":
        print(json.dumps(call("GET", f"{API}/requests/{args.request_id}/status", load_auth()), indent=2))
    else:
        call("POST", f"{API}/requests/{args.request_id}/cancel", load_auth())
        print("canceled")


if __name__ == "__main__":
    main()
