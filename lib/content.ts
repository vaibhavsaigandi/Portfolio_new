// Every word on the site comes from this file. Edit here, nowhere else.

export const profile = {
  name: 'Sai Vaibhav Gandi',
  headline: 'I build full-stack products and the retrieval systems behind AI answers.',
  intro:
    'Software engineer in California with 3+ years of production work in Python, Java and JavaScript.',
  // Paste a Web3Forms access key here (it is safe to be public) and the contact form sends messages itself.
  formKey: '',
  linkedin: 'https://www.linkedin.com/in/saivaibhavgandi/',
  github: 'https://github.com/vaibhavsaigandi',
}

export type Job = { company: string; role: string; dates: string; place: string; points: string[] }

export const experience: Job[] = [
  {
    company: 'NeuroNet Solutions',
    role: 'Full Stack Developer (AI/ML)',
    dates: 'Jan 2026 to present',
    place: 'Remote',
    points: [
      'Designed and built a compliance assistant for a banking client: ingestion pipeline, async FastAPI service on AWS, and a React interface that streams answers. Policy lookup time fell 61% in a 20-person timed test.',
      'Reached 80% adoption among eligible employees within six weeks of launch.',
      'Raised top-3 retrieval accuracy from 69% to 88% with hybrid search and reranking over 5,000 documents.',
      'Built citation validation that checks every cited clause exists before an answer is shown.',
      'Cut approval-to-searchable time from 8 hours to 35 minutes with incremental indexing.',
      'Built LangGraph agents using function calling and MCP, cutting manual task time 40%, and an LLM-as-judge benchmark that cut cost per query 35%.',
      'Own CI/CD, monitoring and on-call, review pull requests and mentor a junior engineer.',
    ],
  },
  {
    company: 'VSoft Corp',
    role: 'AI / Full-Stack Engineer',
    dates: 'Mar to Dec 2025',
    place: 'Remote',
    points: [
      'Built a billing-dispute investigation tool with AI-drafted explanations, cutting median investigation time 33% across 800+ cases.',
      'Rolled it out behind a feature flag to 74 of 96 eligible agents, with a fallback for LLM outages.',
      'Cut wrong-amount AI drafts from 16 to 3 per 200 by computing charges in the billing service, not the model.',
      'Cut p95 page load from 1.8s to 740ms with Node.js and Spring Boot APIs that fetch data in parallel.',
    ],
  },
  {
    company: 'State Street',
    role: 'Full Stack Developer',
    dates: 'Nov 2021 to Jul 2022',
    place: 'India',
    points: [
      'Built a seat-allocation system for 3,000+ employees, cutting errors 95% and turnaround from 3 days to 3 hours.',
      'Built Skill Central, a skills platform with real-time matching search that cut HR time 50%.',
      'Migrated legacy Java websites to React and Node.js.',
    ],
  },
  {
    company: 'Tata Consultancy Services',
    role: 'Assistant System Engineer, Full Stack Developer',
    dates: 'Oct 2020 to Nov 2021',
    place: 'India',
    points: [
      'Built REST APIs with 99.9% uptime and sub-300ms responses, and cut SQL query time 25%.',
      'Migrated legacy Java websites to React and Node.js and automated manual team workflows.',
    ],
  },
]

export const education = [
  { school: 'University of Florida', degree: 'MS, Computer and Information Sciences', dates: '2023 to 2024' },
  { school: 'GITAM University', degree: 'B.Tech, Computer Science', dates: '2016 to 2020' },
]

export type Kind = 'Web apps' | 'Tools and experiments'
export type Project = { name: string; kind: Kind; summary: string; stack: string[] }

export const featured = {
  name: 'ProdRAG',
  summary:
    'An agentic retrieval-augmented generation system, with retrieval, reranking and generation as separate, testable stages.',
  stack: ['LangGraph', 'SQLite-vec', 'Cross-encoder reranking', 'FastAPI', 'React'],
  facts: ['14 modules', '103 passing Pytest unit tests'],
  stages: [
    { name: 'Question', detail: 'React sends the question to a FastAPI service.' },
    { name: 'Orchestrate', detail: 'A LangGraph state graph decides which steps run.' },
    { name: 'Retrieve', detail: 'SQLite-vec finds the closest passages.' },
    { name: 'Rerank', detail: 'A cross-encoder reorders them by relevance.' },
    { name: 'Answer', detail: 'The best passages ground the reply.' },
  ],
}

export const projects: Project[] = [
  {
    name: 'JobO',
    kind: 'Web apps',
    summary: 'A niche job board with separate, role-based dashboards for employers and applicants.',
    stack: ['React', 'Node.js', 'MongoDB'],
  },
  {
    name: 'QuickChat',
    kind: 'Web apps',
    summary: 'Real-time chat with live user status and token-based sign-in.',
    stack: ['React', 'Express', 'Socket.IO', 'MongoDB'],
  },
  {
    name: 'Invigil',
    kind: 'Tools and experiments',
    summary: 'Browser-based exam proctoring that tracks head movement with template matching.',
    stack: ['JavaScript', 'Computer vision'],
  },
  {
    name: 'Telugu typing trainer',
    kind: 'Tools and experiments',
    summary: 'An offline transliteration trainer that gives feedback syllable by syllable.',
    stack: ['HTML', 'JavaScript'],
  },
  {
    name: 'Next-ball predictor',
    kind: 'Tools and experiments',
    summary: 'An interactive tool that predicts Jasprit Bumrah’s next delivery.',
    stack: ['Interactive web'],
  },
  {
    name: 'Penalty placement visualizer',
    kind: 'Tools and experiments',
    summary: 'An interactive view of where Messi places his penalties.',
    stack: ['Data visualization'],
  },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'GenAI and LLMs', items: ['LangGraph', 'LangChain', 'OpenAI and Claude APIs', 'Agentic RAG', 'MCP', 'Hybrid search', 'Reranking', 'LLM-as-judge evaluation'] },
  { group: 'Languages', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'SQL', 'HTML', 'CSS'] },
  { group: 'Web and backend', items: ['React', 'Node.js', 'Express', 'FastAPI', 'Spring Boot', 'REST APIs', 'Pydantic', 'AsyncIO'] },
  { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'FAISS', 'SQLite-vec'] },
  { group: 'Cloud and tools', items: ['AWS (EC2, S3, SES)', 'Docker', 'Kubernetes', 'GitHub Actions', 'Git', 'Postman', 'Linux', 'Claude Code'] },
  { group: 'Engineering practice', items: ['Pytest unit testing', 'Code reviews', 'Design reviews', 'API design', 'Mentoring', 'On-call'] },
]
