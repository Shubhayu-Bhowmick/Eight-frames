// The eight modules of the course. Each answers one question.
// Milestone 2 replaces the hard-coded status with progress from lib/storage.ts.

export type ModuleStatus = "available" | "coming-soon";

export type CourseModule = {
  number: number;
  slug: string;
  name: string;
  question: string;
  status: ModuleStatus;
};

export const modules: CourseModule[] = [
  { number: 1, slug: "01-learning", name: "Learning", question: "How can a program learn its own rules from examples?", status: "available" },
  { number: 2, slug: "02-representation", name: "Representation", question: "How can a model build its own features from raw data?", status: "available" },
  { number: 3, slug: "03-generation", name: "Generation", question: "How does a model create new text?", status: "coming-soon" },
  { number: 4, slug: "04-cost", name: "Cost", question: "What does it take to run a model on your own machine?", status: "coming-soon" },
  { number: 5, slug: "05-context", name: "Context", question: "What decides an answer, and which part should you change?", status: "coming-soon" },
  { number: 6, slug: "06-loop", name: "Loop", question: "How does a model look things up and take actions?", status: "coming-soon" },
  { number: 7, slug: "07-measurement", name: "Measurement", question: "How do you know a change made it better?", status: "coming-soon" },
  { number: 8, slug: "08-system", name: "System", question: "How do the frames become one private assistant?", status: "coming-soon" },
];

// The seven blocks every lesson page follows, in order.
export const lessonSteps = [
  "Where we are",
  "The question",
  "Mental model",
  "Worked example",
  "Interactive",
  "Check",
  "Run it",
];
