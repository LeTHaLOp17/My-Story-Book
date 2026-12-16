# My-Story-Book — *Midnight at Meridian* *(Working Title)*

**Case File 007-M: The Geneva Cipher** — an illustrated detective, heist, and espionage thriller with Bollywood-style dramatic twists, written in clear, accessible English and paired with an interactive Next.js book experience, a cipher & deduction lab, thriller writing craft lessons, and a printable 15-page PDF story & handwriting workbook.

---

## Overview

Beneath Lake Geneva at the Meridian Sovereign Vault, a 14-ton titanium door never opened and a floor laser grid never broke—yet **$40 million in diamonds** and the classified **Project Chimera Red Drive** vanished from Safe Box 09, replaced with cut glass and an engraved lead cylinder of identical weight (`1,600.0 g`).

Investigator **Ayush Kumar Patel** must unravel two colliding crimes using physical details, forensic clues, and a three-ring cipher.

---

## Features

### 1. Interactive Web Book Edition (`web/`)
- **Two-Page Open-Book Spreads**: Responsive editorial layout with **Ivory Pages** and **Noir Pages** reading themes, reading progress ribbon, desktop bookmark bar, compact mobile chapter navigation, and an optional **Ambience** toggle (`web/src/lib/suspenseAudio.ts`) using Web Audio API for Lake Geneva storm-and-suspense atmosphere.
- **GSAP Scroll Transitions**: Parallax chapter epigraph breaks (`ScrollGap`) and smooth spread entrance animations.
- **Clickable Illustrated Forensic Plates (`InteractiveBookPlate`)**: Five custom 2D plates (`plate-vault.jpg`, `plate-library.jpg`, `plate-shaft.jpg`, `plate-dock.jpg`, `plate-evidence.jpg`) with numbered interactive pins revealing Ayush Kumar Patel's forensic notes.
- **Spoiler-Guarded Suspect Dossier**: View suspect alibis in the Prologue and optionally toggle Ayush's forensic clues.
- **Easy English Vocabulary Helper**: Contextual definitions on every chapter spread.
- **Three-Ring Cipher & Deduction Lab (`CaseSolverLab` + `CipherWheel2D`)**: Rotate the interactive SVG brass-and-titanium cipher wheel (`+3 East`) to decode `JHQHYD GRFN IRXU`, answer the three case questions, get targeted detective feedback, and unlock the dramatic post-credits signal reveal.
- **Literature Craft & Penmanship Studio (`HandwritingPracticePad`)**:
  - 5 thriller writing craft lessons comparing *Flat Writing (Telling)* vs. *Thriller Craft (Showing)*.
  - Interactive HTML5 canvas with 4-line penmanship guides (ascender, dashed midline, baseline, descender), traceable story lines (Sheets 1–5), plus a **Free Write** mode (Sheet 6).
  - Ink color selector, nib size selector (`2px`, `2.6px`, `4px`), **Undo**, **Clear Sheet**, and **Save PNG** export.

### 2. Printable 15-Page PDF Story & Workbook (`scripts/build_pdf.py`)
- Generates `Midnight_at_Meridian_Story_and_Workbook.pdf` (A4 format) from `data/story-content.json` using headless Chrome or Microsoft Edge.
- Includes a classified dossier cover with SVG cipher wheel, pre-reading crime scene blueprint & suspect alibis, all 5 illustrated-style formatted chapters with vocabulary boxes, 5 thriller craft lessons, and 6 printable penmanship worksheets.
- Automatically syncs the compiled PDF to `web/public/Midnight_at_Meridian_Story_and_Workbook.pdf` for direct download inside the web app.

---

## Project Structure

```text
My-Story-Book/
├── data/
│   └── story-content.json                         # Canonical story text, clues, lessons & sheets
├── scripts/
│   └── build_pdf.py                               # Headless Chrome/Edge PDF workbook generator
├── web/
│   ├── public/
│   │   ├── images/                                # 5 illustrated forensic scene plates
│   │   └── Midnight_at_Meridian_Story_and_Workbook.pdf
│   └── src/
│       ├── app/                                   # Next.js App Router layout, styles & entry page
│       ├── components/                            # Interactive book, cipher wheel & penmanship pad
│       ├── data/story-content.json                # Web copy of story data
│       └── lib/suspenseAudio.ts                   # Optional Web Audio storm & thriller ambience
├── Midnight_at_Meridian_Story_and_Workbook.pdf    # Generated 15-page printable PDF
└── README.md
```

---

## Getting Started

### Run the Interactive Web App

Prerequisites: **Node.js** (18+ recommended) and **npm**.

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To run TypeScript checks and build for production:

```bash
cd web
npx tsc --noEmit
npm run build
```

### Regenerate the Printable PDF Workbook

Prerequisites: **Python 3.10+** and **Google Chrome** or **Microsoft Edge** installed locally.

```bash
python scripts/build_pdf.py
```

This builds `Midnight_at_Meridian_Story_and_Workbook.pdf` at the repository root and copies it to `web/public/Midnight_at_Meridian_Story_and_Workbook.pdf`.
