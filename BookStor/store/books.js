/* Catalogue for the Publications store.
   To add a title: copy one entry, change the values, and add
     store/covers/<id>.webp            (the cover)
     store/preview/<id>/01.webp ...    (sample pages, numbered from 01)
   Leave amazon, direct or visualization as "" when a title does not have one.
   visualization: "yes" only for titles whose text contains program code. */
window.SHELVES = [
  { id: "books", title: "Books", note: "Select a cover to read a summary and sample pages." },
  { id: "articles", title: "Articles and case studies", note: "Free to read in full." }
];

window.BOOKS = [
  {
    id: "paradoxes", shelf: "books", kind: "Book",
    title: "Paradoxes of Probability and Chance",
    subtitle: "Book I. Mathematical analysis, solutions and computer simulation in Python",
    authors: "Yuri Grant, PhD",
    price: "",
    amazon: "https://a.co/d/0j22Fl6y",
    direct: "",   /* add the Payhip link here when it is ready */
    visualization: "yes",
    pdf: "Paradoxes of Probability and Chance SAMPLE.pdf", pdfLabel: "Open the sample (PDF)",
    cover: "paradoxes", preview: "paradoxes", pages: 20,
    teaser: "Eighteen famous puzzles, solved on paper and tested in Python.",
    summary: [
      "Eighteen classic paradoxes and problems of probability, from Monty Hall and the Birthday Paradox to Sleeping Beauty, St. Petersburg and Hilbert’s Hotel. Each one is stated plainly, solved mathematically and, where it applies, tested with a Python simulation.",
      "One idea runs through the book: a paradox usually means that a question which sounded complete was not. The sections also show where the same errors appear in real work, including machine learning, fraud detection, information security and lead generation."
    ],
    topics: ["Conditional probability and information", "Independence and random processes", "Infinite processes and expected value", "Losing games that win when combined", "Monte Carlo simulation in Python"],
    audience: "Students, teachers, data scientists, analysts and anyone who enjoys a good puzzle. A first course in probability and basic Python are enough for most of it.",
    facts: [["Length", "270 pages"], ["Date", "December 2026"], ["Language", "English"], ["Code", "Python programs throughout"]]
  },
  {
    id: "paradoxes-ru", shelf: "books", kind: "Russian edition", lang: "ru",
    title: "Парадоксы вероятности и случайности",
    subtitle: "Книга I. Математический анализ, решения и компьютерное моделирование на Python",
    authors: "Юрий Грант, PhD",
    price: "",
    amazon: "",   /* add the Amazon link here when it is ready */
    direct: "",   /* add the Payhip link here when it is ready */
    visualization: "yes",
    pdf: "Paradoxes of Probability and Chance RUSSIAN SAMPLE.pdf", pdfLabel: "Open the sample (PDF)",
    cover: "paradoxes-ru", preview: "paradoxes-ru", pages: 20,
    teaser: "Восемнадцать знаменитых задач: решение на бумаге и проверка на Python.",
    summary: [
      "Восемнадцать классических парадоксов и задач теории вероятностей: от Монти Холла и дней рождения до Спящей красавицы, Санкт-Петербургского парадокса и отеля Гильберта. Каждая задача ясно сформулирована, решена математически и там, где это уместно, проверена программой на Python.",
      "Через книгу проходит одна мысль: парадокс обычно означает, что вопрос, казавшийся полным, полным не был. В разделах показано и то, где те же ошибки возникают в реальной работе: в машинном обучении, выявлении мошенничества, информационной безопасности и лидогенерации."
    ],
    topics: ["Условная вероятность и информация", "Независимость и случайные процессы", "Бесконечные процессы и математическое ожидание", "Проигрышные игры, которые вместе дают выигрыш", "Моделирование методом Монте-Карло на Python"],
    audience: "Студенты, преподаватели, специалисты по данным, аналитики и все, кому нравятся хорошие головоломки. Для большей части книги достаточно начального курса теории вероятностей и базового знания Python.",
    facts: [["Length", "279 pages"], ["Date", "December 2026"], ["Language", "Russian"], ["English edition", "Paradoxes of Probability and Chance"], ["Code", "Python programs throughout"]]
  },
  {
    id: "lead-generation", shelf: "books", kind: "Book",
    title: "The Technology of Online Lead Generation",
    subtitle: "Architecture, Data Processing, Fraud Detection, and Auction Optimization",
    authors: "Yuri Grant and Maksym Holovchenko",
    price: "",
    amazon: "https://a.co/d/0hvMK3m3",
    direct: "https://payhip.com/b/vHXKd",
    visualization: "yes",
    pdf: "The Technology of Online Lead Generation SHORT.pdf",
    cover: "lead-generation", preview: "lead-generation", pages: 20,
    teaser: "How a lead travels from web form to buyer, and the engineering behind every step.",
    summary: [
      "An engineering view of the online lead marketplace. The book follows a lead from the first website visit to its final sale: collection, validation, quality scoring, fraud checks, pricing, routing and the ping tree auction that selects a buyer.",
      "It explains how software architecture, data engineering, statistics and machine learning work together in a system that has to decide within milliseconds. Later parts cover buyer ordering, real-time decision engines, marketplace optimization, predictive analytics, compliance and the role of AI agents."
    ],
    topics: ["Lead data and collection systems", "Quality scoring and predictive models", "Ping tree auctions and buyer ordering", "Real-time decision engines", "Privacy and compliance"],
    audience: "Software architects, data scientists, fraud analysts and marketplace operators.",
    facts: [["Length", "306 pages"], ["Language", "English"], ["Code", "Python examples, Appendix G"]]
  },
  {
    id: "mathematical-theory", shelf: "books", kind: "Book",
    title: "Mathematical Theory of Fraud Detection",
    subtitle: "Probabilistic Models, Dynamic Inference, and Artificial Intelligence for Lead Quality Assessment",
    authors: "Yuri Grant",
    price: "",
    amazon: "https://a.co/d/0hX7xjMf",
    direct: "https://payhip.com/b/7Mil0",
    visualization: "yes",
    pdf: "MATHEMATICAL THEORY OF FRAUD DETECTION_short.pdf",
    cover: "mathematical-theory", preview: "mathematical-theory", pages: 20,
    teaser: "Fraud as a hidden state that evolves over time and is inferred from noisy evidence.",
    summary: [
      "The book treats a lead marketplace as a dynamic probabilistic system. Every participant carries a hidden quality state, that state changes over time, and fraud has to be inferred from what can be observed. One state-space model, introduced in Chapter 2, gives all the later methods a common language.",
      "From there it builds up Bayesian inference, hidden-state estimation, statistical and machine learning models, graph methods, information theory, optimal decisions and game theory. Appendices review the mathematics and include Python, SQL and synthetic data examples."
    ],
    topics: ["The master state-space model", "Bayesian fraud inference", "The ground-truth problem and noisy labels", "Information theory for diagnostics", "Proofs of key theorems"],
    audience: "Researchers, statisticians, graduate students and quantitative practitioners.",
    facts: [["Language", "English"], ["Code", "Python and SQL, Appendices G, H and J"]]
  },
  {
    id: "ai-fraud-detection", shelf: "books", kind: "Book",
    title: "Artificial Intelligence for Fraud Detection",
    subtitle: "Agentic Systems, Machine Learning, and Autonomous Risk Decisioning",
    authors: "Yuri Grant and Maksym Holovchenko",
    price: "",
    amazon: "https://a.co/d/02nZjpXF",
    direct: "https://payhip.com/b/1QAe4",
    visualization: "yes",
    pdf: "ARTIFICIAL INTELLIGENCE FOR FRAUD DETECTION_short_cover.pdf",
    cover: "ai-fraud-detection", preview: "ai-fraud-detection", pages: 20,
    teaser: "Explainable models, language models and AI agents put to work against fraud.",
    summary: [
      "The practical companion to the Mathematical Theory of Fraud Detection. It begins with explainability, using Shapley values, SHAP, LIME and counterfactuals to show why a model flagged a lead, then moves to large language models as investigative assistants.",
      "The second half is about running these ideas in production: autonomous detection systems, streaming pipelines, feature stores, model serving, privacy and security. A full chapter sets out a taxonomy of AI agents for fraud work, with their architectures, coordination and risks."
    ],
    topics: ["Explainable AI: SHAP, LIME, counterfactuals", "Language models for investigation", "Real-time detection pipelines", "Privacy, security and compliance", "AI agents and multi-agent systems"],
    audience: "Engineers and data scientists building production fraud systems.",
    facts: [["Series", "Volume II, Systems, AI, and Applications"], ["Language", "English"], ["Code", "Python and SQL, Chapter 37 and Appendices G, H and J"]]
  },
  {
    id: "math-theory-short", shelf: "books", kind: "Short edition",
    title: "Math Theory of Fraud Detection, Short Edition",
    subtitle: "A condensed version of the Mathematical Theory of Fraud Detection",
    authors: "Yuri Grant",
    price: "",
    amazon: "",
    direct: "https://payhip.com/b/q8WGg",
    visualization: "yes",
    pdf: "MATHEMATICAL THEORY OF FRAUD DETECTION_short.pdf",
    cover: "mathematical-theory", preview: "mathematical-theory", pages: 20,
    teaser: "The core ideas of the complete volume in a shorter read.",
    summary: [
      "A condensed version of the complete volume for readers who want the central ideas first. It introduces the lead generation ecosystem, the mathematical representation of the marketplace and the probability theory that fraud detection rests on.",
      "Choose the complete edition for the full development of the models and methods."
    ],
    topics: ["The lead generation ecosystem", "Mathematical representation of the marketplace", "Probability theory for lead systems"],
    audience: "Readers who want an introduction before the complete volume.",
    facts: [["Language", "English"], ["Code", "Python and SQL examples in the appendices"]]
  },
  {
    id: "rag-legal", shelf: "articles", kind: "Article",
    title: "RAG for Legal Documents",
    subtitle: "Retrieval-Augmented Generation for Legal and Regulatory Document Q&A: An Architecture Note",
    authors: "", price: "", amazon: "", direct: "", visualization: "",
    pdf: "RAG for Legal Documents.pdf",
    cover: "rag-legal", preview: "rag-legal", pages: 3,
    teaser: "Why retrieval beats fine-tuning when answers must cite the exact clause.",
    summary: [
      "A short architecture note on answering questions from bylaws, policies and contracts. It argues for retrieval-augmented generation because such documents change, answers must stay within the text, and every claim should be traceable to its source.",
      "The note walks through ingestion, embedding, retrieval and generation, gives the formulas for cosine similarity, BM25 and hybrid ranking, and closes with guardrails for legal use."
    ],
    topics: ["Chunking and embeddings", "Cosine similarity, BM25 and hybrid ranking", "Guardrails for legal text"],
    audience: "", facts: [["Length", "3 pages"], ["Language", "English"]]
  },
  {
    id: "governance-civility", shelf: "articles", kind: "Case study",
    title: "Governance Conflict and Civility Norms",
    subtitle: "A Mixed-Methods Case Study of a Condominium WhatsApp Community",
    authors: "", price: "", amazon: "", direct: "", visualization: "",
    pdf: "Governance Conflict and Civility Norms in a Condominium Community.pdf",
    cover: "governance-civility", preview: "governance-civility", pages: 8,
    teaser: "What 11,628 messages reveal about conflict and cooperation in one building.",
    summary: [
      "A study of 17 months of group chat among residents of a large condominium: 11,628 messages from 95 participants, with names replaced by codes. It combines automated language scoring with close reading.",
      "The everyday tone turns out to be cooperative. Sharp escalations follow two triggers, service failures and competing board election slates, and members themselves often act to restore civility."
    ],
    topics: ["Friendliness and aggressiveness scoring", "A quantitative Tolerance Index", "Triggers of conflict"],
    audience: "", facts: [["Length", "8 pages"], ["Published", "August 2026"], ["Language", "English"]]
  },
  {
    id: "spa-slab", shelf: "articles", kind: "Article",
    title: "Differential Settlement and Structural Stress Analysis",
    subtitle: "Reinforced Concrete Spa Slab: An Application of Solid Mechanics and Soil–Structure Interaction",
    authors: "Yuri Grant, PhD", price: "", amazon: "", direct: "", visualization: "",
    pdf: "Differential_Settlement_and_Structural_Stress_Analysis_of_a_Reinforced_Concrete_Spa_Slab_v2.pdf",
    cover: "spa-slab", preview: "spa-slab", pages: 12,
    teaser: "How uneven settlement bends a slab, and why its shape matters as much as its size.",
    summary: [
      "A mechanics-based look at what happens when the ground beneath a reinforced concrete spa slab settles unevenly. Plate theory is used to derive curvature, bending moments and stresses for an illustrative 30 by 4 metre slab.",
      "The main result: the same settlement can be harmless or damaging depending on how it is distributed, so measuring the settlement profile matters as much as measuring its magnitude."
    ],
    topics: ["Plate bending and flexural rigidity", "Settlement profiles and curvature", "Limits of linear elasticity"],
    audience: "", facts: [["Length", "27 pages"], ["Language", "English"]]
  }
];
