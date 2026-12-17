const { Router } = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const interviewController = require("../controllers/interview.controller");
const upload = require("../middlewares/file.middleware");

const interviewRouter = Router();

/**
 * @route POST /api/interview
 * @description generate an interview report from the user's profile and job description
 * @access Private
 */
interviewRouter.post(
  "/",
  authMiddleware.authUserMiddleware,
  upload.single("resume"),
  interviewController.generateInterviewReportController,
);

/**
 * @route GET /api/interview/report/:interviewId
 * @description get interview report by interviewId.
 * @access private
 */
interviewRouter.get(
  "/report/:interviewId",
  authMiddleware.authUserMiddleware,
  interviewController.getInterviewReportByIdController,
);

/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */
interviewRouter.get(
  "/",
  authMiddleware.authUserMiddleware,
  interviewController.getAllInterviewReportsController,
);

/**
 * @route POST /api/interview/report/:interviewId/answer-feedback
 * @description Evaluate a report question answer for STAR coaching or mock interview practice.
 * @access Private
 */
interviewRouter.post(
  "/report/:interviewId/answer-feedback",
  authMiddleware.authUserMiddleware,
  interviewController.evaluateAnswerController,
);

/**
 * @route POST /api/interview/resume/pdf/:interviewReportId
 * @description generate resume pdf on the basis of user self description, resume content and job description.
 * @access private
 */
interviewRouter.post(
  "/resume/pdf/:interviewReportId",
  authMiddleware.authUserMiddleware,
  interviewController.generateResumePdfController,
);

/**
 * @route DELETE /api/interview/report/:interviewId
 * @description Delete an interview report owned by the logged-in user.
 * @access private
 */
interviewRouter.delete(
  "/report/:interviewId",
  authMiddleware.authUserMiddleware,
  interviewController.deleteInterviewReportController,
);

module.exports = interviewRouter;
