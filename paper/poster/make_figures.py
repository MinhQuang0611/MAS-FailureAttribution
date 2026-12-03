"""
Poster figures for SOICT 2026 paper 8526, drawn at their printed A0 size.

    python paper/poster/make_figures.py

Writes assets/fig1_inert_stage.png, assets/fig2_preflight.png and
assets/fig3_activity.png (300 dpi).

All figures are placed on the poster at 1:1, so the font sizes below are the
printed point sizes. The poster body is 34 pt; nothing in a figure goes below
21 pt so the figures still read from a metre away.

The run logs are not needed: every number below is a count reported in
paper/camera_ready/Source/soict2026.tex. The DB group (300 instances) splits
into 226 instances the Selector left inert and 74 it pruned, identically under
both backbones; EX and failures per cell follow from the paper's
"EX 54.1% against 74.8%" (gpt-5.6-luna), "48.6% against 73.0%" (Qwen2.5-14B),
and the failure counts 0/57, 6/34, 0/61, 16/38.
"""
from __future__ import annotations

import math
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Patch, Polygon

OUT = Path(__file__).resolve().parent / "assets"
OUT.mkdir(exist_ok=True)

CORAL, CORAL_LT = "#F47051", "#FDE3DB"
GREY, GREY_LT, GREY_BAR = "#595959", "#E1E3DE", "#9A9A9A"
INK = "#000000"

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Times New Roman", "DejaVu Serif"],
    "mathtext.fontset": "stix",
    "text.color": INK,
    "axes.labelcolor": INK,
    "xtick.color": INK,
    "ytick.color": INK,
})


def box(ax, x, y, w, h, fc, ec, lw=2.5, ls="-", r=0.12, z=2):
    p = FancyBboxPatch((x, y), w, h, boxstyle=f"round,pad=0,rounding_size={r}",
                       fc=fc, ec=ec, lw=lw, ls=ls, zorder=z)
    ax.add_patch(p)
    return p


def arrow(ax, x0, y0, x1, y1, color=INK, lw=3, z=3):
    ax.annotate("", xy=(x1, y1), xytext=(x0, y0), zorder=z,
                arrowprops=dict(arrowstyle="-|>,head_length=0.7,head_width=0.35", color=color, lw=lw,
                                shrinkA=0, shrinkB=0))


# ----------------------------------------------------------------------------
# Fig 1: the inert-stage mechanism (redrawn from the paper's Figure 1)
# ----------------------------------------------------------------------------
def fig1() -> None:
    W, H = 13.8, 8.6  # make_poster.js assumes this aspect
    fig = plt.figure(figsize=(W, H))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(0, H)
    ax.axis("off")

    # question card
    QY0 = 6.95
    box(ax, 0.02, QY0, W - 0.04, H - 0.02 - QY0, GREY_LT, GREY_LT, lw=0)
    ax.text(0.3, 8.36, "Question", fontsize=25, fontweight="bold", va="top")
    ax.text(1.95, 8.36, "on world_1 (4 tables, 26 columns): “What are the Asian countries\n"
            "which have a population larger than that of every country in Africa?”",
            fontsize=25, va="top", linespacing=1.12)
    ax.text(0.3, 7.3, "Schema perturbation:", fontsize=25, fontweight="bold", color=CORAL, va="center")
    ax.text(3.95, 7.3, "population → popn,  continent → cont", fontsize=25, color=CORAL, va="center")

    # pipeline
    BW, BH, Y = 2.95, 1.5, 4.7
    gap = (W - 4 * BW) / 3
    xs = [i * (BW + gap) for i in range(4)]
    stages = [("Intent", "agent"), ("Schema", "Selector"), ("Skeleton", "agent"), ("Execution", "agent")]
    arrow(ax, xs[0] + BW / 2, QY0, xs[0] + BW / 2, Y + BH + 0.03)
    for i, ((name, role), x) in enumerate(zip(stages, xs)):
        if i == 1:
            box(ax, x, Y, BW, BH, CORAL_LT, CORAL, lw=3.5, ls=(0, (4, 2)))
        elif i == 2:
            box(ax, x, Y, BW, BH, GREY_LT, INK, lw=3.5)
        else:
            box(ax, x, Y, BW, BH, "white", INK, lw=2.5)
        ax.text(x + BW / 2, Y + BH * 0.62, f"{i + 1}. {name}", fontsize=28, fontweight="bold",
                ha="center", va="center")
        ax.text(x + BW / 2, Y + BH * 0.26, role, fontsize=23, style="italic", ha="center", va="center", color=GREY)
        if i < 3:
            arrow(ax, x + BW + 0.05, Y + BH / 2, x + BW + gap - 0.05, Y + BH / 2)
    # tags above stages 2 and 3, clear of the box outline
    for x, label, fc in ((xs[1], "fault injected here", CORAL), (xs[2], "Attr blames this stage", INK)):
        ax.text(x + BW / 2, Y + BH + 0.33, label, fontsize=21, color="white", ha="center", va="center",
                fontweight="bold", bbox=dict(boxstyle="round,pad=0.3,rounding_size=0.15", fc=fc, ec="none"),
                zorder=4)

    # zoom panel under the Selector
    PX0, PX1, PY0, PY1 = 0.02, 9.05, 0.03, 4.05
    ax.add_patch(Polygon([[xs[1] + 0.15, Y], [xs[1] + BW - 0.15, Y], [PX1 - 0.4, PY1], [PX0 + 0.4, PY1]],
                         closed=True, fc=CORAL_LT, ec="none", alpha=0.55, zorder=1))
    box(ax, PX0, PY0, PX1 - PX0, PY1 - PY0, "white", CORAL, lw=2.5, ls=(0, (4, 2)), r=0.15)
    tables = [("city", "5", None), ("country", "15", "popn, cont"), ("countrylanguage", "4", None),
              ("sqlite_sequence", "2", None)]
    CW, CH, CG = 3.85, 0.52, 0.08
    MID = PX0 + (PX1 - PX0) / 2
    for gx, title in ((0.25, "Input: full schema"), (PX1 - 0.23 - CW, "Output: unchanged")):
        ax.text(gx, PY1 - 0.33, title, fontsize=24, fontweight="bold", va="center")
        for k, (t, n, extra) in enumerate(tables):
            cy = PY1 - 0.72 - CH - k * (CH + CG)
            box(ax, gx, cy, CW, CH, GREY_LT, GREY, lw=1.2, r=0.08)
            ax.text(gx + 0.13, cy + CH / 2, t, fontsize=22, va="center")
            if extra:
                ax.text(gx + 1.28, cy + CH / 2, extra, fontsize=22, va="center", color=CORAL, style="italic")
            ax.text(gx + CW - 0.13, cy + CH / 2, f"{n} cols", fontsize=21, va="center", ha="right", color=GREY)
    rows_mid = PY1 - 0.72 - 2 * CH - 1.5 * CG
    ax.text(MID, rows_mid, "≡", fontsize=64, color=CORAL, ha="center", va="center", fontweight="bold")
    ax.text(MID, PY0 + 0.47,
            "26 columns over 4 tables is below the pruning threshold\n"
            r"($\lfloor$cols / tables$\rfloor$ > 6 or cols > 30): nothing is pruned, so no decision",
            fontsize=22, ha="center", va="center", linespacing=1.15)

    # Attr callout under Skeleton / Execution; its arrow rises from the callout itself
    QX0 = 9.3
    box(ax, QX0, PY0, W - QX0 - 0.02, PY1 - PY0, GREY_LT, GREY_LT, lw=0, r=0.15)
    arrow_x = QX0 + 0.5
    arrow(ax, arrow_x, PY1 + 0.02, arrow_x, Y - 0.04, color=INK, lw=3)
    ax.text(QX0 + 0.25, PY1 - 0.33, "What Attr reads, in order", fontsize=24, fontweight="bold", va="center")
    # rules (i)-(iv) of Sec. 3.2; Attr returned Skeleton, so (i)-(iii) all said no
    steps = [("(i) Schema?  no", "nothing was pruned"),
             ("(ii) Execution?  no", "no engine error"),
             ("(iii) Intent?  no", "≥ 50% word overlap"),
             ("(iv) Skeleton", "blamed by elimination")]
    y = PY1 - 0.72
    for head, body in steps:
        c = CORAL if "Skeleton" in head else INK
        ax.text(QX0 + 0.25, y, head, fontsize=23, fontweight="bold", va="top", color=c)
        ax.text(QX0 + 0.25, y - 0.37, body, fontsize=22, va="top", color=c)
        y -= 0.83
    fig.savefig(OUT / "fig1_inert_stage.png", dpi=300, facecolor="white")
    plt.close(fig)
    print("wrote", OUT / "fig1_inert_stage.png")


# ----------------------------------------------------------------------------
# Fig 2: the attributability pre-flight check (the paper's Table 1 box)
# ----------------------------------------------------------------------------
def fig2() -> None:
    W, H = 11.3, 7.0  # make_poster.js assumes this aspect
    fig = plt.figure(figsize=(W, H))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(0, H)
    ax.axis("off")

    steps = [
        ("Activity", "(A2)", "Did the stage change its input?",
         "no detector can\nattribute to it"),
        ("Separability", "(A3)", "Does φ differ between failing\nand passing runs? (Fisher)",
         "no detector keyed\non φ separates"),
        ("Chance", "", "Report accuracy beside the constant classifier and κ", None),
    ]
    CH, GAP, OH = 1.45, 0.45, 1.1
    renderer = fig.canvas.get_renderer()
    SPLIT = 6.95  # left: the question; right: the stop condition
    BX = 0.62  # badge centre, and the x of the "yes" arrows
    y = H - 0.08
    for i, (name, tag, q, stop) in enumerate(steps):
        y0 = y - CH
        box(ax, 0.03, y0, W - 0.06, CH, "white", INK, lw=2.5, r=0.14)
        if stop:
            box(ax, SPLIT, y0 + 0.1, W - 0.06 - SPLIT - 0.07, CH - 0.2, CORAL_LT, CORAL_LT, lw=0, r=0.1, z=2.5)
            ax.text(SPLIT + 0.25, y0 + CH - 0.36, "if no, stop:", fontsize=21, style="italic", color=CORAL,
                    va="center", zorder=4)
            ax.text(SPLIT + 0.25, y0 + CH - 0.58, stop, fontsize=23, fontweight="bold", color=CORAL,
                    va="top", linespacing=1.05, zorder=4)
        ax.add_patch(plt.Circle((BX, y0 + CH / 2), 0.36, fc=CORAL, ec="none", zorder=4))
        ax.text(BX, y0 + CH / 2, str(i + 1), fontsize=30, fontweight="bold", color="white",
                ha="center", va="center", zorder=5)
        t = ax.text(1.2, y0 + CH - 0.36, name, fontsize=28, fontweight="bold", va="center", zorder=4)
        if tag:  # place the tag right after the name, measured in data units
            bb = t.get_window_extent(renderer).transformed(ax.transData.inverted())
            ax.text(bb.x1 + 0.15, y0 + CH - 0.36, tag, fontsize=23, color=GREY, va="center", zorder=4)
        ax.text(1.2, y0 + CH - 0.72, q, fontsize=23, va="top", linespacing=1.1, zorder=4)
        arrow(ax, BX, y0 - 0.02, BX, y0 - GAP + 0.03)
        ax.text(BX + 0.18, y0 - GAP / 2, "yes" if stop else "pass", fontsize=21, style="italic",
                va="center", color=GREY)
        y = y0 - GAP
    box(ax, 0.03, y - OH, W - 0.06, OH, GREY_LT, INK, lw=2.5, r=0.14)
    ax.text(W / 2, y - OH / 2, "All three pass: a stage-targeted detector\nor repair is worth building",
            fontsize=25, fontweight="bold", ha="center", va="center", linespacing=1.1)
    fig.savefig(OUT / "fig2_preflight.png", dpi=300, facecolor="white")
    plt.close(fig)
    print("wrote", OUT / "fig2_preflight.png")


# ----------------------------------------------------------------------------
# Fig 3: DB group split by Selector activity (the paper's fig_activity design)
# ----------------------------------------------------------------------------
def wilson(k: int, n: int, z: float = 1.96):
    p = k / n
    den = 1 + z * z / n
    c = (p + z * z / (2 * n)) / den
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return c - h, c + h


def fig3() -> None:
    # (correct, instances) for EX and (schema hits, failures) for recall
    data = {
        "gpt-5.6-luna": {"inert": dict(ex=(169, 226), rec=(0, 57)), "pruned": dict(ex=(40, 74), rec=(6, 34))},
        "Qwen2.5-14B": {"inert": dict(ex=(165, 226), rec=(0, 61)), "pruned": dict(ex=(36, 74), rec=(16, 38))},
    }
    colors = {"inert": GREY_BAR, "pruned": CORAL}
    fig, axes = plt.subplots(1, 2, figsize=(11.3, 6.3))  # make_poster.js assumes this aspect
    w = 0.38
    for ax, key, title, ymax, step in (
        (axes[0], "ex", "(a) execution accuracy (%)", 100, 20),
        (axes[1], "rec", "(b) schema recall on failures (%)", 70, 10),
    ):
        for j, bb in enumerate(data):
            for k, act in enumerate(("inert", "pruned")):
                num, den = data[bb][act][key]
                v = 100 * num / den
                lo, hi = wilson(num, den)
                x = j + (k - 0.5) * (w + 0.04)
                ax.bar(x, v, w, color=colors[act], edgecolor="none", zorder=3)
                if num == 0:  # a zero-height bar is invisible: mark it on the axis
                    ax.bar(x, 0.012 * ymax, w, color=colors[act], edgecolor="none", zorder=3)
                ax.errorbar(x, v, yerr=[[v - 100 * lo], [100 * hi - v]], fmt="none", ecolor=INK,
                            elinewidth=1.8, capsize=7, capthick=1.8, zorder=4)
                ax.text(x, 100 * hi + 0.012 * ymax, f"{num}/{den}", ha="center", va="bottom", fontsize=21)
        ax.set_xticks([0, 1])
        ax.set_xticklabels(list(data), fontsize=23)
        ax.set_yticks(range(0, ymax + 1, step))
        ax.tick_params(axis="y", labelsize=21, width=1.2, length=6)
        ax.tick_params(axis="x", length=0, pad=8)
        ax.set_ylim(0, ymax)
        ax.set_xlim(-0.55, 1.55)
        ax.set_title(title, fontsize=24, loc="left", pad=14, fontweight="bold")
        ax.spines[["top", "right"]].set_visible(False)
        ax.spines[["left", "bottom"]].set_linewidth(1.2)
        ax.spines[["left", "bottom"]].set_zorder(5)
        ax.grid(axis="y", color="#DDDDDD", lw=1, zorder=0)
        ax.set_axisbelow(True)
    fig.legend(handles=[Patch(color=GREY_BAR, label="Selector inert (226 instances)"),
                        Patch(color=CORAL, label="Selector pruned (74 instances)")],
               ncol=2, loc="lower center", bbox_to_anchor=(0.5, 0.0), fontsize=23, frameon=False,
               handlelength=1.4, columnspacing=1.8)
    fig.tight_layout(rect=(0, 0.095, 1, 1), w_pad=3.0)
    fig.savefig(OUT / "fig3_activity.png", dpi=300, facecolor="white")
    plt.close(fig)
    print("wrote", OUT / "fig3_activity.png")


if __name__ == "__main__":
    fig1()
    fig2()
    fig3()
