const express = require("express");
const { listQuestions, getQuestionById } = require("../controllers/questions");

const router = express.Router();

router.get("/", listQuestions);
router.get("/:id", getQuestionById);

module.exports = router;
