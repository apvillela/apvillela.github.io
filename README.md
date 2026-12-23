# villela.halos.com.br

Portfolio of Alexandre Villela, backend engineer: async pipelines, serverless infrastructure and LLM agents. Live at **https://villela.halos.com.br** · CV: [alexandre-villela-cv.pdf](https://villela.halos.com.br/alexandre-villela-cv.pdf)

Static Next.js export (TypeScript, Tailwind/PostCSS, no CMS), deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

| Task | Command (from `backend-portfolio/`) |
|---|---|
| Dev server | `npm run dev` |
| Build (static export to `out/`) | `npm run build` |
| Lint | `npm run lint` |
| Regenerate the CV PDF | see `CLAUDE.md` |

Content lives in `backend-portfolio/src/app/page.tsx` (projects, EN/PT copy, the two inline schematics). Each case states what it is (hackathon, pre-launch, open source, personal tool); none claims production use it does not have.
