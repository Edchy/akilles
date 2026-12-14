"""Bring a clay picture's ground back to the pictures' one white.

    art/.venv/bin/python art/even-ground.py art/clay/pallof_press@*.png [...]
    art/.venv/bin/python art/even-ground.py --check art/clay/*.png

Some pictures came back on a warm, pinkish or peach ground instead of
#FAFAF8 (PICTURE_WHITE in the app), and show as a tinted box on a white
row. This moves the ground — and the floor shadow, which is the ground
darkened — to that white, and leaves the figure alone: a pixel is moved
as much as it shares the ground's hue, so skin, clothes and kit keep
their colours. Pictures already within 3 of the white are left as they
are. --check only lists how far each one is off.
"""

from __future__ import annotations

import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

WHITE = np.array([250.0, 250.0, 248.0])
CLOSE = 3


def ground(rgb: np.ndarray) -> np.ndarray:
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    return np.median(border, axis=0)


def even(path: str) -> float:
    img = Image.open(path).convert("RGB")
    rgb = np.asarray(img).astype(np.float32)
    g = ground(rgb)
    off = float(np.abs(g - WHITE).max())
    if off <= CLOSE:
        return off
    # The ground is not one colour: it warms towards the middle, or falls off
    # to the corners. Read it where it shows — pixels of the ground's hue,
    # light — and spread that over the figure, broadly, so each pixel is
    # moved by the ground right round it.
    ratio = rgb / np.maximum(g, 1)
    hue = ratio.max(axis=2) - ratio.min(axis=2)
    light = ratio.mean(axis=2)
    seen = ((hue < 0.05) & (light > 0.8)).astype(np.float32)
    reach = max(rgb.shape[:2]) / 16
    held = ndi.gaussian_filter(seen, reach)
    local = np.stack([ndi.gaussian_filter(rgb[..., c] * seen, reach) for c in range(3)], axis=2)
    local = np.where(held[..., None] > 1e-3, local / np.maximum(held, 1e-3)[..., None], g)
    # Where there is no ground near (inside a big figure), the overall ground.
    trust = np.clip(held / 0.15, 0, 1)[..., None]
    local = local * trust + g * (1 - trust)
    # How much a pixel is the ground (or its shadow): its hue, not too dark.
    r2 = rgb / np.maximum(local, 1)
    hue2 = r2.max(axis=2) - r2.min(axis=2)
    share = np.clip(1 - hue2 / 0.08, 0, 1) * np.clip((r2.mean(axis=2) - 0.3) / 0.3, 0, 1)
    moved = np.clip(rgb * (WHITE / np.maximum(local, 1)), 0, 255)
    out = rgb + (moved - rgb) * share[..., None]
    Image.fromarray(out.round().astype(np.uint8)).save(path)
    return off


if __name__ == "__main__":
    check = "--check" in sys.argv
    for p in [a for a in sys.argv[1:] if not a.startswith("--")]:
        if check:
            off = float(np.abs(ground(np.asarray(Image.open(p).convert("RGB")).astype(np.float32)) - WHITE).max())
            if off > CLOSE:
                print(f"{off:5.1f}  {p}")
        else:
            off = even(p)
            if off > CLOSE:
                print(f"evened {off:5.1f}  {p}")
