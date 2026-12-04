import portfolioCover from '@/public/images/web.webp';
import temperatureCover from '@/public/images/data.webp';
import spectrumCover from '@/public/images/spectrum.webp';
import pendulumCover from '@/public/images/pendulum.webp';

export type Project = {
  slug: string;
  title: string;
  year: string;
  description: string;
  category: string;
  tags: string[];
  image: string;
  imageAlt: string;
  featured: boolean;
  highlights: string[];
  sections: { title: string; body: string }[];
  link?: { label: string; url: string };
};

export type SkillGroup = {
  title: string;
  icon: 'code' | 'chart' | 'cpu';
  description: string;
  stack: { name: string; badge: string }[];
  tags: string[];
};

export type JourneyItem = {
  period: string;
  org: string;
  title: string;
  detail: string;
  tags: string[];
};

export type ExperienceItem = {
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
};

export type Profile = {
  name: string;
  headline: string;
  eyebrow: string;
  status: string;
  intro: string;
  bio: string;
  university: string;
  cohort: string;
  gpa: string;
  english: string;
  location: string;
  email: string;
  phone: string;
  phoneRaw: string;
  username: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  cvFileName: string;
  highlights: { value: string; label: string }[];
};

export const profile: Profile = {
  name: 'Nguyen Trong Phat',
  headline: 'Engineering Physics (HCMUS) · AI Systems · ESP32 & Web',
  eyebrow: 'Engineering Physics & Computational Physics · HCMUS (2023 – 2027)',
  status: 'Open to Intern / Fresher AI & Embedded Roles · GMT+7',
  intro:
    'Physics Engineering student at HCMUS (GPA 3.08 / 4.0 · TOEIC 685 L&R / 250 S&W). I build practical systems across applied AI (RAG, Text-to-SQL, Multi-Agent), ESP32 embedded firmware, and modern web interfaces.',
  bio:
    'Rooted in Engineering Physics and Computational Simulation at VNUHCM — University of Science (HCMUS), I focus on end-to-end engineering: from sensor signals, KiCad PCBs, and ESP32 firmware to benchmarked AI pipelines and fast web interfaces.',
  university: 'VNUHCM — University of Science (HCMUS)',
  cohort: '2023 – 2027',
  gpa: '3.08 / 4.0',
  english: 'TOEIC 685 L&R · 250 S&W',
  location: 'Ho Chi Minh City, Vietnam',
  email: 'phatnguyen1962005@gmail.com',
  phone: '+84 797 190 605',
  phoneRaw: '+84797190605',
  username: 'phatnguyen196-solverboiz',
  githubUrl: 'https://github.com/phatnguyen196-solverboiz',
  linkedinUrl: 'https://www.linkedin.com/in/tr%E1%BB%8Dng-ph%C3%A1t-nguy%E1%BB%85n-6714412bb/',
  cvUrl: '/cv-ai-engineer-nguyen-trong-phat.pdf',
  cvFileName: 'CV-Nguyen-Trong-Phat-AI-Engineer.pdf',
  highlights: [
    { value: '3.08 / 4.0', label: 'GPA · Engineering Physics, HCMUS' },
    { value: '685 LR · 250 SW', label: 'TOEIC English Certification' },
    { value: '20', label: 'Public GitHub Repositories' },
  ],
};

export const cvRows: { label: string; value: string; highlight?: boolean }[] = [
  { label: 'University', value: 'VNUHCM — University of Science (HCMUS) · 2023 – 2027' },
  { label: 'Major', value: 'Engineering Physics · Electronics & Informatics Physics' },
  { label: 'Cumulative GPA', value: '3.08 / 4.0', highlight: true },
  { label: 'English Proficiency', value: 'TOEIC 685 L&R · 250 S&W', highlight: true },
  { label: 'Location', value: 'Ho Chi Minh City, Vietnam (On-site, Hybrid, Remote)' },
  { label: 'Target Roles', value: 'AI Engineer Intern · Simulation · Embedded ESP32 / IoT · Web' },
];

export const experience: ExperienceItem[] = [
  {
    role: 'AI Developer',
    company: 'Lazinet',
    location: 'Ho Chi Minh City',
    period: 'Industry Experience',
    bullets: [
      'Developed and integrated Python-based AI/ML modules for automated data processing and intelligent system workflows.',
      'Built data preprocessing pipelines, evaluated model outputs on real-world inputs, and debugged inference integration issues across the software stack.',
    ],
  },
];

export const skills: SkillGroup[] = [
  {
    title: 'Applied AI & Scientific Computing',
    icon: 'code',
    description:
      'Building RAG pipelines, multi-agent workflows, constrained Text-to-SQL, real-time voice agents, numerical models, and automated PR verification.',
    stack: [
      { name: 'Python', badge: 'Core' },
      { name: 'RAG / Multi-Agent', badge: 'LLM' },
      { name: 'FastAPI', badge: 'Backend' },
      { name: 'Docker', badge: 'Linux' },
      { name: 'MATLAB', badge: 'Simulation' },
    ],
    tags: ['ai', 'python'],
  },
  {
    title: 'Data Pipelines & Web Engineering',
    icon: 'chart',
    description:
      'Designing data pipelines, SQLite retail analytics, document evidence workbenches, and responsive web UIs with React, Next.js, and TypeScript.',
    stack: [
      { name: 'React / Next.js', badge: 'Web' },
      { name: 'TypeScript', badge: 'App Router' },
      { name: 'SQL / SQLite', badge: 'Data' },
      { name: 'OriginLab', badge: 'Plotting' },
    ],
    tags: ['web', 'data'],
  },
  {
    title: 'ESP32 Embedded, PCB & Instrumentation',
    icon: 'cpu',
    description:
      'Writing C/C++ firmware on ESP32 and STM32 for RS-485 Modbus RTU–MQTT gateways, A/B OTA rollback, KiCad PCB layout, FreeCAD 3D, and oscilloscope testing.',
    stack: [
      { name: 'ESP32 / STM32', badge: 'Firmware' },
      { name: 'Modbus RTU · MQTT', badge: 'IoT' },
      { name: 'KiCad', badge: 'PCB' },
      { name: 'FreeCAD', badge: '3D CAD' },
      { name: 'Oscilloscope', badge: 'Lab' },
    ],
    tags: ['embedded'],
  },
];

export const journey: JourneyItem[] = [
  {
    period: '2023 – 2027 · HCMUS',
    org: 'VNUHCM — University of Science',
    title: 'Engineering Physics & Experimental Foundations',
    detail:
      'Coursework across DSP, digital electronics, embedded systems, sensors, and numerical methods with a 3.08 / 4.0 GPA and TOEIC 685 L&R · 250 S&W.',
    tags: ['HCMUS', 'GPA 3.08/4.0', 'TOEIC 685/250', 'KiCad', 'MATLAB'],
  },
  {
    period: 'Lazinet & ESP32 Labs',
    org: 'AI Developer & Embedded Prototyping',
    title: 'AI Developer at Lazinet & ESP32 Industrial Labs',
    detail:
      'Built Python AI/ML modules and data preprocessing pipelines at Lazinet alongside C firmware labs for ESP32: Modbus RTU–MQTT bridge, A/B OTA rollback, and MPU6050 impact recorder.',
    tags: ['Python AI/ML', 'C / ESP32', 'Modbus RTU', 'A/B OTA', 'MPU6050'],
  },
  {
    period: 'AI Systems & Web',
    org: '20 Open-source Repositories',
    title: 'RAG, Text-to-SQL, Voice Agent & PR Verification',
    detail:
      'Shipped Clause Atlas (78/80 top-1), Market Lens SQL (23/23 hard queries), TableTalk VI, Switchboard Inference, and Proofline (Docker verification) plus Next.js App Router.',
    tags: ['RAG', 'Text-to-SQL', 'FastAPI', 'Docker', 'Next.js'],
  },
];

export const tagLabels: Record<string, string> = {
  ai: 'AI & LLM',
  web: 'Web',
  data: 'Data & SQL',
  python: 'Python',
  embedded: 'ESP32 & Embedded',
};

export const projects: Project[] = [
  {
    slug: 'clause-atlas',
    title: 'Clause Atlas',
    year: '2026',
    description:
      'Browser-based bilingual document RAG workbench with local PDF.js + Tesseract.js OCR, coordinate-aware clause segmentation, and an 80-question benchmark.',
    category: 'Web & Document RAG',
    tags: ['web', 'ai'],
    image: portfolioCover.src,
    imageAlt: 'Bilingual document RAG workbench and citation verification illustration',
    featured: true,
    highlights: [
      'Achieved 78/80 top-1 accuracy and 0.981 MRR@5 on an 80-question benchmark using hybrid BM25 + bilingual concept-space cosine similarity + deterministic reranking.',
      'Built local PDF.js and Vietnamese/English Tesseract.js OCR with coordinate-aware clause segmentation and source bounding boxes.',
      'Engineered page-level citation verification and abstention logic: rejected 51/51 altered quotes and abstained on 5/6 out-of-scope queries.',
    ],
    sections: [
      {
        title: 'Problem',
        body: 'Reviewing long contracts or scanned PDFs makes locating exact clauses and verifying verbatim quotes slow and prone to LLM hallucination.',
      },
      {
        title: 'Approach',
        body: 'Built an in-browser document RAG pipeline combining PDF.js, local bilingual Tesseract.js OCR, hybrid BM25 + semantic retrieval, and page-level quote verification against source PDFs.',
      },
      {
        title: 'Results & Benchmarks',
        body: 'Reached 78/80 top-1 retrieval accuracy (0.981 MRR@5), rejected 51/51 altered quotes, and abstained cleanly on 5/6 out-of-scope queries.',
      },
    ],
    link: { label: 'View clause-atlas on GitHub', url: 'https://github.com/phatnguyen196-solverboiz/clause-atlas' },
  },
  {
    slug: 'market-lens-sql',
    title: 'Market Lens SQL',
    year: '2026',
    description:
      'Retail analytics agent powered by local Qwen2.5-Coder 1.5B (Ollama) with constrained JSON metric planning, bounded repair, and a 100-case benchmark.',
    category: 'Data Analytics & AI',
    tags: ['data', 'ai', 'python'],
    image: temperatureCover.src,
    imageAlt: 'Retail analytics chart and constrained Text-to-SQL illustration',
    featured: true,
    highlights: [
      'Built using local Qwen2.5-Coder 1.5B (Ollama) with constrained JSON metric planning, bounded retry repair, and parameterized read-only SQLite execution.',
      'Raised hard-query accuracy from 1/23 (free-form SQL) to 23/23 across a 100-case benchmark and holdout suites.',
      'Reliably declines out-of-scope requests and enforces strict read-only query execution.',
    ],
    sections: [
      {
        title: 'Problem',
        body: 'Small local language models generating free-form SQL for Vietnamese retail data frequently fail on column names, metric definitions, or read-only safety.',
      },
      {
        title: 'Approach',
        body: 'Separated metric planning into schema-linked JSON before compiling parameterized read-only SQLite queries, paired with bounded retry repair.',
      },
      {
        title: 'Results & Benchmarks',
        body: 'Across the 100-case benchmark and hard/holdout suites, hard-query accuracy rose from 1/23 (free-form SQL) to 23/23 while reliably declining out-of-scope requests.',
      },
    ],
    link: { label: 'View market-lens-sql on GitHub', url: 'https://github.com/phatnguyen196-solverboiz/market-lens-sql' },
  },
  {
    slug: 'tabletalk-vi',
    title: 'TableTalk VI',
    year: '2026',
    description:
      'Interruptible Vietnamese voice reservation agent using streaming Vosk STT, local Piper TTS, browser barge-in, and SQLite seat inventory.',
    category: 'Voice AI & Systems',
    tags: ['ai', 'python', 'web'],
    image: spectrumCover.src,
    imageAlt: 'Real-time voice spectrum and streaming audio illustration',
    featured: true,
    highlights: [
      'Streaming speech recognition via Vosk STT paired with low-latency local Piper TTS.',
      'Browser barge-in support allowing callers to interrupt playback naturally mid-turn.',
      'Atomic SQLite transactions managing table and seat inventory state.',
    ],
    sections: [
      {
        title: 'Problem',
        body: 'Turn-locked voice bots force users to wait for full TTS playback before speaking, creating awkward delays in live reservation workflows.',
      },
      {
        title: 'Approach',
        body: 'Combined continuous Vosk STT streaming, local Piper TTS, browser-side barge-in cancellation, and SQLite seat inventory tracking.',
      },
      {
        title: 'Takeaway',
        body: 'Tight synchronization between browser audio playback state and backend transaction locks is critical for responsive voice UX.',
      },
    ],
    link: { label: 'View tabletalk-vi on GitHub', url: 'https://github.com/phatnguyen196-solverboiz/tabletalk-vi' },
  },
  {
    slug: 'switchboard-inference',
    title: 'Switchboard Inference',
    year: '2026',
    description:
      'Streaming LLM gateway featuring tiered model routing, domain-scoped semantic caching, provider failover, and Prometheus observability metrics.',
    category: 'LLM Gateway Infrastructure',
    tags: ['ai', 'web'],
    image: portfolioCover.src,
    imageAlt: 'LLM gateway routing and telemetry dashboard illustration',
    featured: false,
    highlights: [
      'Tiered routing balances latency, cost, and model capability per request.',
      'Domain-scoped semantic cache serves repeated queries with minimal overhead.',
      'Automatic provider failover paired with Prometheus metrics endpoints.',
    ],
    sections: [
      { title: 'Problem', body: 'Calling a single upstream LLM provider directly exposes apps to rate limits, duplicate inference spend, and blind latency spikes.' },
      { title: 'Approach', body: 'Built a streaming JavaScript gateway implementing tiered routing, domain-scoped semantic cache, provider failover, and Prometheus instrumentation.' },
      { title: 'Takeaway', body: 'Decoupling routing, caching, and telemetry from application code simplifies production SLA and cost control.' },
    ],
    link: { label: 'View switchboard-inference on GitHub', url: 'https://github.com/phatnguyen196-solverboiz/switchboard-inference' },
  },
  {
    slug: 'esp32-modbus-mqtt-bridge',
    title: 'ESP32 Industrial Labs',
    year: '2026',
    description:
      'Suite of three C firmware labs for ESP32: RS-485 Modbus RTU–MQTT gateway with stale-data detection, A/B OTA rollback, and MPU6050 impact recorder.',
    category: 'Embedded & Industrial IoT',
    tags: ['embedded', 'data'],
    image: pendulumCover.src,
    imageAlt: 'Sensor telemetry and embedded ESP32 motion diagram',
    featured: false,
    highlights: [
      'esp32-modbus-mqtt-bridge: RS-485 Modbus RTU to MQTT gateway with stale-data detection.',
      'esp32-ota-rollback-lab: dual-partition A/B OTA updates with health checks and automatic rollback.',
      'esp32-impact-recorder: interrupt-driven pre-trigger impact buffer using ESP32 and MPU6050.',
    ],
    sections: [
      { title: 'Problem', body: 'Field IoT nodes risk publishing frozen sensor values, dropping transient events, or bricking during remote firmware updates.' },
      { title: 'Approach', body: 'Implemented three focused C labs on ESP32 covering Modbus stale-data flagging, A/B OTA health-check rollback, and pre-trigger MPU6050 ring buffering.' },
      { title: 'Takeaway', body: 'Self-recovery and pre-fault state capture matter just as much as accurate sensor polling in reliable embedded firmware.' },
    ],
    link: { label: 'View esp32-modbus-mqtt-bridge on GitHub', url: 'https://github.com/phatnguyen196-solverboiz/esp32-modbus-mqtt-bridge' },
  },
  {
    slug: 'proofline',
    title: 'Proofline',
    year: '2026',
    description:
      'Evidence-driven Python PR review agent generating regression tests, running budgeted patch search, and verifying fixes in isolated read-only Docker containers.',
    category: 'AI Review & Verification',
    tags: ['ai', 'python'],
    image: temperatureCover.src,
    imageAlt: 'Automated PR regression testing and Docker sandbox verification illustration',
    featured: false,
    highlights: [
      'Generates executable regression and boundary tests directly from base commits.',
      'Verifies bounded patch candidates inside isolated, read-only Linux Docker containers.',
      'Benchmarked on 30 historical bug fixes from TheAlgorithms/Python, reproducing 21/30 regressions with behavioral input probing to eliminate false positives.',
    ],
    sections: [
      { title: 'Problem', body: 'Text-only LLM code reviews miss runtime edge cases and frequently suggest plausible-looking patches that fail execution.' },
      { title: 'Approach', body: 'Built a Python agent that synthesizes regression tests from base commits and verifies bounded patches inside read-only Linux Docker sandboxes.' },
      { title: 'Results & Benchmarks', body: 'Benchmarked on 30 historical bug fixes from TheAlgorithms/Python, reproducing 21/30 regressions and eliminating false positives via behavioral input probing.' },
    ],
    link: { label: 'View proofline on GitHub', url: 'https://github.com/phatnguyen196-solverboiz/proofline' },
  },
];
