import json
import html
import math
import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "story-content.json"
HTML_PATH = ROOT / "scripts" / "_pdf_source.html"
PDF_OUT = ROOT / "Midnight_at_Meridian_Story_and_Workbook.pdf"
WEB_PDF_OUT = ROOT / "web" / "public" / "Midnight_at_Meridian_Story_and_Workbook.pdf"

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


def build_cipher_wheel_svg() -> str:
    letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    cx, cy = 140, 140
    parts = [
        '<svg viewBox="0 0 280 280" width="190" height="190" style="flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">',
        f'<circle cx="{cx}" cy="{cy}" r="132" fill="#11151f" stroke="#c89d54" stroke-width="2.5"/>',
        f'<circle cx="{cx}" cy="{cy}" r="102" fill="#182030" stroke="#c89d54" stroke-width="1.5"/>',
        f'<circle cx="{cx}" cy="{cy}" r="72" fill="#0f141e" stroke="#8a6c37" stroke-width="1.2"/>',
        f'<circle cx="{cx}" cy="{cy}" r="36" fill="#c89d54" fill-opacity="0.16" stroke="#c89d54" stroke-width="1.5"/>',
    ]
    for i, ch in enumerate(letters):
        angle = math.radians(i * (360 / 26) - 90)
        ox = cx + 117 * math.cos(angle)
        oy = cy + 117 * math.sin(angle) + 3.5
        shifted = letters[(i - 3) % 26]
        ix = cx + 87 * math.cos(angle)
        iy = cy + 87 * math.sin(angle) + 3.2
        nx = cx + 54 * math.cos(angle)
        ny = cy + 54 * math.sin(angle) + 2.6
        parts.append(
            f'<text x="{ox:.1f}" y="{oy:.1f}" text-anchor="middle" font-family="Consolas, monospace" font-size="9.5" font-weight="700" fill="#f5e6c8">{ch}</text>'
        )
        parts.append(
            f'<text x="{ix:.1f}" y="{iy:.1f}" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" font-weight="600" fill="#c89d54">{shifted}</text>'
        )
        if i % 2 == 0:
            parts.append(
                f'<text x="{nx:.1f}" y="{ny:.1f}" text-anchor="middle" font-family="Consolas, monospace" font-size="6.8" fill="#89a2c4">{i+1:02d}</text>'
            )
    parts.append(
        f'<text x="{cx}" y="{cy - 4}" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" font-weight="700" fill="#f5e6c8">KEY +3</text>'
    )
    parts.append(
        f'<text x="{cx}" y="{cy + 9}" text-anchor="middle" font-family="Consolas, monospace" font-size="7" fill="#c89d54">EAST</text>'
    )
    parts.append("</svg>")
    return "".join(parts)


def build_vault_blueprint_svg() -> str:
    return """
<svg viewBox="0 0 420 205" width="100%" height="185" xmlns="http://www.w3.org/2000/svg">
  <rect x="2" y="2" width="416" height="201" rx="6" fill="#0d131d" stroke="#36465d" stroke-width="1.5"/>
  <!-- Grid lines -->
  <g stroke="#1b2638" stroke-width="0.8">
    <line x1="0" y1="40" x2="420" y2="40"/><line x1="0" y1="80" x2="420" y2="80"/>
    <line x1="0" y1="120" x2="420" y2="120"/><line x1="0" y1="160" x2="420" y2="160"/>
    <line x1="70" y1="0" x2="70" y2="205"/><line x1="140" y1="0" x2="140" y2="205"/>
    <line x1="210" y1="0" x2="210" y2="205"/><line x1="280" y1="0" x2="280" y2="205"/>
    <line x1="350" y1="0" x2="350" y2="205"/>
  </g>
  <!-- Ceiling / 18cm Shaft -->
  <rect x="40" y="18" width="340" height="20" fill="#18273d" stroke="#58a6ff" stroke-width="1.2" stroke-dasharray="4 2"/>
  <text x="210" y="31" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" fill="#7ec2ff">18cm LIQUID-NITROGEN COOLING SHAFT (FROM CEILING HATCH TO LAKE OUTFLOW)</text>

  <!-- Control Booth -->
  <rect x="28" y="64" width="105" height="106" rx="3" fill="#141b27" stroke="#c89d54" stroke-width="1.4"/>
  <text x="80" y="82" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#f5e6c8">CONTROL BOOTH</text>
  <text x="80" y="102" text-anchor="middle" font-family="Georgia, serif" font-size="8" fill="#b7c3d6">Ashish Slumped</text>
  <text x="80" y="117" text-anchor="middle" font-family="Consolas, monospace" font-size="7.5" fill="#ff9f68">Espresso: 68°C</text>
  <text x="80" y="131" text-anchor="middle" font-family="Consolas, monospace" font-size="7.5" fill="#ff9f68">Watch: 11:39 PM</text>
  <text x="80" y="145" text-anchor="middle" font-family="Consolas, monospace" font-size="7" fill="#9fb0c7">(Date half-turned)</text>

  <!-- Laser Corridor -->
  <rect x="148" y="64" width="84" height="106" fill="#111622" stroke="#3c4c63" stroke-width="1"/>
  <line x1="152" y1="78" x2="228" y2="152" stroke="#ef4444" stroke-width="1.1" stroke-opacity="0.8"/>
  <line x1="152" y1="152" x2="228" y2="78" stroke="#ef4444" stroke-width="1.1" stroke-opacity="0.8"/>
  <line x1="152" y1="115" x2="228" y2="115" stroke="#ef4444" stroke-width="1.1" stroke-opacity="0.8"/>
  <text x="190" y="164" text-anchor="middle" font-family="Consolas, monospace" font-size="7.2" fill="#f87171">14-TON DOOR: SHUT</text>

  <!-- Meridian Vault & Box 09 -->
  <rect x="248" y="64" width="144" height="106" rx="3" fill="#141b27" stroke="#c89d54" stroke-width="1.8"/>
  <text x="320" y="82" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#f5e6c8">MERIDIAN VAULT</text>
  <rect x="285" y="95" width="70" height="44" rx="2" fill="#1f293b" stroke="#eab308" stroke-width="1.4"/>
  <text x="320" y="113" text-anchor="middle" font-family="Consolas, monospace" font-size="8.5" font-weight="700" fill="#fde047">BOX 09</text>
  <text x="320" y="128" text-anchor="middle" font-family="Consolas, monospace" font-size="7.2" fill="#94f0b8">SCALE: 1,600.0 g</text>
  <text x="320" y="156" text-anchor="middle" font-family="Consolas, monospace" font-size="7" fill="#b7c3d6">Glass + 400g Lead</text>

  <!-- Vertical drop shaft -->
  <line x1="320" y1="38" x2="320" y2="95" stroke="#58a6ff" stroke-width="1.6" stroke-dasharray="3 2"/>
  <circle cx="320" cy="38" r="3" fill="#58a6ff"/>
  <circle cx="320" cy="95" r="3" fill="#58a6ff"/>
</svg>
"""


def build_handwriting_track_svg(model_text: str | None = None, repeats: int = 3) -> str:
    """Render clean 4-line penmanship guide tracks with optional trace text on the first track."""
    width = 660
    track_h = 54
    gap = 12
    total_tracks = (1 if model_text else 0) + repeats
    total_h = total_tracks * track_h + max(0, total_tracks - 1) * gap + 6
    svgs = [f'<svg viewBox="0 0 {width} {total_h}" width="100%" height="{total_h}" xmlns="http://www.w3.org/2000/svg">']

    for idx in range(total_tracks):
        y0 = idx * (track_h + gap) + 3
        y_top = y0 + 8        # ascender line
        y_mid = y0 + 21       # x-height dashed midline
        y_base = y0 + 36      # baseline
        y_desc = y0 + 48      # descender line

        svgs.append(f'<line x1="0" y1="{y_top}" x2="{width}" y2="{y_top}" stroke="#cbd5e1" stroke-width="0.9"/>')
        svgs.append(f'<line x1="0" y1="{y_mid}" x2="{width}" y2="{y_mid}" stroke="#94a3b8" stroke-width="0.85" stroke-dasharray="4 4"/>')
        svgs.append(f'<line x1="0" y1="{y_base}" x2="{width}" y2="{y_base}" stroke="#475569" stroke-width="1.15"/>')
        svgs.append(f'<line x1="0" y1="{y_desc}" x2="{width}" y2="{y_desc}" stroke="#e2e8f0" stroke-width="0.85"/>')

        if idx == 0 and model_text:
            safe = html.escape(model_text)
            svgs.append(
                f'<text x="8" y="{y_base - 0.5}" font-family="Georgia, \'Times New Roman\', serif" font-size="17" '
                f'letter-spacing="0.45" fill="#cbd5e1" font-style="italic">{safe}</text>'
            )

    svgs.append("</svg>")
    return "".join(svgs)


def generate_html(data: dict) -> str:
    meta = data["meta"]
    brief = data["caseBrief"]
    suspects = data["suspects"]
    supporting = data.get("supportingCast", [])
    chapters = data["chapters"]
    lessons = data["craftLessons"]
    sheets = data["handwritingSheets"]

    suspects_html = ""
    for s in suspects:
        suspects_html += f"""
        <div class="suspect-card">
          <div class="suspect-head">
            <span class="suspect-name">{html.escape(s['name'])}</span>
            <span class="suspect-role">{html.escape(s['role'])}</span>
          </div>
          <p class="suspect-alibi"><strong>Alibi &amp; Past:</strong> {html.escape(s['alibi'])}</p>
        </div>
        """

    supporting_html = ""
    for c in supporting:
        supporting_html += f"""
        <div class="suspect-card" style="margin-bottom:6px; padding:7px 10px;">
          <div class="suspect-head" style="margin-bottom:3px; padding-bottom:3px;">
            <span class="suspect-name">{html.escape(c['name'])}</span>
            <span class="suspect-role">{html.escape(c['relation'])}</span>
          </div>
          <p class="suspect-alibi" style="font-size:8.4pt;">{html.escape(c['backstory'])}</p>
        </div>
        """

    setup_html = ""
    for item in brief.get("storySetup", []):
        setup_html += f"""
        <div class="brief-box" style="margin-bottom:7px; padding:7px 11px;">
          <strong style="font-size:9pt; color:#7e22ce;">{html.escape(item['question'])}</strong><br/>
          <span style="font-size:8.5pt; line-height:1.38;">{html.escape(item['answer'])}</span>
        </div>
        """

    comic_map = {
        1: "comic-ch1-storm.jpg",
        2: "comic-ch2-library.jpg",
        3: "comic-ch3-cryo.jpg",
        4: "comic-ch4-dock.jpg",
        5: "comic-ch5-reveal.jpg",
    }

    chapters_html = ""
    for ch in chapters:
        paras = ""
        for i, p in enumerate(ch["paragraphs"]):
            cls = "first-para" if i == 0 else ""
            paras += f'<p class="{cls}">{html.escape(p)}</p>\n'

        vocab_items = ""
        for v in ch["vocab"]:
            vocab_items += f'<li><strong>{html.escape(v["word"])}:</strong> {html.escape(v["meaning"])}</li>'

        comic_img = ROOT / "web" / "public" / "images" / comic_map[ch["number"]]
        comic_block = (
            f'<div class="comic-strip"><img src="{comic_img.as_uri()}" alt="Chapter {ch["number"]} comic scene" /></div>'
            if comic_img.exists()
            else ""
        )

        chapters_html += f"""
        <section class="chapter-page">
          <div class="chapter-header">
            <div class="chapter-num">CHAPTER {ch['number']:02d}</div>
            <h2>{html.escape(ch['title'])}</h2>
            <blockquote class="epigraph">“{html.escape(ch['gapQuote'])}”</blockquote>
          </div>
          {comic_block}
          <div class="chapter-body">
            {paras}
          </div>
          <div class="vocab-box">
            <div class="vocab-title">LITERATURE &amp; VOCABULARY HELPER</div>
            <ul>{vocab_items}</ul>
          </div>
        </section>
        """

    lessons_html = ""
    for ls in lessons:
        lessons_html += f"""
        <div class="lesson-card">
          <h3>{html.escape(ls['title'])}</h3>
          <div class="compare-grid">
            <div class="bad-box">
              <div class="tag tag-bad">FLAT WRITING (TELLING)</div>
              <p>“{html.escape(ls['badExample'])}”</p>
            </div>
            <div class="good-box">
              <div class="tag tag-good">THRILLER CRAFT (SHOWING)</div>
              <p>“{html.escape(ls['goodExample'])}”</p>
            </div>
          </div>
          <p class="rule-line"><strong>Craft Rule:</strong> {html.escape(ls['rule'])}</p>
        </div>
        """

    sheets_html = ""
    for idx, sh in enumerate(sheets, start=1):
        tracks = ""
        for line in sh["lines"]:
            tracks += f'<div class="track-group">{build_handwriting_track_svg(line, repeats=3)}</div>'
        sheets_html += f"""
        <section class="practice-page">
          <div class="practice-header">
            <span class="dossier-pill">PENMANSHIP WORKSHEET {idx} OF {len(sheets)+1}</span>
            <h2>{html.escape(sh['sheetTitle'])}</h2>
            <p class="practice-inst">{html.escape(sh['instruction'])}</p>
          </div>
          <div class="tracks-wrap">
            {tracks}
          </div>
        </section>
        """

    free_write_tracks = build_handwriting_track_svg(None, repeats=7)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>{html.escape(meta['title'])} — Story &amp; Practice Workbook</title>
<style>
  @page {{
    size: A4;
    margin: 18mm 17mm 19mm 17mm;
    @bottom-left {{
      content: "CASE FILE 007-M  •  MIDNIGHT AT MERIDIAN";
      font-family: Consolas, monospace;
      font-size: 7.5pt;
      color: #64748b;
    }}
    @bottom-right {{
      content: "Page " counter(page) " of " counter(pages);
      font-family: Consolas, monospace;
      font-size: 7.5pt;
      color: #64748b;
    }}
  }}
  @page :first {{
    margin: 0;
    @bottom-left {{ content: none; }}
    @bottom-right {{ content: none; }}
  }}

  * {{ box-sizing: border-box; }}
  body {{
    margin: 0;
    padding: 0;
    color: #1e293b;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 10.7pt;
    line-height: 1.62;
    background: #ffffff;
  }}

  /* COVER PAGE */
  .cover-page {{
    width: 210mm;
    height: 297mm;
    background: radial-gradient(circle at 75% 22%, #2e144f 0%, #10091f 62%, #06040c 100%);
    color: #f8fafc;
    padding: 24mm 22mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    position: relative;
  }}
  .cover-top {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(168, 85, 247, 0.45);
    padding-bottom: 10px;
    font-family: Consolas, monospace;
    font-size: 8.5pt;
    letter-spacing: 1.8px;
    color: #d8b4fe;
  }}
  .stamp {{
    border: 1.5px solid #c084fc;
    color: #e879f9;
    padding: 3px 9px;
    font-weight: 700;
    font-size: 8pt;
    letter-spacing: 1.6px;
    border-radius: 3px;
  }}
  .cover-hero {{
    margin-top: 12mm;
  }}
  .cover-kicker {{
    font-family: Consolas, monospace;
    font-size: 9pt;
    letter-spacing: 2.5px;
    color: #d8b4fe;
    margin-bottom: 8px;
  }}
  .cover-title {{
    font-size: 36pt;
    line-height: 1.08;
    letter-spacing: -0.5px;
    margin: 0 0 10px 0;
    color: #ffffff;
    font-weight: 700;
  }}
  .cover-subtitle {{
    font-size: 13pt;
    color: #cbd5e1;
    font-style: italic;
    margin: 0 0 22px 0;
  }}
  .cover-diagram {{
    display: flex;
    align-items: center;
    gap: 18px;
    background: rgba(20, 12, 38, 0.78);
    border: 1px solid rgba(168, 85, 247, 0.4);
    border-radius: 8px;
    padding: 14px 18px;
  }}
  .cover-diagram-copy h4 {{
    margin: 0 0 6px 0;
    font-family: Consolas, monospace;
    font-size: 9pt;
    color: #d8b4fe;
    letter-spacing: 1.2px;
  }}
  .cover-diagram-copy p {{
    margin: 0;
    font-size: 9.5pt;
    line-height: 1.5;
    color: #cbd5e1;
  }}
  .cover-footer {{
    border-top: 1px solid rgba(168, 85, 247, 0.4);
    padding-top: 14px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    font-family: Consolas, monospace;
    font-size: 8pt;
    color: #a78bfa;
  }}
  .cover-footer strong {{
    color: #f5f3ff;
    display: block;
    margin-bottom: 2px;
  }}

  /* BRIEF PAGE */
  .brief-page {{
    page-break-after: always;
  }}
  .section-kicker {{
    font-family: Consolas, monospace;
    font-size: 8.5pt;
    letter-spacing: 2px;
    color: #7e22ce;
    font-weight: 700;
    text-transform: uppercase;
  }}
  h1.page-title {{
    font-size: 21pt;
    margin: 4px 0 12px 0;
    color: #1e1b2e;
    border-bottom: 2px solid #7e22ce;
    padding-bottom: 6px;
  }}
  .brief-box {{
    background: #faf5ff;
    border-left: 4px solid #7e22ce;
    padding: 11px 14px;
    margin-bottom: 14px;
    border-radius: 0 6px 6px 0;
  }}
  .brief-box ul {{
    margin: 6px 0 0 0;
    padding-left: 18px;
    font-size: 9.8pt;
  }}
  .brief-box li {{ margin-bottom: 4px; }}
  .suspects-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 8px;
    margin-bottom: 14px;
  }}
  .suspect-card {{
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 9px 11px;
    background: #ffffff;
  }}
  .suspect-head {{
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 4px;
    margin-bottom: 5px;
  }}
  .suspect-name {{ font-weight: 700; font-size: 10pt; color: #0f172a; }}
  .suspect-role {{ font-family: Consolas, monospace; font-size: 7.5pt; color: #92400e; }}
  .suspect-alibi {{ margin: 0; font-size: 8.8pt; line-height: 1.42; color: #334155; }}
  .cipher-callout {{
    background: #0f172a;
    color: #f8fafc;
    padding: 11px 14px;
    border-radius: 6px;
    font-family: Consolas, monospace;
    font-size: 9pt;
  }}
  .cipher-code {{
    font-size: 12pt;
    letter-spacing: 2px;
    color: #fbbf24;
    font-weight: 700;
    margin: 4px 0;
  }}

  /* CHAPTER PAGES */
  .chapter-page {{
    page-break-after: always;
  }}
  .chapter-header {{
    margin-bottom: 10px;
    border-bottom: 1.5px solid #cbd5e1;
    padding-bottom: 8px;
  }}
  .chapter-num {{
    font-family: Consolas, monospace;
    font-size: 8.5pt;
    letter-spacing: 2.2px;
    color: #7e22ce;
    font-weight: 700;
  }}
  .chapter-header h2 {{
    font-size: 19pt;
    margin: 2px 0 4px 0;
    color: #0f172a;
  }}
  .epigraph {{
    margin: 0;
    font-style: italic;
    font-size: 9.4pt;
    color: #475569;
  }}
  .comic-strip {{
    margin-bottom: 9px;
    border: 2px solid #7e22ce;
    border-radius: 6px;
    overflow: hidden;
    box-shadow: 3px 3px 0 #d8b4fe;
  }}
  .comic-strip img {{
    display: block;
    width: 100%;
    height: 31mm;
    object-fit: cover;
  }}
  .chapter-body p {{
    margin: 0 0 4.6pt 0;
    font-size: 8.6pt;
    line-height: 1.38;
    text-align: justify;
  }}
  .chapter-body p.first-para::first-letter {{
    float: left;
    font-size: 30pt;
    line-height: 0.88;
    padding-right: 7px;
    padding-top: 2px;
    font-weight: 700;
    color: #7e22ce;
  }}
  .vocab-box {{
    margin-top: 10px;
    background: #faf5ff;
    border: 1px solid #d8b4fe;
    border-radius: 6px;
    padding: 8px 12px;
    page-break-inside: avoid;
  }}
  .vocab-title {{
    font-family: Consolas, monospace;
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 1.2px;
    color: #92400e;
    margin-bottom: 4px;
  }}
  .vocab-box ul {{
    margin: 0;
    padding-left: 16px;
    font-size: 9pt;
    line-height: 1.45;
  }}

  /* LITERATURE CRAFT LESSONS */
  .craft-page {{
    page-break-after: always;
  }}
  .lesson-card {{
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 8px 11px;
    margin-bottom: 8px;
    page-break-inside: avoid;
  }}
  .lesson-card h3 {{
    margin: 0 0 5px 0;
    font-size: 10.4pt;
    color: #0f172a;
  }}
  .compare-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 5px;
  }}
  .bad-box, .good-box {{
    padding: 5px 8px;
    border-radius: 4px;
    font-size: 8.4pt;
    line-height: 1.38;
  }}
  .bad-box {{ background: #fef2f2; border: 1px solid #fecaca; }}
  .good-box {{ background: #f0fdf4; border: 1px solid #bbf7d0; }}
  .bad-box p, .good-box p {{ margin: 3px 0 0 0; }}
  .tag {{
    font-family: Consolas, monospace;
    font-size: 7pt;
    font-weight: 700;
    letter-spacing: 0.8px;
  }}
  .tag-bad {{ color: #b91c1c; }}
  .tag-good {{ color: #15803d; }}
  .rule-line {{
    margin: 0;
    font-size: 8.6pt;
    line-height: 1.38;
    color: #334155;
  }}

  /* HANDWRITING WORKSHEETS */
  .practice-page {{
    page-break-after: always;
  }}
  .practice-page:last-child {{
    page-break-after: auto;
  }}
  .practice-header {{
    border-bottom: 1.5px solid #0f172a;
    padding-bottom: 8px;
    margin-bottom: 14px;
  }}
  .dossier-pill {{
    display: inline-block;
    font-family: Consolas, monospace;
    font-size: 7.5pt;
    font-weight: 700;
    letter-spacing: 1.4px;
    background: #0f172a;
    color: #f5e6c8;
    padding: 2px 8px;
    border-radius: 3px;
    margin-bottom: 4px;
  }}
  .practice-header h2 {{
    margin: 2px 0 4px 0;
    font-size: 16pt;
    color: #0f172a;
  }}
  .practice-inst {{
    margin: 0;
    font-size: 9.3pt;
    color: #475569;
  }}
  .track-group {{
    margin-bottom: 16px;
  }}
  .prompt-box {{
    background: #f8fafc;
    border: 1px dashed #94a3b8;
    border-radius: 6px;
    padding: 9px 13px;
    margin-bottom: 14px;
    font-size: 9.4pt;
  }}
</style>
</head>
<body>

  <!-- COVER -->
  <section class="cover-page">
    <div class="cover-top">
      <span>CASE FILE 007-M  //  GENEVA EDITION</span>
      <span class="stamp">CLASSIFIED DOSSIER</span>
    </div>

    <div class="cover-hero">
      <div class="cover-kicker">CRIME &amp; MYSTERY THRILLER NOVEL</div>
      <h1 class="cover-title">{html.escape(meta['title'])}</h1>
      <p class="cover-subtitle">{html.escape(meta['subtitle'])} — {html.escape(meta['readingLevel'])}</p>

      <div class="cover-diagram">
        {build_cipher_wheel_svg()}
        <div class="cover-diagram-copy">
          <h4>ABOUT THE BOOK</h4>
          <p>Beneath stormy Lake Geneva, a 14-ton titanium vault never opened and its crimson lasers never broke—yet $40 million in diamonds and a classified Red Drive vanished at 11:42 PM. Summoned into the blackout, Ahmedabad watchmaker&apos;s son Ayush Kumar Patel must confront four suspects, survive a freezing vault trap, and solve the three-ring cipher before midnight strikes twice.</p>
        </div>
      </div>
    </div>

    <div class="cover-footer">
      <div>
        <strong>PROTAGONIST</strong>
        {html.escape(meta['protagonist'])}
      </div>
      <div>
        <strong>SETTING &amp; EDITION</strong>
        Meridian Sovereign Vault, Lake Geneva • 5 Action Chapters
      </div>
    </div>
  </section>

  <!-- CASE BRIEF & BLUEPRINT -->
  <section class="brief-page">
    <div class="section-kicker">PRE-READING INTELLIGENCE BRIEF</div>
    <h1 class="page-title">The Crime Scene &amp; Suspects</h1>

    <div class="brief-box">
      <strong>Location:</strong> {html.escape(brief['location'])}<br/>
      <strong>Time of Incident:</strong> {html.escape(brief['timeOfCrime'])}
      <ul>
        {''.join(f"<li>{html.escape(fact)}</li>" for fact in brief['impossibleFacts'])}
      </ul>
    </div>

    {build_vault_blueprint_svg()}

    <div class="suspects-grid">
      {suspects_html}
    </div>

    <div class="cipher-callout">
      <div>LEAD CYLINDER ENGRAVING (SOLVE BEFORE CHAPTER 3):</div>
      <div class="cipher-code">{html.escape(brief['cipherChallenge']['etchedText'])}</div>
      <div style="color:#cbd5e1; font-size:8.2pt;">HINT: {html.escape(brief['cipherChallenge']['hint'])}</div>
    </div>
  </section>

  <!-- SUPPORTING CHARACTERS & BACKSTORY -->
  <section class="brief-page">
    <div class="section-kicker">STORY SETUP, ALLIES &amp; BACKSTORY</div>
    <h1 class="page-title">Why This Vault, Why Tonight &amp; Key Figures</h1>
    {setup_html}
    <div style="margin-top:8px;">
      {supporting_html}
    </div>
  </section>

  <!-- CHAPTERS 1-5 -->
  {chapters_html}

  <!-- PART II: LITERATURE CRAFT -->
  <section class="craft-page">
    <div class="section-kicker">PART II  •  IMPROVE YOUR LITERATURE WRITING</div>
    <h1 class="page-title" style="margin-bottom:8px;">5 Secrets of Great Thriller Writing</h1>
    <p style="margin:0 0 10px 0; font-size:9.3pt; line-height:1.45; color:#475569;">
      You do not need difficult English words to write a gripping detective story. Easy words, sharp physical details, and fair puzzles make readers turn pages fast. Study these five craft rules from <em>Midnight at Meridian</em>:
    </p>
    {lessons_html}
  </section>

  <!-- PART III: HANDWRITING WORKSHEETS -->
  {sheets_html}

  <!-- FINAL CREATIVE WRITING SHEET -->
  <section class="practice-page">
    <div class="practice-header">
      <span class="dossier-pill">PENMANSHIP WORKSHEET {len(sheets)+1} OF {len(sheets)+1}</span>
      <h2>Sheet 6: Write Your Own Detective Twist</h2>
      <p class="practice-inst">Use simple English and one physical clue (a warm cup, wet shoes, a missing shadow, or a stopped clock). Write cleanly between the lines!</p>
    </div>
    <div class="prompt-box">
      <strong>Writing Prompt:</strong> A courier enters a locked elevator holding a dry black umbrella while a storm pours outside. In 4 to 6 short sentences, explain what the detective notices first—and why the courier is lying.
    </div>
    <div class="tracks-wrap">
      {free_write_tracks}
    </div>
  </section>

</body>
</html>
"""


def main() -> None:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    html_str = generate_html(data)
    HTML_PATH.parent.mkdir(parents=True, exist_ok=True)
    HTML_PATH.write_text(html_str, encoding="utf-8")

    browser = next((c for c in CHROME_CANDIDATES if os.path.exists(c)), None)
    if not browser:
        raise RuntimeError("Neither Chrome nor Edge found for headless PDF generation.")

    cmd = [
        browser,
        "--headless",
        "--disable-gpu",
        "--no-pdf-header-footer",
        f"--print-to-pdf={PDF_OUT}",
        HTML_PATH.as_uri(),
    ]
    subprocess.run(cmd, check=True)
    WEB_PDF_OUT.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(PDF_OUT, WEB_PDF_OUT)
    print(f"PDF generated: {PDF_OUT} ({PDF_OUT.stat().st_size} bytes)")
    print(f"PDF synced to: {WEB_PDF_OUT}")


if __name__ == "__main__":
    main()
