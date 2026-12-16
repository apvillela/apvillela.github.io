"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

/* ============================================================
   DATA
   ============================================================ */

type Lang  = "en" | "pt";
type Theme = "light" | "dark";
type T<X>  = Record<Lang, X>;

const ME = {
  handle:   "apvillela",
  name:     "Alexandre Villela",
  email:    "ap.villela10@gmail.com",
  github:   "github.com/apvillela",
  linkedin: "linkedin.com/in/alexandre-pereira-villela",
};

interface Shot {
  src:     string;
  label:   T<string>;   // short name, the thing this shot proves
  caption: T<string>;
  width:   number;
  height:  number;
}

/* A project shows a walkthrough video, a set of stills, or nothing yet. */
type Media =
  | { kind: "video"; videoId: string }
  | { kind: "shots"; shots: Shot[] }
  | { kind: "diagram"; draw: "sentinel" | "postador" };   // drawn inline

interface ProjectLink {
  kind: "SRC" | "LIVE";
  href: string;
}

/* Said plainly so no interview question is a surprise: nothing here claims
   production use it does not have. */
type Status = "HACKATHON" | "PRE-LAUNCH" | "OPEN SOURCE" | "PERSONAL TOOL";

interface Project {
  id:       string;
  title:    string;
  summary:  T<string>;     // one line: what it is, for whom
  notes:    T<string[]>;   // the engineering decisions, drawing-notes style
  tools:    string[];
  links?:   ProjectLink[];
  media:    Media;
  status?:  Status;
  year:     string;
  measured?: { value: string; label: T<string> }[];   // test report, with how to reproduce
  measuredNote?: T<string>;
}

const PROJECTS: Project[] = [
  {
    id:      "01",
    title:   "Postador",
    summary: {
      en: "Video pipeline I built for my own short videos, and so far I am its only user: I send a raw phone clip to a Telegram bot and get back a cut, captioned vertical edit; nothing reaches Instagram, TikTok or YouTube (via Buffer) until I tap Post. First cloud runs in December 2026, nothing published yet.",
      pt: "Pipeline de vídeo que construí para os meus próprios vídeos curtos, e por enquanto o único usuário sou eu: mando um vídeo bruto do celular para um bot do Telegram e recebo de volta uma edição vertical cortada e legendada; nada chega ao Instagram, TikTok ou YouTube (via Buffer) antes de eu tocar em Postar. Primeiras execuções na nuvem em dezembro de 2026, nada publicado ainda.",
    },
    notes: {
      en: [
        "One Claude Haiku call per video plans the edit: title, caption, zooms and which retakes to drop. Its JSON is treated as untrusted input: indexes are range-checked, effects limited to known keys, and the 40% cut cap is enforced in code, not just asked for in the prompt.",
        "Hitting the model's usage limit defers the job instead of degrading it: it waits in Workers KV with the parsed reset time and a 15-minute cron dispatches it again, so a video is never half-edited.",
        "The preview message is the state store: title and caption live in the Telegram caption that both the Python job and the Worker parse, so no database holds a video's title or caption between preview and post.",
        "Silence trimming doesn't eat speech Whisper missed: where the VAD hears speech but Whisper returned no words, that slice is transcribed again on its own, and if it is still empty the audio stays in, uncaptioned.",
        "Scripture-aware captions: a spoken reference like “Filipenses quatro treze” is written as “Filipenses 4:13”, the passage read after it is matched against a public-domain Bible, and a mismatch is flagged in the preview, never in the post. Checked only on synthetic voice clips so far.",
        "A multi-user mode is built and tested against simulated Telegram updates, but not deployed: an allowlist, and a per-user queue on disk written before Telegram updates are acknowledged, so a restart resumes every video instead of losing it.",
      ],
      pt: [
        "Uma chamada ao Claude Haiku por vídeo planeja a edição: título, legenda, zooms e quais regravações tirar. O JSON dele é tratado como entrada não confiável: índices conferidos, efeitos limitados às chaves conhecidas, e o teto de 40% de corte é imposto no código, não só pedido no prompt.",
        "Bater o limite de uso do modelo adia o job em vez de degradá-lo: ele espera no Workers KV com o horário de reset e um cron de 15 minutos o dispara de novo, então nenhum vídeo sai editado pela metade.",
        "A mensagem de preview é o próprio estado: título e legenda moram no texto da própria mensagem de preview, que o job em Python e o Worker leem, então nenhum banco guarda o título ou a legenda de um vídeo entre a prévia e a postagem.",
        "O corte de silêncio não come fala que o Whisper pulou: onde o VAD ouve fala mas o Whisper não devolveu palavras, o trecho é transcrito de novo sozinho, e se continuar vazio o áudio fica, sem legenda.",
        "Legenda que entende a Bíblia: uma referência falada como “Filipenses quatro treze” vira “Filipenses 4:13”, o trecho lido em seguida é comparado com uma Bíblia em domínio público, e a divergência aparece como alerta na prévia, nunca no post. Por enquanto conferido só com áudios de voz sintética.",
        "Um modo multiusuário está pronto e testado com atualizações simuladas do Telegram, mas não está no ar: lista de usuários autorizados e uma fila em disco por usuário, gravada antes de confirmar as atualizações do Telegram, então um reinício retoma cada vídeo em vez de perdê-lo.",
      ],
    },
    tools:   ["Cloudflare Workers", "GitHub Actions", "Claude Haiku", "faster-whisper", "ffmpeg"],
    media:   { kind: "diagram", draw: "postador" },
    status:  "PERSONAL TOOL",
    year:    "2026",
  },
  {
    id:      "02",
    title:   "Decifra",
    summary: {
      en: "Conversational agent that reads Brazilian public-education editais and answers over WhatsApp and Telegram; every answer names the document and section it came from.",
      pt: "Agente conversacional que lê editais de educação pública e responde pelo WhatsApp e Telegram; toda resposta indica o documento e a seção de onde veio.",
    },
    notes: {
      en: [
        "Built by a team of four in 28 days for the 1st Jornada Incubintech hackathon (July 2026), and it runs as a demo. I led the team and built the WhatsApp channel, the voice-note pipeline and the grounding eval; my teammates built ingestion, the agent core, hybrid retrieval and the Telegram channel.",
        "Out-of-corpus questions get a refusal and the institution's official channel, never a guess. The demo wall logs every turn as cited or refused.",
        "24 editais, 265 openings and 69 campuses indexed in Postgres with pgvector and PostGIS; recommendations weigh travel distance against the enrolment calendar.",
        "Voice notes in Portuguese, Spanish or Haitian Creole are answered in the language they were spoken.",
      ],
      pt: [
        "Feito por uma equipe de quatro em 28 dias para a 1ª Jornada Incubintech (julho de 2026), e roda como demo. Liderei a equipe e construí o canal de WhatsApp, o pipeline de áudio e a avaliação de grounding; meus colegas construíram a ingestão, o núcleo do agente, a busca híbrida e o canal do Telegram.",
        "Perguntas fora do acervo recebem uma recusa e o canal oficial da instituição, nunca um chute. O painel da demo registra cada turno como citado ou recusado.",
        "24 editais, 265 vagas e 69 campi indexados no Postgres com pgvector e PostGIS; as recomendações pesam a distância de deslocamento contra o calendário de matrícula.",
        "Áudios em português, espanhol ou crioulo haitiano são respondidos no idioma em que foram falados.",
      ],
    },
    tools:   ["Google ADK", "Gemini", "PostgreSQL", "FastAPI"],
    media: {
      kind: "shots",
      shots: [
        {
          src:     "/shots/decifra-cited.webp",
          label:   { en: "Cited", pt: "Citado" },
          caption: {
            en: "A course question answered from the corpus: the reply names Edital 05/DEING/2024/1 and the annex it read.",
            pt: "Pergunta sobre um curso respondida pelo acervo: a resposta cita o Edital 05/DEING/2024/1 e o anexo consultado.",
          },
          width:   1280,
          height:  720,
        },
        {
          src:     "/shots/decifra-refused.webp",
          label:   { en: "Refused", pt: "Recusado" },
          caption: {
            en: "Asked for a medical course the corpus does not hold, the agent declines and forwards the institution's own portal.",
            pt: "Perguntado sobre um curso de medicina que o acervo não tem, o agente recusa e encaminha para o portal da própria instituição.",
          },
          width:   1280,
          height:  720,
        },
        {
          src:     "/shots/decifra-panel.webp",
          label:   { en: "Provenance", pt: "Procedência" },
          caption: {
            en: "Live wall for the demo: every turn lands here as answered-with-citation or refused, read straight off the answer log.",
            pt: "Painel ao vivo da demo: cada turno chega aqui como respondido com citação ou recusado, lido direto do log de respostas.",
          },
          width:   1760,
          height:  1100,
        },
      ],
    },
    measured: [
      { value: "54.3%", label: { en: "of logged answers cite a source", pt: "das respostas registradas citam uma fonte" } },
      { value: "85.1%", label: { en: "cite a source or refuse", pt: "citam uma fonte ou recusam" } },
      { value: "14/15", label: { en: "golden-set questions pass, in two runs", pt: "perguntas do conjunto de teste passam, em duas rodadas" } },
    ],
    measuredNote: {
      en: "Read from the demo's answer log on 5 Aug 2026, small talk included in the total; the golden set is 15 hand-written questions. Reproduce with make coverage and make eval.",
      pt: "Lido do log de respostas da demo em 5 ago. 2026, com conversa fiada incluída no total; o conjunto de teste tem 15 perguntas escritas à mão. Reproduza com make coverage e make eval.",
    },
    status:      "HACKATHON",
    year:        "2026",
  },
  {
    id:      "03",
    title:   "Halos",
    summary: {
      en: "Community platform for Catholic parishes: members post from a Mass, a rosary or a study group, and the feed threads it all inside the right community.",
      pt: "Plataforma de comunidade para paróquias católicas: membros postam de uma missa, um terço ou um grupo de estudo, e o feed organiza tudo dentro da comunidade certa.",
    },
    notes: {
      en: [
        "Feeds stay live through Firestore listeners, not polling; Cloud Functions carry fan-out and notifications.",
        "Security rules scope every read to the communities a member actually joined.",
        "Write paths pass through Upstash rate limiting before they touch Firestore.",
      ],
      pt: [
        "Os feeds ficam ao vivo com listeners do Firestore, sem polling; Cloud Functions cuidam do fan-out e das notificações.",
        "Regras de segurança limitam cada leitura às comunidades em que o membro de fato entrou.",
        "Escritas passam por rate limiting no Upstash antes de tocar o Firestore.",
      ],
    },
    tools:   ["Next.js", "Firebase", "Cloud Functions", "Upstash Redis"],
    links:   [{ kind: "LIVE", href: "https://halos.com.br" }],
    media: {
      kind: "shots",
      shots: [
        {
          src:     "/shots/halos-feed.webp",
          label:   { en: "Feed", pt: "Feed" },
          caption: {
            en: "A member's home feed: the community they belong to, then posts from Mass and the rosary with reactions threaded underneath.",
            pt: "O feed inicial de um membro: a comunidade a que pertence, depois posts da missa e do terço com as reações logo abaixo.",
          },
          width:   535,
          height:  1066,
        },
      ],
    },
    status:      "PRE-LAUNCH",
    year:        "2026",
  },
  {
    id:      "04",
    title:   "Sentinel",
    summary: {
      en: "Serverless lead-enrichment pipeline on AWS, wired into HubSpot: an LLM agent gathers the evidence, a deterministic scorer sets the number.",
      pt: "Pipeline serverless de enriquecimento de leads na AWS, ligado ao HubSpot: um agente de LLM reúne as evidências, um scorer determinístico define a nota.",
    },
    notes: {
      en: [
        "The model supplies the reasoning, never the score: the ReAct agent pulls comparable profiles from S3 Vectors, and if its answer disagrees with calculator_tool, the calculator wins.",
        "A HubSpot webhook, a scheduled reconciliation and a direct POST all land on one SQS queue, and both HubSpot paths share one mapping function, so a lead scores the same however it arrived.",
        "DynamoDB Streams feed BigQuery and the HubSpot write-back as independent consumers: a CRM outage never blocks analytics.",
        "No long-lived cloud keys: GitHub deploys over OIDC and AWS reaches GCP through Workload Identity Federation; third-party API keys live in SSM SecureString.",
      ],
      pt: [
        "O modelo fornece o raciocínio, nunca a nota: o agente ReAct busca perfis comparáveis no S3 Vectors e, se a resposta dele discordar do calculator_tool, vale a calculadora.",
        "Webhook do HubSpot, reconciliação agendada e POST direto caem na mesma fila SQS, e os dois caminhos do HubSpot usam a mesma função de mapeamento, então o lead recebe a mesma nota venha de onde vier.",
        "O DynamoDB Streams alimenta o BigQuery e o write-back no HubSpot como consumidores independentes: o CRM fora do ar nunca trava o analytics.",
        "Sem chaves de nuvem de longa duração: o GitHub faz deploy via OIDC e a AWS acessa o GCP por Workload Identity Federation; as chaves de APIs de terceiros ficam no SSM SecureString.",
      ],
    },
    tools:   ["AWS Lambda", "SQS", "LangChain", "S3 Vectors"],
    links:   [{ kind: "SRC", href: "https://github.com/apvillela/aws-ai-agent" }],
    media:   { kind: "diagram", draw: "sentinel" },
    status:  "OPEN SOURCE",
    year:    "2026",
  },
];

const ABOUT: T<string[]> = {
  en: [
    "Backend engineer building async pipelines, serverless infrastructure and LLM agents.",
    "The common thread is designing around failure: messages that redeliver instead of vanish, agents that cite or refuse instead of guess, jobs that wait out a quota instead of shipping half-done.",
  ],
  pt: [
    "Engenheiro backend construindo pipelines assíncronos, infraestrutura serverless e agentes de LLM.",
    "O fio condutor é projetar em torno da falha: mensagens que são reentregues em vez de sumir, agentes que citam ou recusam em vez de chutar, jobs que esperam a cota voltar em vez de entregar pela metade.",
  ],
};

const UI = {
  en: {
    identity: "Identity", work: "Selected work", contact: "Contact",
    navIdentity: "IDENTITY", navWork: "WORK", navContact: "CONTACT",
    role: "ROLE", roleValue: "Backend Engineer", maintainer: "MAINTAINER",
    notes: "NOTES", measured: "MEASURED", plate: "PL.", shots: "screenshots", engNotes: "engineering notes",
    links: { SRC: "SRC", LIVE: "LIVE" },
    status: { HACKATHON: "HACKATHON", "PRE-LAUNCH": "PRE-LAUNCH", "OPEN SOURCE": "OPEN SOURCE", "PERSONAL TOOL": "PERSONAL TOOL" },
    availability: "AVAILABILITY", availValue: "Remote, from Florianópolis, Brazil (UTC−3)",
    hire: "Open to remote backend/AI contracts", hireAction: "Email me",
    cv: "Download CV (PDF)", emailMe: "Email me",
    enlarge: "Enlarge screenshot", close: "Close", pan: "Drag to pan",
    language: "Language", theme: "Theme", light: "Paper", dark: "Blueprint",
    skip: "Skip to content", newTab: "opens in a new tab",
  },
  pt: {
    identity: "Identidade", work: "Trabalhos selecionados", contact: "Contato",
    navIdentity: "IDENTIDADE", navWork: "TRABALHO", navContact: "CONTATO",
    role: "CARGO", roleValue: "Engenheiro Backend", maintainer: "MANTENEDOR",
    notes: "NOTAS", measured: "MEDIDO", plate: "PR.", shots: "capturas de tela", engNotes: "notas de engenharia",
    links: { SRC: "CÓDIGO", LIVE: "NO AR" },
    status: { HACKATHON: "HACKATHON", "PRE-LAUNCH": "PRÉ-LANÇAMENTO", "OPEN SOURCE": "CÓDIGO ABERTO", "PERSONAL TOOL": "USO PRÓPRIO" },
    availability: "DISPONIBILIDADE", availValue: "Remoto, de Florianópolis (UTC−3)",
    hire: "Aberto a contratos remotos de backend/IA", hireAction: "Enviar e-mail",
    cv: "Baixar CV em inglês (PDF)", emailMe: "Enviar e-mail",
    enlarge: "Ampliar captura", close: "Fechar", pan: "Arraste para mover",
    language: "Idioma", theme: "Tema", light: "Papel", dark: "Planta",
    skip: "Pular para o conteúdo", newTab: "abre em nova aba",
  },
};

type Copy = (typeof UI)["en"];

/* ============================================================
   HELPERS
   ============================================================ */

/* Which section sits under the reading line, for the mobile index strip. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

function store(key: string, value?: string) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {}
  return null;
}

/* The inline script in layout.tsx already put the stored/system choice on
   <html> before paint; this just mirrors it into React and persists changes. */
function usePrefs() {
  const [lang, setLang]   = useState<Lang>("en");
  const [theme, setTheme] = useState<Theme>("light");

  // read after mount on purpose: the static HTML is always EN/light, so reading
  // storage during render would break hydration
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (store("lang") === "pt") setLang("pt");
    if (document.documentElement.dataset.theme === "dark") setTheme("dark");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  return {
    lang,
    theme,
    pickLang: (l: Lang) => { setLang(l); store("lang", l); },
    pickTheme: (t: Theme) => {
      setTheme(t);
      store("theme", t);
      document.documentElement.dataset.theme = t;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#0F1D36" : "#E9E7E0");
    },
  };
}

function YouTube({ videoId, title }: { videoId: string; title: string }) {
  return (
    <div className="spec-video">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}

const PLATE_LETTERS = ["A", "B", "C", "D", "E", "F"];

/* Stills tipped into the document as plates: an index strip when there is more
   than one, then a mount with a printed margin carrying the caption. */
function Shots({ shots, title, lang, t }: { shots: Shot[]; title: string; lang: Lang; t: Copy }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const shot = shots[active];

  // a horizontal swipe on the plate turns to the neighbouring one
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    setActive((i) => Math.min(shots.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1))));
  };

  return (
    <div className="spec-shots">
      {shots.length > 1 && (
        <div className="spec-shot-tabs" role="group" aria-label={`${title}: ${t.shots}`}>
          {shots.map((s, i) => (
            <button
              key={s.src}
              type="button"
              className="spec-shot-tab"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <span className="spec-shot-tab-ref">{t.plate} {PLATE_LETTERS[i]}</span>
              <span className="spec-shot-tab-label">{s.label[lang]}</span>
            </button>
          ))}
        </div>
      )}

      <figure className="spec-plate">
        <div
          className="spec-plate-mount"
          onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchEnd={onTouchEnd}
        >
          <button type="button" className="spec-plate-zoom" aria-label={t.enlarge} onClick={() => setZoomed(true)}>
            <Image
              src={shot.src}
              alt={shot.caption[lang]}
              width={shot.width}
              height={shot.height}
              sizes="(max-width: 640px) 100vw, 1040px"
              className="spec-plate-img"
            />
          </button>
        </div>
        <figcaption className="spec-plate-cap">
          <span className="spec-plate-ref">{t.plate} {PLATE_LETTERS[active]}</span>
          {shot.caption[lang]}
        </figcaption>
      </figure>
      {zoomed && <Viewer shot={shot} lang={lang} t={t} onClose={() => setZoomed(false)} />}
    </div>
  );
}

/* Full-size plate on its own sheet. On a phone the landscape stills open at
   their real width so the UI text is readable, and the sheet pans. */
function Viewer({ shot, lang, t, onClose }: { shot: Shot; lang: Lang; t: Copy; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    const body = d.querySelector<HTMLElement>(".spec-viewer-body");
    if (body) body.scrollLeft = (body.scrollWidth - body.clientWidth) / 2;
  }, []);

  return (
    <dialog
      ref={ref}
      className="spec-viewer"
      aria-label={shot.caption[lang]}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="spec-viewer-bar">
        <span>{shot.label[lang]}</span>
        <span className="spec-viewer-hint">{t.pan}</span>
        <button type="button" onClick={() => ref.current?.close()}>{t.close} <span aria-hidden="true">✕</span></button>
      </div>
      <div className="spec-viewer-body">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={shot.src}
          alt={shot.caption[lang]}
          width={shot.width}
          height={shot.height}
          style={{ "--w": `${shot.width}px` } as React.CSSProperties}
          className={shot.width > shot.height ? "is-wide" : undefined}
        />
      </div>
    </dialog>
  );
}

/* A lone portrait still is too narrow to carry the full column, so it runs
   beside the prose instead of stranding empty paper either side of it. */
function soloPortrait(project: Project): Shot | null {
  if (project.media.kind !== "shots" || project.media.shots.length !== 1) return null;
  const shot = project.media.shots[0];
  return shot.height > shot.width ? shot : null;
}

function BarePlate({ shot, lang }: { shot: Shot; lang: Lang }) {
  return (
    <div className="spec-plate spec-plate--bare">
      <div className="spec-plate-mount">
        <Image
          src={shot.src}
          alt={shot.caption[lang]}
          width={shot.width}
          height={shot.height}
          sizes="(max-width: 640px) 100vw, 320px"
          className="spec-plate-img"
        />
      </div>
    </div>
  );
}

function ProjectMedia({ project, lang, t }: { project: Project; lang: Lang; t: Copy }) {
  if (project.media.kind === "shots") {
    return <Shots shots={project.media.shots} title={project.title} lang={lang} t={t} />;
  }
  if (project.media.kind === "video") {
    return <YouTube videoId={project.media.videoId} title={project.title} />;
  }
  return project.media.draw === "postador" ? <PostadorDiagram lang={lang} /> : <SentinelDiagram lang={lang} />;
}

/* Two-position switch set like the meta grid: hairline box, active cell inked. */
function Switch<V extends string>({
  label, value, options, onPick,
}: {
  label: string;
  value: V;
  options: { value: V; text: React.ReactNode; name?: string; title?: string }[];
  onPick: (v: V) => void;
}) {
  return (
    <div className="spec-switch" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          aria-label={o.name}
          title={o.title}
          onClick={() => onPick(o.value)}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}

/* Sentinel drawn as a schematic sheet: AWS and GCP as dashed boundaries,
   balloons keyed to the numbered NOTES beside it, and a title block. */
const DG = {
  en: {
    aria: "Sentinel architecture: three ingress paths converge on one SQS queue, an AI enrichment Lambda scores each lead with a RAG tool over S3 Vectors and a deterministic calculator, results land in DynamoDB and stream to BigQuery and back to HubSpot.",
    crm: "HubSpot CRM", client: "API client", reconcile: "reconcile", visibility: "300 s visibility",
    after3: "after 3", similar: "similar profiles", query: "query", context: "score · tier · RAG context",
    writeback: "contact write-back", title: "lead enrichment", sheet: "SHEET 1/1",
  },
  pt: {
    aria: "Arquitetura do Sentinel: três entradas convergem numa fila SQS, uma Lambda de enriquecimento pontua cada lead com uma ferramenta RAG sobre o S3 Vectors e uma calculadora determinística, o resultado vai para o DynamoDB e segue em stream para o BigQuery e de volta ao HubSpot.",
    crm: "HubSpot CRM", client: "cliente da API", reconcile: "reconciliação", visibility: "visibilidade 300 s",
    after3: "após 3", similar: "perfis similares", query: "consulta", context: "nota · tier · contexto RAG",
    writeback: "write-back no contato", title: "enriquecimento de leads", sheet: "FOLHA 1/1",
  },
};

function DgBox({ x, y, w, h, title, lines = [], accent }: {
  x: number; y: number; w: number; h: number; title: string; lines?: string[]; accent?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={accent ? "dg-box dg-box--accent" : "dg-box"} />
      <text x={x + 9} y={y + 16} className="dg-title">{title}</text>
      {lines.map((l, i) => (
        <text key={i} x={x + 9} y={y + 29 + i * 12} className="dg-sub">{l}</text>
      ))}
    </g>
  );
}

function Balloon({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={8} className="dg-balloon" />
      <text x={x} y={y + 3.2} className="dg-balloon-num">{n}</text>
    </g>
  );
}

function SentinelDiagram({ lang }: { lang: Lang }) {
  const d = DG[lang];
  return (
    <div className="spec-diagram">
      <svg viewBox="0 0 360 640" role="img" aria-label={d.aria}>
        <defs>
          <marker id="dg-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" className="dg-arrowhead" />
          </marker>
        </defs>

        <rect x="0.5" y="0.5" width="359" height="639" className="dg-frame" />

        {/* outside the stack */}
        <text x="122" y="22" className="dg-ext">{d.crm}</text>
        <text x="296" y="22" className="dg-ext">{d.client}</text>
        <path d="M64 40 V31 H180 V40" className="dg-line" />
        {[64, 180].map((x) => (
          <path key={x} d={`M${x} 40 V64`} className="dg-line" markerEnd="url(#dg-arrow)" />
        ))}
        <path d="M296 28 V64" className="dg-line" markerEnd="url(#dg-arrow)" />

        {/* AWS boundary */}
        <rect x="6" y="48" width="348" height="434" className="dg-zone" />
        <text x="14" y="476" className="dg-zone-label">AWS · SAM</text>

        <DgBox x={12}  y={66} w={104} h={52} title="webhook λ" lines={["HubSpot", "HMAC v3"]} />
        <DgBox x={128} y={66} w={104} h={52} title="poll λ"    lines={["EventBridge", d.reconcile]} />
        <DgBox x={244} y={66} w={104} h={52} title="ingest λ"  lines={["POST /leads", "API key"]} />

        <path d="M64 118 V150 H296 V118 M180 118 V150" className="dg-line" />
        <path d="M180 150 V170" className="dg-line" markerEnd="url(#dg-arrow)" />
        <circle cx="180" cy="150" r="2.5" className="dg-node" />
        <Balloon x={204} y={161} n={2} />

        <DgBox x={100} y={172} w={160} h={44} title="SQS · leads" lines={[d.visibility]} />
        <path d="M260 194 H298" className="dg-line dg-line--dashed" markerEnd="url(#dg-arrow)" />
        <text x="279" y="189" className="dg-edge">{d.after3}</text>
        <DgBox x={300} y={178} w={48} h={32} title="DLQ" lines={["14 d"]} />

        <path d="M180 216 V242" className="dg-line" markerEnd="url(#dg-arrow)" />

        <DgBox x={12} y={244} w={336} h={118} title="AI enrichment λ" lines={["LangChain ReAct · Gemini 2.5 Flash"]} accent />
        <DgBox x={24}  y={292} w={152} h={56} title="rag_tool"        lines={[d.similar, "cosine · 1024-d"]} />
        <DgBox x={184} y={292} w={152} h={56} title="calculator_tool" lines={["score 0–100", "VIP · HOT · COLD"]} />
        <Balloon x={336} y={292} n={1} />

        <path d="M100 348 V372" className="dg-line dg-line--dashed" markerEnd="url(#dg-arrow)" />
        <text x="106" y="371" className="dg-edge dg-edge--start">{d.query}</text>
        <DgBox x={24} y={374} w={140} h={34} title="S3 Vectors" lines={["gemini-embedding"]} />

        <path d="M260 362 V424" className="dg-line" markerEnd="url(#dg-arrow)" />
        <DgBox x={172} y={426} w={176} h={44} title="DynamoDB · leads" lines={[d.context]} />

        <path d="M260 470 V500 M90 500 H260" className="dg-line" />
        {[90, 260].map((x) => (
          <path key={x} d={`M${x} 500 V522`} className="dg-line" markerEnd="url(#dg-arrow)" />
        ))}
        <circle cx="260" cy="500" r="2.5" className="dg-node" />
        <text x="252" y="492" className="dg-edge dg-edge--end">streams</text>
        <Balloon x={282} y={487} n={3} />

        {/* GCP boundary */}
        <rect x="6" y="514" width="168" height="72" className="dg-zone" />
        <text x="14" y="581" className="dg-zone-label">GCP</text>
        <Balloon x={174} y={514} n={4} />
        <DgBox x={12}  y={524} w={156} h={44} title="BigQuery" lines={["→ Looker Studio"]} />
        <DgBox x={192} y={524} w={156} h={44} title="HubSpot"  lines={[d.writeback]} />

        {/* title block */}
        <path d="M6 596 H354 V634 H6 Z M122 596 V634 M282 596 V634" className="dg-titleblock" />
        <text x="16" y="619" className="dg-tb-name">SENTINEL</text>
        <text x="132" y="619" className="dg-sub">{d.title}</text>
        <text x="292" y="619" className="dg-sub">{d.sheet}</text>
      </svg>
    </div>
  );
}

/* Postador on the same sheet idiom: Cloudflare and GitHub Actions as dashed
   boundaries, balloons keyed to its NOTES. */
const PD = {
  en: {
    aria: "Postador pipeline: a clip sent to a Telegram bot reaches a Cloudflare Worker, which dispatches a GitHub Actions job that downloads, transcribes, asks Claude Haiku for an edit plan, renders and sends a preview back. A tap on Post dispatches a second run that downloads the rendered video and uploads it through Buffer. A job that hits the model's usage limit waits in Workers KV and a cron dispatches it again.",
    bot: "Telegram bot", secret: "secret header", allow: "one allowed chat", deferred: "deferred jobs",
    cron: "cron every 15 min", retry: "retry", dispatch: "dispatch", limit: "usage limit",
    plan: "edit plan", json: "JSON: title, caption, zooms, cuts", checked: "checked in code, cut ≤ 40%",
    back: "sent back to Telegram", tap: "tap Post", post: "post job", after: "downloads the run's artifact",
    title: "video pipeline", sheet: "SHEET 1/1",
  },
  pt: {
    aria: "Pipeline do Postador: um clipe enviado a um bot do Telegram chega a um Cloudflare Worker, que dispara um job no GitHub Actions que baixa, transcreve, pede ao Claude Haiku um plano de edição, renderiza e devolve uma prévia. Um toque em Postar dispara uma segunda execução, que baixa o vídeo renderizado e o envia pelo Buffer. Um job que bate o limite de uso do modelo espera no Workers KV e um cron o dispara de novo.",
    bot: "bot do Telegram", secret: "header secreto", allow: "um único chat", deferred: "jobs adiados",
    cron: "cron a cada 15 min", retry: "reenvia", dispatch: "dispatch", limit: "limite de uso",
    plan: "plano de edição", json: "JSON: título, legenda, zoom, cortes", checked: "validado no código, corte ≤ 40%",
    back: "volta para o Telegram", tap: "toque em Postar", post: "job de postagem", after: "baixa o artefato do run",
    title: "pipeline de vídeo", sheet: "FOLHA 1/1",
  },
};

function PostadorDiagram({ lang }: { lang: Lang }) {
  const d = PD[lang];
  return (
    <div className="spec-diagram">
      <svg viewBox="0 0 360 566" role="img" aria-label={d.aria}>
        <defs>
          <marker id="pd-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" className="dg-arrowhead" />
          </marker>
        </defs>

        <rect x="0.5" y="0.5" width="359" height="565" className="dg-frame" />

        <text x="82" y="22" className="dg-ext">{d.bot}</text>
        <path d="M82 28 V62" className="dg-line" markerEnd="url(#pd-arrow)" />

        {/* Cloudflare boundary */}
        <rect x="6" y="48" width="348" height="88" className="dg-zone" />
        <text x="92" y="130" className="dg-zone-label">CLOUDFLARE</text>
        <DgBox x={12}  y={64} w={140} h={52} title="webhook Worker" lines={[d.secret, d.allow]} />
        <DgBox x={208} y={64} w={140} h={52} title="Workers KV"     lines={[d.deferred, d.cron]} />
        <path d="M208 100 H154" className="dg-line dg-line--dashed" markerEnd="url(#pd-arrow)" />
        <text x="181" y="94" className="dg-edge">{d.retry}</text>
        <Balloon x={348} y={64} n={2} />

        <path d="M82 116 V174" className="dg-line" markerEnd="url(#pd-arrow)" />
        <text x="88" y="150" className="dg-edge dg-edge--start">{d.dispatch}</text>

        {/* GitHub Actions boundary */}
        <rect x="6" y="156" width="348" height="296" className="dg-zone" />
        <text x="14" y="446" className="dg-zone-label">GITHUB ACTIONS</text>

        <DgBox x={24}  y={176} w={150} h={40} title="download"   lines={["Telethon MTProto"]} />
        <DgBox x={186} y={176} w={150} h={40} title="transcribe" lines={["faster-whisper + VAD"]} />
        <path d="M174 196 H184" className="dg-line" markerEnd="url(#pd-arrow)" />
        <Balloon x={186} y={176} n={4} />

        <path d="M261 216 V234" className="dg-line" markerEnd="url(#pd-arrow)" />
        <DgBox x={24} y={236} w={312} h={56} title={`${d.plan} · Claude Haiku`} lines={[d.json, d.checked]} accent />
        <Balloon x={306} y={236} n={1} />
        <path d="M336 264 H346 V118" className="dg-line dg-line--dashed" markerEnd="url(#pd-arrow)" />
        <text x="340" y="150" className="dg-edge dg-edge--end">{d.limit}</text>

        <path d="M99 292 V310" className="dg-line" markerEnd="url(#pd-arrow)" />
        <DgBox x={24}  y={312} w={150} h={40} title="render"  lines={["ffmpeg 1080×1920"]} />
        <DgBox x={186} y={312} w={150} h={40} title="preview" lines={[d.back]} />
        <path d="M174 332 H184" className="dg-line" markerEnd="url(#pd-arrow)" />
        <Balloon x={336} y={312} n={3} />

        <path d="M261 352 V390" className="dg-line dg-line--dashed" markerEnd="url(#pd-arrow)" />
        <text x="267" y="375" className="dg-edge dg-edge--start">{d.tap}</text>
        <DgBox x={24} y={392} w={312} h={40} title={d.post} lines={[d.after]} />

        <path d="M180 432 V468" className="dg-line" markerEnd="url(#pd-arrow)" />
        <DgBox x={90} y={470} w={180} h={40} title="Buffer" lines={["Instagram, TikTok, YouTube"]} />

        {/* title block */}
        <path d="M6 522 H354 V560 H6 Z M122 522 V560 M282 522 V560" className="dg-titleblock" />
        <text x="16" y="545" className="dg-tb-name">POSTADOR</text>
        <text x="132" y="545" className="dg-sub">{d.title}</text>
        <text x="292" y="545" className="dg-sub">{d.sheet}</text>
      </svg>
    </div>
  );
}

/* ============================================================
   PAGE
   ============================================================ */

const SECTION_IDS = ["identity", "work", "contact"];
const CV_PATH = "/alexandre-villela-cv.pdf";

export default function Home() {
  const { lang, theme, pickLang, pickTheme } = usePrefs();
  const t = UI[lang];
  const active = useActiveSection(SECTION_IDS);
  const sections = [
    { id: "identity", num: "§1", label: t.navIdentity },
    { id: "work",     num: "§2", label: t.navWork },
    { id: "contact",  num: "§3", label: t.navContact },
  ];

  return (
    <div className="theme-spec">
      <a className="spec-skip" href="#main">{t.skip}</a>
      {/* scrolls away with the masthead so the sticky bar stays short on a phone */}
      <a className="spec-hire" href={`mailto:${ME.email}?subject=${encodeURIComponent("Remote backend/AI contract")}`}>
        <span className="spec-hire-inner">
          <span className="spec-hire-text">{t.hire}</span>
          <span className="spec-hire-action">{t.hireAction}</span>
        </span>
      </a>
      <nav className="spec-nav">
        <div className="spec-nav-inner">
          <span style={{ fontWeight: 700 }}>APV/PORTFOLIO</span>
          <div className="spec-nav-links">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined}>
                {s.num} {s.label}
              </a>
            ))}
          </div>
          <div className="spec-nav-controls">
            <Switch
              label={t.language}
              value={lang}
              onPick={pickLang}
              options={[
                { value: "en", text: <>EN<span className="sr-only">, English</span></>, title: "English" },
                { value: "pt", text: <>PT<span className="sr-only">, Português (Brasil)</span></>, title: "Português (Brasil)" },
              ]}
            />
            <Switch
              label={t.theme}
              value={theme}
              onPick={pickTheme}
              options={[
                { value: "light", text: <span className="spec-swatch spec-swatch--light" />, name: t.light, title: t.light },
                { value: "dark",  text: <span className="spec-swatch spec-swatch--dark" />,  name: t.dark,  title: t.dark },
              ]}
            />
          </div>
        </div>
        <div className="spec-nav-index">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "location" : undefined}>
              <span>{s.num}</span> {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="spec-frame">
        <main id="main">
          {/* Masthead */}
          <header style={{ padding: "clamp(48px, 8vw, 96px) 0 clamp(40px, 6vw, 64px)" }}>
            <h1 className="spec-h1">
              Alexandre
              <br />
              Villela
            </h1>

            <div style={{ margin: "clamp(28px, 4vw, 44px) 0 0" }}>
              <dl className="spec-meta">
                <div>
                  <dt>{t.role}</dt>
                  <dd>{t.roleValue}</dd>
                </div>
                <div>
                  <dt>{t.maintainer}</dt>
                  <dd>{ME.handle}</dd>
                </div>
                <div className="spec-avail">
                  <dt>{t.availability}</dt>
                  <dd>
                    <p className="spec-avail-text">{t.availValue}</p>
                    <div className="spec-avail-actions">
                      <a className="spec-avail-cv" href={CV_PATH} type="application/pdf" hrefLang="en" download>{t.cv}</a>
                      <a href={`mailto:${ME.email}`}>{t.emailMe}</a>
                    </div>
                  </dd>
                </div>
              </dl>
            </div>
          </header>

          {/* §1 Identity */}
          <section id="identity" className="spec-sec">
            <div className="spec-sec-head reveal">
              <span className="spec-sec-num">§1</span>
              <h2 className="spec-sec-title">{t.identity}</h2>
            </div>
            {ABOUT[lang].map((line, i) => (
              <div key={i} className="spec-clause reveal">
                <span className="spec-clause-num">1.{i + 1}</span>
                <p>{line}</p>
              </div>
            ))}
          </section>

          {/* §2 Work */}
          <section id="work" className="spec-sec">
            <div className="spec-sec-head reveal">
              <span className="spec-sec-num">§2</span>
              <h2 className="spec-sec-title">{t.work}</h2>
            </div>
            {PROJECTS.map((p) => {
              const solo = soloPortrait(p);
              const aside = solo || p.media.kind === "diagram";
              return (
                <figure key={p.id} className={`spec-fig reveal${aside ? " spec-fig--aside" : ""}`}>
                  <figcaption className="spec-fig-caption">
                    <span className="spec-fig-num">FIG. {p.id}</span>
                    <h3 className="spec-fig-title">{p.title}</h3>
                    {p.status && <span className="spec-status">{t.status[p.status]}</span>}
                    {p.links?.map((l) => (
                      <a key={l.href} className="spec-fig-link" href={l.href} target="_blank" rel="noreferrer">
                        {t.links[l.kind]} <span aria-hidden="true">↗</span>
                        <span className="sr-only">({t.newTab})</span>
                      </a>
                    ))}
                    <span className="spec-fig-year">{p.year}</span>
                  </figcaption>
                  <div className="spec-fig-body">
                    {solo ? <BarePlate shot={solo} lang={lang} /> : <ProjectMedia project={p} lang={lang} t={t} />}
                    <div>
                      {solo && <p className="spec-plate-note">{solo.caption[lang]}</p>}
                      <p className="spec-fig-desc">{p.summary[lang]}</p>
                      {p.measured && (
                        <div className="spec-measured">
                          <p className="spec-measured-head">{t.measured}</p>
                          <dl>
                            {p.measured.map((m) => (
                              <div key={m.value}>
                                <dt>{lang === "pt" ? m.value.replace(".", ",") : m.value}</dt>
                                <dd>{m.label[lang]}</dd>
                              </div>
                            ))}
                          </dl>
                          {p.measuredNote && <p className="spec-measured-note">{p.measuredNote[lang]}</p>}
                        </div>
                      )}
                      <ol className="spec-notes" data-label={t.notes} aria-label={`${p.title}: ${t.engNotes}`}>
                        {p.notes[lang].map((n, i) => (
                          <li key={i}>
                            <span className="spec-note-num">{i + 1}.</span>
                            {n}
                          </li>
                        ))}
                      </ol>
                      <ul className="spec-tools">
                        {p.tools.map((tool) => (
                          <li key={tool} className="spec-tool">{tool}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </figure>
              );
            })}
          </section>

          {/* §3 Contact */}
          <section id="contact" className="spec-sec">
            <div className="spec-sec-head reveal">
              <span className="spec-sec-num">§3</span>
              <h2 className="spec-sec-title">{t.contact}</h2>
            </div>
            <div className="reveal">
              {[
                { label: "EMAIL",    href: `mailto:${ME.email}`,        text: ME.email    },
                { label: "GITHUB",   href: `https://${ME.github}`,      text: ME.github   },
                { label: "LINKEDIN", href: `https://${ME.linkedin}`,    text: ME.linkedin },
              ].map((ref, i) => (
                <a
                  key={ref.label}
                  className="spec-ref"
                  href={ref.href}
                  target={ref.label === "EMAIL" ? undefined : "_blank"}
                  rel="noreferrer"
                >
                  <span className="spec-ref-num">[{i + 1}]</span>
                  <span className="spec-ref-label">{ref.label}</span>
                  {/* break long handles at their slashes, never mid-word */}
                  <span className="spec-ref-value">
                    {ref.text.split("/").map((part, j) => (
                      <span key={j}>{j > 0 && <>/<wbr /></>}{part}</span>
                    ))}
                  </span>
                  {ref.label !== "EMAIL" && <span className="sr-only">({t.newTab})</span>}
                </a>
              ))}
            </div>
          </section>

        </main>

        <footer className="spec-footer">APV/PORTFOLIO · REV. 2026.12</footer>
      </div>
    </div>
  );
}
