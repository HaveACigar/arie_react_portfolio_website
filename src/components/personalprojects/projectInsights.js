const DECISION_PROFILES = [
  {
    match: ["infotainment", "android auto", "carplay", "jni"],
    type: "Connected Mobile Systems",
    audience: "Mobile, embedded, and automotive platform teams",
    decision: "Can the connected feature remain reliable across projection, transport, and audio-focus transitions?",
  },
  {
    match: ["rag", "arieai", "assistant", "agentic", "copilot"],
    type: "AI & RAG",
    audience: "AI product leaders and operations teams",
    decision: "Can the answer be trusted, traced to evidence, and acted on safely?",
  },
  {
    match: ["finance", "sql", "data engineering", "ab-testing", "statistical"],
    type: "Business Analytics",
    audience: "Finance, product, and analytics leaders",
    decision: "Where should the business focus resources for measurable impact?",
  },
  {
    match: ["forecast", "time series"],
    type: "Forecasting",
    audience: "Planning, finance, and operations teams",
    decision: "Which forecast is reliable enough to guide future capacity and budget?",
  },
  {
    match: ["nlp", "recommendation", "text analytics"],
    type: "Language & Personalization",
    audience: "Product, content, and growth teams",
    decision: "Which customer or content pattern should be prioritized next?",
  },
  {
    match: ["ml", "churn", "deep learning", "image classifier", "model deployment"],
    type: "Machine Learning",
    audience: "Data science and ML platform teams",
    decision: "Which model behavior, segment, or monitoring signal needs intervention?",
  },
  {
    match: ["eda", "visualization", "big data"],
    type: "Exploration & Visualization",
    audience: "Analysts and decision-makers",
    decision: "Which pattern is meaningful enough to move from observation to action?",
  },
  {
    match: ["fitness", "portfolio", "react"],
    type: "Product & Platform",
    audience: "Product, engineering, and end-user teams",
    decision: "Does this product workflow solve a real user need reliably?",
  },
];

const DEFAULT_PROFILE = {
  type: "Product & Platform",
  audience: "Technical and business stakeholders",
  decision: "How can this project improve a concrete decision or workflow?",
};

export function getProjectInsight(project) {
  const searchable = [
    project.id,
    project.title,
    project.subtitle,
    project.description,
    ...(project.tech || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const profile =
    DECISION_PROFILES.find((candidate) =>
      candidate.match.some((term) => searchable.includes(term))
    ) || DEFAULT_PROFILE;

  return {
    ...profile,
    evidence: project.highlights?.[0]
      || project.recruiterSignals?.[0]
      || project.description,
    capability: (project.skillsShowcased || []).slice(0, 2).join(" · ")
      || (project.tech || []).slice(0, 3).join(" · "),
  };
}

export function getProjectTypes(projects) {
  return [
    "All",
    ...Array.from(new Set(projects.map((project) => getProjectInsight(project).type))).sort(),
  ];
}
