// Static content for the page: suggested questions and topic cards.
// Edit these lists to change what appears on the website.

export const SUGGESTED_QUESTIONS = [
  "Which fertilizer is best for wheat?",
  "How much water does rice need?",
  "How can I protect my crops from pests?",
  "What is the best season to grow tomatoes?",
];

export const MORE_QUESTIONS = [
  "How do I test my soil at home?",
  "What is drip irrigation and is it worth it?",
  "How to make compost from farm waste?",
  "Which crops grow well in sandy soil?",
  "How do I control aphids organically?",
  "What is crop rotation and why does it help?",
];

export type TopicKey = "crops" | "fertilizers" | "irrigation" | "pests" | "modern";

export const TOPICS: {
  key: TopicKey;
  title: string;
  description: string;
  question: string;
}[] = [
  {
    key: "crops",
    title: "Crops & Selection",
    description: "Pick the right crop for your soil, season and market.",
    question: "How do I choose the right crop for my land and season?",
  },
  {
    key: "fertilizers",
    title: "Fertilizers",
    description: "NPK, urea, DAP, organic manure — what, when and how much.",
    question: "Explain NPK fertilizers and how to use them correctly.",
  },
  {
    key: "irrigation",
    title: "Irrigation",
    description: "Save water with smart watering schedules and methods.",
    question: "What are the best irrigation methods to save water?",
  },
  {
    key: "pests",
    title: "Pests & Diseases",
    description: "Spot problems early and treat them safely.",
    question: "How can I identify and control common crop diseases?",
  },
  {
    key: "modern",
    title: "Modern Farming",
    description: "Drip, drones, greenhouses, hydroponics and more.",
    question: "What modern farming techniques can a small farmer use?",
  },
];
