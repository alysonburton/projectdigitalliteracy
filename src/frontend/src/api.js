// Every call to the backend goes through here, so there's one place to change
// the address and one place that turns a failed request into a plain message.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("I can't reach the lesson server right now. Check that it's running, then try again.");
  }
  if (response.status === 404) throw new Error("That page doesn't exist.");
  if (response.status === 429) throw new Error("That's a lot of messages at once. Try again in a few minutes.");
  if (!response.ok) throw new Error("Something went wrong on the lesson server. Try again in a moment.");
  return response.json();
}

export const getLessons = () => request("/lessons");
export const getLesson = (id) => request(`/lessons/${id}`);
export const getBoard = () => request("/trivia/board");
export const checkAnswer = (lessonId, scenarioId, choice) =>
  request(`/lessons/${lessonId}/scenarios/${scenarioId}/check`, {
    method: "POST",
    body: JSON.stringify({ choice }),
  });
export const openSquare = (id) => request(`/trivia/clues/${id}`);
export const answerSquare = (id, choice) =>
  request(`/trivia/clues/${id}/answer`, { method: "POST", body: JSON.stringify({ choice }) });
export const actOnSurprise = (id, action) =>
  request(`/trivia/clues/${id}/answer`, { method: "POST", body: JSON.stringify({ action }) });

export const getPorterStatus = () => request("/help/status");
export const askPorter = (messages) =>
  request("/help/chat", { method: "POST", body: JSON.stringify({ messages }) });
