"""Draw the E8 root system in its Petrie (Coxeter plane) projection, as SVG.

The 240 roots of E8 fall into 8 rings of 30 when projected onto the plane on
which the Coxeter element acts as a rotation by 2pi/30. Two roots are joined by
an edge when their inner product is 1 (they are nearest neighbours on the 4_21
polytope), which gives 6720 edges.

Run from blog/ (needs numpy):

    python3 scripts/e8.py > public/e8.svg            # the page background
    python3 scripts/e8.py --mark > public/favicon.svg  # vertices only: favicon and logo
"""

import itertools
import sys

import numpy as np

# Ring colours, inner to outer, tuned to the site's palette.
RING_COLOURS = [
    "#f5e663",  # yellow
    "#ff9f43",  # orange
    "#ff4d6d",  # red
    "#e0479e",  # magenta
    "#a06cd5",  # violet
    "#4c7dff",  # blue
    "#22d3ee",  # cyan
    "#3ddc84",  # green
]
SIZE = 2000
MARGIN = 40


def roots() -> np.ndarray:
    out = []
    for i, j in itertools.combinations(range(8), 2):
        for si, sj in itertools.product((1, -1), repeat=2):
            v = np.zeros(8)
            v[i], v[j] = si, sj
            out.append(v)
    for signs in itertools.product((0.5, -0.5), repeat=8):
        if sum(s < 0 for s in signs) % 2 == 0:
            out.append(np.array(signs))
    r = np.array(out)
    assert r.shape == (240, 8)
    return r


def simple_roots() -> np.ndarray:
    e = np.eye(8)
    return np.array(
        [
            0.5 * np.array([1, -1, -1, -1, -1, -1, -1, 1]),
            e[0] + e[1],
            e[1] - e[0],
            e[2] - e[1],
            e[3] - e[2],
            e[4] - e[3],
            e[5] - e[4],
            e[6] - e[5],
        ]
    )


def coxeter_plane() -> tuple[np.ndarray, np.ndarray]:
    c = np.eye(8)
    for a in simple_roots():
        c = c @ (np.eye(8) - np.outer(a, a))  # reflection; |a|^2 = 2
    values, vectors = np.linalg.eig(c)
    k = int(np.argmin(np.abs(values - np.exp(2j * np.pi / 30))))
    v = vectors[:, k]
    u, w = v.real, v.imag
    u /= np.linalg.norm(u)
    w -= (w @ u) * u
    w /= np.linalg.norm(w)
    return u, w


def main() -> None:
    r = roots()
    u, w = coxeter_plane()
    xy = np.stack([r @ u, r @ w], axis=1)
    radius = np.linalg.norm(xy, axis=1)
    levels = np.unique(np.round(radius, 6))
    assert len(levels) == 8, levels
    ring = np.searchsorted(levels, np.round(radius, 6))

    scale = (SIZE / 2 - MARGIN) / radius.max()
    pts = xy * scale + SIZE / 2

    edges = [(i, j) for i, j in itertools.combinations(range(240), 2) if abs(r[i] @ r[j] - 1) < 1e-9]
    assert len(edges) == 6720

    if "--mark" in sys.argv:
        # Small sizes: just the 240 vertices, large enough to read as rings.
        dots = "".join(
            f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{22 + k * 2}" fill="{RING_COLOURS[k]}"/>'
            for (x, y), k in zip(pts, ring)
        )
        sys.stdout.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}">{dots}</svg>\n')
        return

    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}">',
        "<title>E8 root system, Petrie projection</title>",
        '<g fill="none" stroke-width="1.1" stroke-opacity="0.32" stroke-linecap="round">',
    ]
    # Group edges by the inner of their two rings so each group shares one stroke colour.
    for k, colour in enumerate(RING_COLOURS):
        d = "".join(
            f"M{pts[i][0]:.1f} {pts[i][1]:.1f}L{pts[j][0]:.1f} {pts[j][1]:.1f}"
            for i, j in edges
            if min(ring[i], ring[j]) == k
        )
        out.append(f'<path stroke="{colour}" d="{d}"/>')
    out.append("</g>")
    out.append('<g stroke="#0b1220" stroke-width="2">')
    for k, colour in enumerate(RING_COLOURS):
        dots = "".join(
            f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{6 + k * 0.9:.1f}"/>' for (x, y), rk in zip(pts, ring) if rk == k
        )
        out.append(f'<g fill="{colour}">{dots}</g>')
    out.append("</g></svg>")
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
