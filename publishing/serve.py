#!/usr/bin/env python3
"""Serve a built site under the GitHub Pages project prefix."""
from __future__ import annotations

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse


def make_handler(root: Path, prefix: str):
    prefix = "/" + prefix.strip("/")
    root = root.resolve()

    class Handler(SimpleHTTPRequestHandler):
        def translate_path(self, path):
            parsed = urlparse(path)
            rel = unquote(parsed.path)
            if rel.startswith(prefix):
                rel = rel[len(prefix) :] or "/"
            rel = rel.lstrip("/")
            candidate = (root / rel).resolve()
            if root not in candidate.parents and candidate != root:
                return str(root / "404.html")
            if candidate.is_dir():
                index = candidate / "index.html"
                if index.is_file():
                    return str(index)
            if candidate.is_file():
                return str(candidate)
            return str(root / "404.html")

        def log_message(self, fmt, *args):
            return

    return Handler


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--prefix", default="/2028-election-model-site")
    ap.add_argument("--port", type=int, default=8043)
    ap.add_argument("--bind", default="127.0.0.1")
    args = ap.parse_args()
    handler = make_handler(Path(args.dir), args.prefix)
    server = ThreadingHTTPServer((args.bind, args.port), handler)
    print(f"serving {args.dir} at http://{args.bind}:{args.port}{args.prefix}/", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
