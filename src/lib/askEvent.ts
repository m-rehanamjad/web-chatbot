// A tiny helper so any button on the page (hero, topic cards...) can send a
// question to the chatbot. The ChatBot component listens for this event.

export const ASK_EVENT = "agri:ask";

export function askQuestion(question: string) {
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: question }));
  document.getElementById("chat")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
