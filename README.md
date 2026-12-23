# Dram & Pour — Tasting Room & Spirits Ranking Guide

A speakeasy cellar spirits rating and ranking web application built with clean HTML, Vanilla CSS, and JavaScript — zero build step required.

## Features
- **All Major Spirit Families:** Bourbon, Scotch, Japanese Whisky, Rye, Tequila, Mezcal, Gin, Rum, Cognac, and Vodka (18 curated sample bottles included).
- **100-Point Scoring Rubric:** Transparent evaluation across **Nose (25 pts)**, **Palate (35 pts)**, **Finish (25 pts)**, and **Balance (15 pts)**, blending critic panels and community scores 50/50.
- **Interactive Rankings Ledger & Gallery:** Filter by category, minimum score tier, MSRP range, and live search; sort by Combined Index, Critic Score, Community Score, Value Index, Price, or Name.
- **Tasting Notes & Live Submissions:** Inspect full tasting sheets, submit new ratings for existing bottles, or add new bottles to the cellar with instant rank recalculation.
- **Saved Shelf & Export:** Bookmark favorite bottles and export your cellar ledger or shelf to JSON. Data persists locally in `localStorage` during the trial run.

## Local Preview
Open `index.html` directly or serve locally:
```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000`.

## GitHub Pages Deployment
This repository is ready for static hosting on GitHub Pages with no build step:
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then click **Save**.
