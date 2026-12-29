const { db } = require("../firestore");

const MAX_QUESTIONS = 50;

// The fields are named one by one, so a new field in Firestore never reaches the client by accident.
function toQuestionSummary(doc) {
  const data = doc.data();
  return {
    id: doc.id,
    title: data.title,
    subject: data.subject,
    category: data.category,
    // Kept in Firestore for questions-write, never sent for an anonymous question (SEC-10).
    author: data.anonymous ? undefined : data.author, // JSON drops undefined
    anonymous: data.anonymous,
    status: data.status,
    stats: data.stats,
    createdAt: data.createdAt.toDate().toISOString(),
  };
}

function toAnswer(doc) {
  const data = doc.data();
  return {
    id: doc.id,
    body: data.body,
    author: data.author,
    votes: data.votes,
    createdAt: data.createdAt.toDate().toISOString(),
  };
}

// Accepted answer first, then the most voted.
function sortAnswers(answers, acceptedAnswerId) {
  return [...answers].sort((a, b) => {
    if (a.id === acceptedAnswerId) return -1;
    if (b.id === acceptedAnswerId) return 1;
    return b.votes - a.votes;
  });
}

async function listQuestions(subjectId, status) {
  let query = db.collection("questions");
  if (subjectId) query = query.where("subject.id", "==", subjectId);
  if (status) query = query.where("status", "==", status);
  const snapshot = await query.orderBy("createdAt", "desc").limit(MAX_QUESTIONS).get();
  return snapshot.docs.map(toQuestionSummary);
}

async function getQuestionById(id) {
  const doc = await db.collection("questions").doc(id).get();
  if (!doc.exists) {
    return null;
  }
  const data = doc.data();
  return { ...toQuestionSummary(doc), body: data.body, acceptedAnswerId: data.acceptedAnswerId };
}

// Answers per question are few, so they are filtered and sorted in JavaScript.
async function listAnswers(questionId, acceptedAnswerId) {
  const snapshot = await db.collection("questions").doc(questionId).collection("answers").get();
  const visible = snapshot.docs.filter((doc) => !doc.data().hidden).map(toAnswer);
  return sortAnswers(visible, acceptedAnswerId);
}

module.exports = { listQuestions, getQuestionById, listAnswers };
