# Internship Engine — Ready-to-Deploy Vercel + Google Sheets Kit

Your published Google Sheet CSV feeds are **already pre-wired** into both `index.html` and `api/internships.js` (cached at the Vercel edge for 15 minutes with automatic fallback to `data/internships.json`).

## Pre-Connected Live Feeds
- **Internships CSV:** `https://docs.google.com/spreadsheets/d/e/2PACX-1vQqvNGhdeyCjkRZJwgaJpqu7VFVtxK9RTcYtd6Vm62uD6qbzMXM4AXFQVmsKkCZE0DN_Gha55mDoi0d/pub?gid=0&single=true&output=csv`
- **Hiring Drop Radar CSV:** `https://docs.google.com/spreadsheets/d/e/2PACX-1vQqvNGhdeyCjkRZJwgaJpqu7VFVtxK9RTcYtd6Vm62uD6qbzMXM4AXFQVmsKkCZE0DN_Gha55mDoi0d/pub?gid=1&single=true&output=csv`

## Deploy to Vercel in 60 Seconds
1. Unzip this folder and push its contents to a new GitHub repository.
2. Open [vercel.com/new](https://vercel.com/new), import your repository, and click **Deploy**.
3. Done! No environment variables are required unless you later switch sheets (you can override them anytime with `SHEET_CSV_URL` and `RADAR_CSV_URL` in Vercel Project Settings).
