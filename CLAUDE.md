# Backend Portfolio — Claude Reference

Personal portfolio website for Alexandre Villela (handle: `apvillela`). Brutalist-adjacent aesthetic. Focused on backend engineering identity. Embeds YouTube videos of portfolio projects.

## Stack

| | |
|---|---|
| Framework | Next.js (TypeScript) |
| Styling | Tailwind CSS + PostCSS |
| Content | Static — no CMS |
| Hosting | GitHub Pages (static export), custom domain `villela.halos.com.br` |

## Key Rules

- **Name**: always `Alexandre Villela` (display) and `apvillela` (handle/username). Never use any other name.
- **Aesthetic**: brutalist-leaning, backend-centric, not corporate. It should read as "backend engineer" immediately.
- **YouTube embeds**: portfolio project videos are embedded directly on the page — don't replace with thumbnails.
- **Mobile**: must be as strong as desktop. The hero section is the most mobile-sensitive area.
- **Honesty**: no "production" claim without real users. Status labels say what each project is (hackathon, pre-launch, open source, personal tool). Decifra is a team project: credit the team.
- **CV**: source is `backend-portfolio/cv/alexandre-villela-cv.html`, served as `/alexandre-villela-cv.pdf`. Keep it in sync with the cases; no phone number in the public PDF.

## File Structure

```
backend-portfolio/
├── src/           # Next.js app
├── public/        # Static assets
├── next.config.ts
├── tailwind.config (via postcss)
└── package.json
```

## Common Tasks

| Task | Command |
|---|---|
| Dev server | `cd backend-portfolio && npm run dev` |
| Build | `cd backend-portfolio && npm run build` |
| Lint | `cd backend-portfolio && npm run lint` |
| Regenerate CV PDF | `cd backend-portfolio && google-chrome --headless=new --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=public/alexandre-villela-cv.pdf cv/alexandre-villela-cv.html` (must stay 1 page: `pdfinfo` Pages: 1) |
| Regenerate `og.png` | `cd backend-portfolio && google-chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 --virtual-time-budget=8000 --window-size=1200,630 --screenshot=public/og.png og.html` (source is `og.html`; needs network for the fonts) |

## Design Constraints
- When doing UI work, use the `ui-overhaul` skill or `frontend-design` skill
- Mobile hero is the most-complained-about area — always check it at 375px
- Avoid anything that looks like a generic developer portfolio template
