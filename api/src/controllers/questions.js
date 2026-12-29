const storage = require("../storage/questions");

const VALID_STATUSES = ["open", "answered"];

// Express 5 passes a rejected promise to handleErrors, so no try/catch is needed.
const listQuestions = async (req, res) => {
  const { subject, status } = req.query;
  // A repeated parameter (?subject=a&subject=b) arrives as an array.
  if (subject !== undefined && (typeof subject !== "string" || subject === "")) {
    return res.status(400).json({ error: "Subject must be a subject id" });
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Status must be open or answered" });
  }
  res.json(await storage.listQuestions(subject, status));
};

const getQuestionById = async (req, res) => {
  const { id } = req.params;
  const question = await storage.getQuestionById(id);

  if (question === null) {
    return res.status(404).json({ error: "Question not found" });
  }
  const answers = await storage.listAnswers(id, question.acceptedAnswerId);
  res.json({ ...question, answers });
};

module.exports = { listQuestions, getQuestionById };
