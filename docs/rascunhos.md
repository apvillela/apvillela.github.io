# Rascunhos (nada aplicado em conta nenhuma)

Texto público em inglês, notas em português. Toda afirmação aqui já está no site ou no CV.

## 1. Título do CV: escolher 1 de 3

Vai na linha abaixo do nome em `backend-portfolio/cv/alexandre-villela-cv.html` (`<p class="role">`). Hoje está `Backend Engineer / open to remote backend and AI contracts`; o complemento `/ open to remote backend and AI contracts` continua em qualquer opção.

| | Título | Quando usar |
|---|---|---|
| A | `Backend Engineer, async pipelines and LLM agents` | Mais perto do site; serve para vaga backend e para vaga de IA. |
| B | `Backend & AI Engineer (Python, AWS)` | Puxa para "AI engineer" e deixa o stack no título, bom para filtro de ATS. |
| C | `Python Backend Engineer, serverless and LLM agents` | Para vagas que pedem "Python developer" pelo nome. |

Depois de escolher: trocar a linha, regenerar o PDF (comando no `CLAUDE.md`) e conferir `pdfinfo` com Pages: 1.

### A confirmar antes de mandar o CV a alguém

- Cargo exato no emprego atual: [a confirmar]
- Mês de conclusão da graduação no IFSC (o CV diz Jun 2027): [a confirmar]
- Fonte do "1M+ downloads" do app Mibo Smart: [a confirmar]

## 2. Frase única (GitHub e LinkedIn)

Mesma frase do site (§1.1 + a faixa do topo). Cabe na bio do GitHub (160) e no headline do LinkedIn (220).

```text
Backend engineer building async pipelines, serverless infrastructure and LLM agents, open to remote backend/AI contracts.
```

## 3. README do perfil do GitHub (`apvillela/apvillela`)

Ordem igual à do site. Decifra sem números da avaliação até a equipe aprovar.

```markdown
### Alexandre Villela, backend engineer

I build async pipelines, serverless infrastructure and LLM agents, and I design them around failure: messages that redeliver instead of vanish, agents that cite or refuse instead of guess, jobs that wait out a quota instead of shipping half-done.

- **Postador**: the video pipeline I use for my own short videos. A Telegram bot, a Cloudflare Worker and GitHub Actions; one Claude Haiku call plans each edit and code enforces the limits. I am its only user so far.
- **Decifra**: tech lead of a four-person hackathon team. A WhatsApp/Telegram agent that names the document and section it read, or refuses.
- **[Sentinel](https://github.com/apvillela/aws-ai-agent)**: serverless lead enrichment on AWS wired to HubSpot. One SQS queue with a dead-letter queue; an LLM agent writes the reasoning, a deterministic scorer sets the number.

Open to remote backend/AI contracts · Florianópolis, UTC−3
[Site](https://apvillela.github.io) · [CV](https://apvillela.github.io/alexandre-villela-cv.pdf) · [LinkedIn](https://linkedin.com/in/alexandre-pereira-villela)
```
