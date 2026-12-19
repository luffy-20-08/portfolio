/**
 * Portfolio Content Configuration — Himanshu Prafull Shinde
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: "Himanshu Prafull Shinde",
    initials: "HS",
    role: "Diploma CSE (3rd Year) • AI/ML Intern at DRDO, Pune",
    badge: "Sanjay Ghodawat Institute • CSE",
    tagline:
      "Computer Science & Engineering student at Sanjay Ghodawat Institute with AI/ML internship experience at DRDO, Pune, building AI video pipelines, full-stack apps, and machine learning projects.",
    location: "Maharashtra, India",
    email: "shindehimanshu@gmail.com",
    linkedin: "",
    github: "https://github.com/luffy-20-08",
    githubUsername: "luffy-20-08",
  },

  // Shown immediately at first glance in the Hero Spotlight
  firstGlanceMetrics: [
    {
      value: "DRDO",
      label: "AI / ML Intern",
      note: "Pune • Defence R&D",
      target: "#exp-drdo",
    },
    {
      value: "3rd Yr",
      label: "Diploma in CSE",
      note: "Sanjay Ghodawat Institute",
      target: "#exp-sgi",
    },
    {
      value: "4",
      label: "Featured Projects",
      note: "AI, Full-Stack & Web",
      target: "#projects",
    },
  ],

  // Top 3 achievements shown right above the fold
  spotlightAchievements: [
    {
      tag: "Internship",
      title: "AI / ML Internship at DRDO, Pune",
      description:
        "Completed an AI & Machine Learning internship at Defence Research and Development Organisation (DRDO), Pune, applying Python ML workflows in a premier R&D environment.",
      metric: "DRDO • AI/ML",
      target: "#ach-drdo",
    },
    {
      tag: "Academics",
      title: "Diploma in CSE (3rd Year) — Sanjay Ghodawat Institute",
      description:
        "Pursuing 3rd year Diploma in Computer Science & Engineering while shipping AI, full-stack, mobile, and ML projects on GitHub.",
      metric: "SGI • CSE",
      target: "#ach-cse",
    },
    {
      tag: "Projects",
      title: "AutoShorts AI, Wallet Tracker & Predictive Maintenance",
      description:
        "Built AutoShorts AI (FastAPI + Next.js + Whisper + FFmpeg), a cross-platform Wallet tracker (Node/MongoDB/Android), and a Random Forest ML pipeline.",
      metric: "GitHub",
      target: "#projects",
    },
  ],

  // Expanded Achievements & Milestones section
  achievements: [
    {
      id: "ach-drdo",
      category: "Internship",
      year: "DRDO Pune",
      title: "AI & Machine Learning Internship at DRDO, Pune",
      organization: "Defence Research and Development Organisation (DRDO), Pune",
      summary:
        "Completed an AI/ML internship at DRDO Pune, working with Python machine learning workflows, classification modeling, and evaluation in an applied R&D setting.",
      highlight: "DRDO • AI/ML",
    },
    {
      id: "ach-cse",
      category: "Academics",
      year: "Present",
      title: "Diploma in Computer Science & Engineering (3rd Year)",
      organization: "Sanjay Ghodawat Institute",
      summary:
        "Pursuing 3rd year Diploma in CSE with focus on core programming, data structures, and applied software engineering.",
      highlight: "3rd Year CSE",
    },
    {
      id: "ach-autoshorts",
      category: "Projects",
      year: "2026",
      title: "AutoShorts AI — Livestream & Video Clipping Pipeline",
      organization: "GitHub • clipping",
      summary:
        "Built an end-to-end 16:9-to-9:16 short-form video engine using FastAPI, Next.js, faster-whisper, FFmpeg, and AI highlight ranking (Ollama / Gemini).",
      highlight: "Python • AI",
    },
    {
      id: "ach-ml-wallet",
      category: "Projects",
      year: "2026",
      title: "Predictive Maintenance ML & Full-Stack Wallet App",
      organization: "GitHub • machine_mantainance & wallet",
      summary:
        "Shipped a 300-tree Random Forest predictive maintenance pipeline alongside an Express/MongoDB/Capacitor Android income & expense tracker.",
      highlight: "ML • Full-Stack",
    },
  ],

  experience: [
    {
      id: "exp-drdo",
      period: "Internship",
      role: "AI / ML Intern",
      company: "DRDO (Defence Research and Development Organisation)",
      location: "Pune, Maharashtra",
      outcomes: [
        "Completed AI & Machine Learning internship at DRDO, Pune.",
        "Worked on data preprocessing, supervised learning pipelines in Python, and model evaluation in an R&D setting.",
      ],
    },
    {
      id: "exp-sgi",
      period: "3rd Year (Ongoing)",
      role: "Diploma Student — Computer Science & Engineering",
      company: "Sanjay Ghodawat Institute",
      location: "Maharashtra, India",
      outcomes: [
        "Currently in 3rd year of Diploma in Computer Science & Engineering (CSE).",
        "Applying coursework through AI/ML, FastAPI/Next.js, Express/Android, and front-end projects hosted on GitHub.",
      ],
    },
  ],

  // Featured GitHub projects from https://github.com/luffy-20-08
  projects: [
    {
      title: "clipping (AutoShorts AI)",
      role: "Python • FastAPI • Next.js",
      impact: "AI Video Pipeline",
      description:
        "Converts 16:9 livestreams and long-form videos into vertical 9:16 shorts using faster-whisper word-level transcription, FFmpeg/.ass animated subtitles, highlight detection, and Ollama/Gemini ranking.",
      tags: ["Python", "FastAPI", "Next.js", "Whisper", "FFmpeg"],
      link: "https://github.com/luffy-20-08/clipping",
    },
    {
      title: "wallet",
      role: "JavaScript • Node • Android",
      impact: "★ 1 • GitHub",
      description:
        "Full-stack income & expense management application with Express, MongoDB (Mongoose), JWT auth, PDF/Excel report exports, and Capacitor Android packaging.",
      tags: ["JavaScript", "Express", "MongoDB", "Capacitor"],
      link: "https://github.com/luffy-20-08/wallet",
    },
    {
      title: "machine_mantainance",
      role: "Python • ML",
      impact: "★ 1 • GitHub",
      description:
        "Actuator predictive maintenance pipeline on the AI4I 2020 dataset using scikit-learn RandomForestClassifier, tree-count sweeps, Weights & Biases logging, and feature-importance plots.",
      tags: ["Python", "scikit-learn", "Pandas", "W&B"],
      link: "https://github.com/luffy-20-08/machine_mantainance",
    },
    {
      title: "Project-Gaming-Website",
      role: "HTML • CSS",
      impact: "★ 2 • GitHub",
      description:
        "Themed gaming website front-end crafted with custom HTML structure, CSS styling, and visual artwork.",
      tags: ["HTML", "CSS", "Frontend"],
      link: "https://github.com/luffy-20-08/Project-Gaming-Website",
    },
  ],

  skills: [
    {
      group: "AI & Machine Learning",
      items: ["Python", "scikit-learn", "faster-whisper", "Pandas & NumPy", "Weights & Biases", "Ollama / Gemini API"],
    },
    {
      group: "Full-Stack & Mobile",
      items: ["FastAPI", "Next.js", "Node.js & Express", "MongoDB", "HTML5 & CSS3", "Capacitor (Android)"],
    },
    {
      group: "Engineering & Background",
      items: ["DRDO Pune (AI/ML Intern)", "Diploma CSE (3rd Year)", "FFmpeg", "JWT Auth", "Git & GitHub"],
    },
  ],
};
