const express = require('express');
const router = express.Router();
const qaController = require('../controllers/qaController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createQuestionValidation,
  submitAnswerValidation,
  voteValidation,
} = require('../validators/qaValidator');

router.get('/questions', qaController.getQuestions);
router.get('/questions/search', qaController.searchQuestions);
router.get('/questions/:id', qaController.getQuestion);

router.post('/questions', protect, createQuestionValidation, validate, qaController.createQuestion);
router.put('/questions/:id', protect, qaController.updateQuestion);
router.delete('/questions/:id', protect, qaController.deleteQuestion);
router.post('/questions/:id/vote', protect, voteValidation, validate, qaController.voteQuestion);

router.get('/questions/:id/answers', qaController.getAnswers);
router.post('/questions/:id/answers', protect, submitAnswerValidation, validate, qaController.submitAnswer);

router.put('/answers/:id', protect, qaController.updateQuestion);
router.delete('/answers/:id', protect, qaController.deleteAnswer);
router.put('/answers/:id/accept', protect, qaController.acceptAnswer);
router.post('/answers/:id/vote', protect, voteValidation, validate, qaController.voteAnswer);

router.get('/my-questions', protect, qaController.getMyQuestions);
router.get('/pending-answers', protect, qaController.getPendingAnswers);

module.exports = router;
