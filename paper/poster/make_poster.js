// SOICT 2026 poster (paper 8526), A0 portrait, single editable slide.
// Layout follows the lab's SOICT poster template (white header with logos, coral rule,
// grey/white ruled panels, Times New Roman, coral uppercase section headings),
// scaled from A2 to A0. Every number is taken from paper/camera_ready/Source/soict2026.tex.
//
// Usage:  NODE_PATH=<dir with pptxgenjs> node make_poster.js <apply_theme.js path>
// Output: soict2026_poster_8526.pptx next to this script.

const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.argv[2]);

const OUT = path.join(__dirname, "soict2026_poster_8526.pptx");
const ASSETS = path.join(__dirname, "assets");

const THEME = {
  name: "SOICT poster",
  headFontFace: "Times New Roman",
  bodyFontFace: "Times New Roman",
  colors: {
    dk1: "000000",
    lt1: "FFFFFF",
    dk2: "404040", // rules and frame
    lt2: "E1E3DE", // grey panels (from the template)
    accent1: "F47051", // coral (from the template)
    accent2: "9A9A9A", // neutral grey series
    accent3: "595959", // muted text
    accent4: "C0C0C0",
    accent5: "F9C2B4", // light coral fill
    accent6: "7F7F7F",
    hlink: "F47051",
    folHlink: "7F7F7F",
  },
};
const HEX = THEME.colors;

// A0 portrait: 841 x 1189 mm
const W = 841 / 25.4;
const H = 1189 / 25.4;
// frame
const X0 = 1.0;
const X1 = W - 1.0;
const FWID = X1 - X0;
// rows below add up to CONTENT_H; the frame is centred vertically on the page
const CONTENT_H = 4.6 + 0.32 + 4.45 + 10.3 + 8.1 + 5.5 + 7.25;
const Y0 = (H - CONTENT_H) / 2;
const PAD = 0.4; // text inset inside a panel

const BODY = 34; // body text, pt
const SEC = 44; // section headings, pt
const CAP = 23; // figure and table captions, pt

(async () => {
  const pres = new pptxgen();
  pres.defineLayout({ name: "A0P", width: W, height: H });
  pres.layout = "A0P";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = "Attributability Before Attribution — SOICT 2026 poster";
  pres.author = "Minh-Quang Nguyen, Ly-Huynh Phan, Hong Anh Tan Nguyen";
  pres.subject = "SOICT 2026 poster, paper 8526";
  const C = pres.SchemeColor;

  pres.defineSlideMaster({
    title: "POSTER_A0",
    background: { color: "FFFFFF" },
    objects: [
      {
        placeholder: {
          options: {
            name: "title", type: "title", x: 7.9, y: Y0 + 0.3, w: 17.3, h: 2.55,
            fontFace: THEME.headFontFace, fontSize: 48, bold: true, color: C.text1,
            align: "center", valign: "middle", margin: 0,
          },
          text: "POSTER TITLE",
        },
      },
    ],
  });

  pres.addSection({ title: "Poster" });
  const s = pres.addSlide({ masterName: "POSTER_A0", sectionTitle: "Poster" });

  // ---------- helpers ----------
  const txt = (content, opts) =>
    s.addText(content, {
      isTextBox: true, margin: 0, valign: "top", color: C.text1, fontSize: BODY, lineSpacingMultiple: 1.1, ...opts,
    });
  // "plain **bold** plain" -> runs
  const rich = (str, base = {}) =>
    str.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((part) =>
      part.startsWith("**")
        ? { text: part.slice(2, -2), options: { ...base, bold: true } }
        : { text: part, options: { ...base } }
    );
  // list of paragraphs: { t, bullet?: true, num?: true, color? }
  const paras = (items, gap = 10) => {
    const runs = [];
    items.forEach((it, i) => {
      const base = it.color ? { color: it.color } : {};
      const r = rich(it.t, base);
      r[0].options.paraSpaceAfter = gap;
      if (it.bullet) r[0].options.bullet = { indent: 34 };
      if (it.num) r[0].options.bullet = { type: "number", indent: 44 };
      if (i < items.length - 1) r[r.length - 1].options.breakLine = true;
      runs.push(...r);
    });
    return runs;
  };
  const rect = (x, y, w, h, fill, name) =>
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: name });
  const hline = (y, name, x = X0, w = FWID) =>
    s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: C.text2, width: 1.5 }, objectName: name });
  const vline = (x, y, h, name) =>
    s.addShape(pres.shapes.LINE, { x, y, w: 0, h, line: { color: C.text2, width: 1.5 }, objectName: name });
  const section = (title, x, y, w) =>
    txt(title.toUpperCase(), {
      x, y, w, h: 0.75, fontSize: SEC, bold: true, color: C.accent1, charSpacing: 2, valign: "middle",
      objectName: `Heading ${title}`,
    });
  const caption = (t, x, y, w, h = 0.75, name) =>
    txt(t, { x, y, w, h, fontSize: CAP, align: "center", objectName: name });
  const arrow = (x, y, w, h, name) =>
    s.addShape(pres.shapes.LINE, { x, y, w, h, line: { color: C.text1, width: 3, endArrowType: "triangle" }, objectName: name });

  // ---------- row geometry ----------
  const HDR_END = Y0 + 4.6; // header block
  const RULE_H = 0.32; // coral rule
  const A0_ = HDR_END + RULE_H; // introduction
  const B0 = A0_ + 4.45; // figure 1 + methodology
  const C0 = B0 + 10.3; // conditions + figure 2
  const D0 = C0 + 8.1; // experiment & results
  const E0 = D0 + 5.5; // table 1 + figure 3
  const F0 = E0 + 7.25; // end of table 1 + figure 3
  const Y1 = F0; // frame bottom (no conclusion panel)
  const SPLIT_B = X0 + 14.6; // vertical divider, row B
  const SPLIT_CE = X0 + 19.0; // vertical divider, rows C and E

  // ---------- header ----------
  const LOGO = 2.4;
  const soictW = (LOGO * 1854) / 753;
  s.addImage({
    path: path.join(ASSETS, "logo_soict_bk.png"), x: X0 + 0.5, y: Y0 + 1.0, w: soictW, h: LOGO,
    altText: "Hanoi University of Science and Technology and SOICT logo", objectName: "Logo SOICT",
  });
  s.addImage({
    path: path.join(ASSETS, "logo_ptit.png"), x: X1 - 0.5 - 2 * LOGO - 0.45, y: Y0 + 1.0, w: LOGO, h: LOGO,
    altText: "PTIT logo", objectName: "Logo PTIT",
  });
  s.addImage({
    path: path.join(ASSETS, "logo_institute.png"), x: X1 - 0.5 - LOGO, y: Y0 + 1.0, w: LOGO, h: LOGO,
    altText: "Institute logo", objectName: "Logo institute",
  });
  s.addText("ATTRIBUTABILITY BEFORE ATTRIBUTION:\nINERT STAGES BOUND FAILURE LOCALISATION\nIN MULTI-AGENT TEXT-TO-SQL", {
    placeholder: "title",
  });
  txt("Minh-Quang Nguyen, Ly-Huynh Phan, Hong Anh Tan Nguyen", {
    x: 7.9, y: Y0 + 2.95, w: 17.3, h: 0.65, fontSize: 36, align: "center", objectName: "Authors",
  });
  txt("Posts and Telecommunications Institute of Technology, Hanoi, Vietnam", {
    x: 7.9, y: Y0 + 3.65, w: 17.3, h: 0.55, fontSize: 28, italic: true, align: "center", objectName: "Affiliation",
  });
  rect(X0, HDR_END, FWID, RULE_H, C.accent1, "Coral rule");

  // ---------- A. introduction (grey) ----------
  rect(X0, A0_, FWID, B0 - A0_, C.background2, "Introduction panel");
  section("Introduction", X0 + PAD, A0_ + 0.25, 15);
  txt(
    paras([
      { t: "Stage-level failure attribution names the agent responsible when a multi-agent Text-to-SQL pipeline fails, and its output routes repair. It is being **adopted faster than it is validated**: methods compete on accuracy against benchmark labels without asking whether the pipeline emits anything to attribute." },
      { t: "We propose a **pre-flight check of attributability**: three numbers per stage, read from the logs a pipeline already writes, that say whether a stage **can be attributed to at all**, before any detector is built." },
    ], 12),
    { x: X0 + PAD, y: A0_ + 1.05, w: FWID - 2 * PAD, h: B0 - A0_ - 1.2, objectName: "Introduction text" }
  );
  hline(B0, "Rule A-B");

  // ---------- B. figure 1 (left) + methodology (right) ----------
  {
    const fx = X0 + PAD;
    const fw = SPLIT_B - X0 - 2 * PAD;
    const fh = (fw * 8.6) / 13.8; // aspect of make_figures.py fig1
    s.addImage({
      path: path.join(ASSETS, "fig1_inert_stage.png"), x: fx, y: B0 + 0.4, w: fw, h: fh,
      altText: "Inert-stage mechanism: the schema is perturbed, but the Selector forwards the full world_1 schema unchanged, so Attr falls through to Skeleton.",
      objectName: "Fig1 image",
    });
    caption(
      "Fig 1: The inert-stage mechanism. The fault is injected at Schema, but the database sits below the Selector’s pruning threshold, so the stage emits no decision and the failure is attributed to Skeleton.",
      fx, B0 + 0.55 + fh, fw, C0 - B0 - 0.65 - fh, "Fig1 caption"
    );
  }
  vline(SPLIT_B, B0, C0 - B0, "Divider B");
  {
    const mx = SPLIT_B + PAD;
    const mw = X1 - mx - PAD;
    section("Methodology", mx, B0 + 0.25, mw);
    txt(
      paras([
        { t: "We wrap two published systems at their agent boundaries **without changing their logic**, and log what each stage receives and emits." },
        { t: "**Systems**: MAC-SQL and MAG-SQL; stages Intent → Schema → Skeleton → Execution.", bullet: true },
        { t: "**Data**: Dr. Spider (1,700 instances, 17 perturbation families) and BIRD dev (1,534).", bullet: true },
        { t: "**Backbones**: gpt-5.6-luna and Qwen2.5-14B; **10,002 runs** in total.", bullet: true },
        { t: "Detector under test (**Attr**, backward state-differencing) returns:" },
        { t: "**Schema** if the forwarded schema omits a gold column,", num: true },
        { t: "**Execution** if the engine raised an error,", num: true },
        { t: "**Intent** if decomposition and question share < 50% of content words,", num: true },
        { t: "**Skeleton** otherwise.", num: true },
      ], 8),
      { x: mx, y: B0 + 1.1, w: mw, h: C0 - B0 - 1.3, objectName: "Methodology text" }
    );
  }
  hline(C0, "Rule B-C");

  // ---------- C. conditions (grey, left) + figure 2 (right) ----------
  rect(X0, C0, SPLIT_CE - X0, D0 - C0, C.background2, "Conditions panel");
  txt(
    paras([
      { t: "A stage can be attributed to only if three conditions hold on its logged artifact:" },
      { t: "**Present (A1)**: the stage emits an artifact.", bullet: true },
      { t: "**Decides (A2)**: the artifact differs from the stage’s input. **Both inert stages fail here.**", bullet: true },
      { t: "**Separable (A3)**: on runs where the stage acted, the property φ a detector keys on differs between failing and passing runs. If it does not, **no detector keyed on φ** can separate them.", bullet: true },
      { t: "The **pre-flight check** (Fig 2) turns these into three numbers per stage, computed from existing logs with no extra inference." },
    ], 18),
    { x: X0 + PAD, y: C0 + 0.4, w: SPLIT_CE - X0 - 2 * PAD, h: D0 - C0 - 0.7, fontSize: 37, objectName: "Conditions text" }
  );
  vline(SPLIT_CE, C0, D0 - C0, "Divider C");
  {
    // Fig 2 is drawn by make_figures.py (fig2_preflight.png, 11.3 x 7.0 in)
    const gx = SPLIT_CE + PAD;
    const gw = X1 - gx - PAD;
    const gh = (gw * 7.0) / 11.3;
    const gy = C0 + 0.35;
    s.addImage({
      path: path.join(ASSETS, "fig2_preflight.png"), x: gx, y: gy, w: gw, h: gh,
      altText: "Attributability pre-flight check: 1 Activity (A2), stop if the stage never changes its input; 2 Separability (A3), stop if the property does not differ between failing and passing runs; 3 Chance, report accuracy beside the constant classifier and kappa. Passing all three means a stage-targeted detector or repair is worth building.",
      objectName: "Fig2 image",
    });
    caption("Fig 2: The attributability pre-flight check, computable from existing logs.", gx, gy + gh + 0.12, gw, 0.55, "Fig2 caption");
  }
  hline(D0, "Rule C-D");

  // ---------- D. experiment & results (white) ----------
  section("Experiment & Results", X0 + PAD, D0 + 0.25, 20);
  txt(
    paras([
      { t: "**Inert stages are common**: MAC-SQL’s Selector forwards the schema unchanged on **75.8%** of Dr. Spider instances; MAG-SQL’s Decomposer restates the question verbatim on **57.0%** of BIRD instances (Table 1).", bullet: true },
      { t: "Where the Selector is inert, the schema rule recovers **0 of 118** failures under both backbones, against **17.6–42.1%** where it prunes (Fig 3). Forcing it to prune leaves accuracy within two points: **inertness removes the evidence, not the answer.**", bullet: true },
      { t: "Against Dr. Spider labels, Attr scores **49.1%**, below the **56.4%** of always answering “Intent” (κ = 0.06). Repair shows why: the original question fixes 46.6% of NLQ failures (8.8% for a re-run), the gold schema only 3 of 46 (2 of 46).", bullet: true },
    ], 10),
    { x: X0 + PAD, y: D0 + 1.1, w: FWID - 2 * PAD, h: E0 - D0 - 1.25, objectName: "Results text" }
  );
  hline(E0, "Rule D-E");

  // ---------- E. table 1 (left) + figure 3 (right) ----------
  {
    const tx = X0 + PAD;
    const tw = SPLIT_CE - X0 - 2 * PAD;
    const head = (t) => ({ text: t, options: { bold: true, fill: { color: C.background2 }, align: "center", valign: "middle" } });
    const cell = (t, o = {}) => ({ text: t, options: { valign: "middle", align: "center", ...o } });
    const rows = [
      [head("Stage (system, benchmark)"), head("Active (A2)"), head("What Attr achieves on this stage"), head("Verdict")],
      [cell("Selector (MAC-SQL, Dr. Spider)", { align: "left" }), cell("24.2%"), cell("Right 6 of 6 times, but finds only 6 of 91 Schema failures"), cell("Attributable only where it prunes")],
      [cell("Selector (MAC-SQL, BIRD)", { align: "left" }), cell("86.4%"), cell("Schema rule fires on 0 of 611 failures"), cell("Active, not separable")],
      [cell("Decomposer (MAC-SQL, Dr. Spider)", { align: "left" }), cell("Never verbatim"), cell([{ text: "Intent rule right 227 of 381 times,", options: { breakLine: true } }, { text: "only 1.06× chance" }]), cell("Not separable")],
      [cell("Decomposer (MAG-SQL, BIRD)", { align: "left" }), cell("43.0%"), cell([{ text: "Cannot fire: its cue is absent", options: { breakLine: true } }, { text: "on all 605 failures" }]), cell("Degenerate")],
    ];
    s.addTable(rows, {
      x: tx, y: E0 + 0.4, w: tw, colW: [4.7, 2.7, 6.4, 4.4], fontSize: 25, color: C.text1,
      border: { type: "solid", pt: 1, color: HEX.accent4 }, margin: [4, 8, 4, 8], rowH: [1.1, 1.25, 1.0, 1.25, 1.0],
      objectName: "Table 1",
    });
    caption("Table 1: The pre-flight check applied to four stages (Attr results under gpt-5.6-luna).", tx, F0 - 0.62, tw, 0.55, "Table1 caption");
  }
  vline(SPLIT_CE, E0, F0 - E0, "Divider E");
  {
    const cx = SPLIT_CE + PAD;
    const cw = X1 - cx - PAD;
    const ch = (cw * 6.3) / 11.3; // aspect of make_figures.py fig3
    s.addImage({
      path: path.join(ASSETS, "fig3_activity.png"), x: cx, y: E0 + 0.3, w: cw, h: ch,
      altText: "DB-perturbed instances split by Selector activity. Execution accuracy is higher on inert instances; schema recall is 0/57 and 0/61 where the Selector is inert, 6/34 and 16/38 where it pruned.",
      objectName: "Fig3 image",
    });
    caption("Fig 3: DB-perturbed instances by Selector activity (95% CI).", cx, F0 - 0.62, cw, 0.55, "Fig3 caption");
  }
  // ---------- frame ----------
  s.addShape(pres.shapes.RECTANGLE, {
    x: X0, y: Y0, w: FWID, h: Y1 - Y0, fill: { type: "none" }, line: { color: C.text2, width: 2 }, objectName: "Frame",
  });

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT, "frame bottom at", Y1.toFixed(2), "of", H.toFixed(2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
