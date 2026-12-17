const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const mongoose = require("mongoose");
const generateInterviewReport = require("../services/ai.service");
const generateAtsResume = require("../services/atsResume.service");
const interviewReportModel = require("../models/interviewReport.model");
const generateResumePdf = require("../services/resumePdf.service");
const { z } = require("zod");
const { evaluateStarAnswer, evaluateMockAnswer } = require("../services/answerFeedback.service");

const answerFeedbackRequestSchema = z.object({
  mode: z.enum(["star", "mock"]),
  questionType: z.enum(["technical", "behavioral"]),
  questionIndex: z.number().int().min(0).max(49),
  answer: z.string().trim().min(1).max(6000),
});

const serializeInterviewReport = (report) => {
  const data = report.toObject ? report.toObject() : report;

  return {
    ...data,
    behavioralQuestions:
      data.behavioralQuestions ?? data.behavioralQuestion ?? [],
    preparationPlan: data.preparationPlan ?? data.preparationPlans ?? [],
  };
};

const generateInterviewReportController = async (req, res) => {
  try {
    const selfDescription =
      typeof req.body?.selfDescription === "string"
        ? req.body.selfDescription.trim()
        : "";
    const jobDescription =
      typeof req.body?.jobDescription === "string"
        ? req.body.jobDescription.trim()
        : "";

    if (!jobDescription || jobDescription.length > 5000) {
      return res.status(400).json({
        message:
          "Job description is required and must be 5000 characters or fewer",
      });
    }

    if (selfDescription.length > 10000) {
      return res.status(400).json({
        message: "Self-description must be 10000 characters or fewer",
      });
    }

    if (!req.file?.buffer && !selfDescription) {
      return res.status(400).json({
        message: "Provide either a PDF/DOCX resume or a self-description",
      });
    }

    let resumeText = "";
    if (req.file?.buffer) {
      const extension = req.file.originalname.toLowerCase().split(".").pop();
      if (extension === "pdf") {
        if (req.file.buffer.toString("ascii", 0, 5) !== "%PDF-") {
          return res
            .status(400)
            .json({ message: "Uploaded file is not a valid PDF" });
        }

        const pdf = new PDFParse({ data: req.file.buffer });
        try {
          const pdfData = await pdf.getText();
          resumeText = pdfData.text?.trim() || "";
        } catch (error) {
          console.warn("Resume PDF could not be parsed:", error.message);
          return res
            .status(400)
            .json({ message: "Uploaded PDF could not be read" });
        } finally {
          await pdf.destroy();
        }
      } else {
        try {
          const docxData = await mammoth.extractRawText({
            buffer: req.file.buffer,
          });
          resumeText = docxData.value.trim();
        } catch (error) {
          console.warn("Resume DOCX could not be parsed:", error.message);
          return res
            .status(400)
            .json({ message: "Uploaded DOCX could not be read" });
        }
      }
    }

    if (!resumeText && !selfDescription) {
      return res.status(400).json({
        message:
          "The uploaded resume contains no readable text; provide a self-description instead",
      });
    }

    let interviewReportByAi;
    try {
      interviewReportByAi = await generateInterviewReport({
        resume: resumeText,
        selfDescription,
        jobDescription,
      });
    } catch (error) {
      console.error("Interview report AI request failed:", error.message);
      return res
        .status(502)
        .json({ message: "Interview report generation failed" });
    }

    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeText,
      selfDescription,
      title: interviewReportByAi.title,
      jobDescription,
      matchScore: interviewReportByAi.matchScore,
      technicalQuestions: interviewReportByAi.technicalQuestions,
      behavioralQuestion: interviewReportByAi.behavioralQuestions,
      skillGaps: interviewReportByAi.skillGaps,
      preparationPlans: interviewReportByAi.preparationPlan,
    });

    return res.status(201).json({
      message: "Interview report generated successfully",
      interviewReport: serializeInterviewReport(interviewReport),
    });
  } catch (error) {
    console.error("generateInterviewReportController error:", error.message);

    return res.status(500).json({
      message: "Failed to generate interview report",
    });
  }
};

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
  const { interviewId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(interviewId)) {
    return res.status(400).json({ message: "Invalid interview report ID" });
  }

  try {
    const report = await interviewReportModel.findOne({
      _id: interviewId,
      user: req.user.id,
    });

    if (!report) {
      return res.status(404).json({ message: "Interview report not found" });
    }

    return res.status(200).json({
      message: "Interview report fetched successfully",
      interviewReport: serializeInterviewReport(report),
    });
  } catch (error) {
    console.error("getInterviewReportByIdController error:", error.message);
    return res
      .status(500)
      .json({ message: "Failed to fetch interview report" });
  }
}

/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
  try {
    const reports = await interviewReportModel
      .find({ user: req.user.id })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Interview reports fetched successfully",
      interviewReports: reports.map(serializeInterviewReport),
    });
  } catch (error) {
    console.error("getAllInterviewReportsController error:", error.message);
    return res
      .status(500)
      .json({ message: "Failed to fetch interview reports" });
  }
}

async function evaluateAnswerController(req, res) {
  const { interviewId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(interviewId)) {
    return res.status(400).json({ message: "Invalid interview report ID" });
  }

  const parsedRequest = answerFeedbackRequestSchema.safeParse(req.body);
  if (!parsedRequest.success) {
    return res.status(400).json({
      message: "Provide a valid question type, question index, mode, and answer (up to 6000 characters)",
    });
  }

  const { mode, questionType, questionIndex, answer } = parsedRequest.data;
  if (mode === "star" && questionType !== "behavioral") {
    return res.status(400).json({ message: "STAR coaching is available for behavioral questions only" });
  }

  try {
    const report = await interviewReportModel.findOne({
      _id: interviewId,
      user: req.user.id,
    });
    if (!report) {
      return res.status(404).json({ message: "Interview report not found" });
    }

    const questions = questionType === "technical"
      ? report.technicalQuestions
      : report.behavioralQuestions ?? report.behavioralQuestion;
    const question = questions?.[questionIndex];
    if (!question) {
      return res.status(400).json({ message: "Question was not found in this report" });
    }

    const feedback = mode === "star"
      ? await evaluateStarAnswer({
        question: question.question,
        intention: question.intention || "",
        roleTitle: report.title || "",
        answer,
      })
      : await evaluateMockAnswer({
        question: question.question,
        intention: question.intention || "",
        referenceAnswer: question.answer || "",
        roleTitle: report.title || "",
        jobDescription: report.jobDescription || "",
        answer,
      });

    return res.status(200).json({ message: "Answer evaluated successfully", feedback });
  } catch (error) {
    console.error("evaluateAnswerController error:", error.message);
    if (error.code === "AI_NOT_CONFIGURED") {
      return res.status(503).json({ message: "AI answer evaluation is not configured on the server" });
    }
    if (error.status === 429) {
      return res.status(503).json({ message: "AI evaluation is temporarily rate-limited. Please try again shortly." });
    }
    if (error.status === 401 || error.status === 403) {
      return res.status(503).json({ message: "AI evaluation is unavailable because the server credentials were rejected" });
    }
    if (error instanceof SyntaxError || error.name === "ZodError") {
      return res.status(502).json({ message: "AI evaluation returned an invalid response. Please try again." });
    }
    return res.status(502).json({ message: "Answer evaluation failed. Please try again." });
  }
}

/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
  const { interviewReportId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(interviewReportId)) {
    return res.status(400).json({ message: "Invalid interview report ID" });
  }

  try {
    const report = await interviewReportModel.findOne({
      _id: interviewReportId,
      user: req.user.id,
    });

    if (!report) {
      return res.status(404).json({ message: "Interview report not found" });
    }

    if (!report.atsResume) {
      try {
        report.atsResume = await generateAtsResume({
          resume: report.resume || "",
          selfDescription: report.selfDescription || "",
          jobDescription: report.jobDescription,
        });
      } catch (error) {
        console.error("ATS resume generation failed:", error.message);
        if (error.message === "GROQ_API_KEY is not configured") {
          return res.status(503).json({
            message:
              "Resume generation is unavailable because the AI service is not configured on the server.",
          });
        }
        if (error.status === 401 || error.status === 403) {
          return res.status(503).json({
            message:
              "Resume generation is unavailable because the AI service rejected the server credentials.",
          });
        }
        if (error.status === 429) {
          return res.status(503).json({
            message:
              "The AI service is temporarily rate-limited. Please try again shortly.",
          });
        }
        if (error instanceof SyntaxError || error.name === "ZodError") {
          return res.status(502).json({
            message:
              "The AI service returned an invalid resume format. Please try again.",
          });
        }
        return res.status(502).json({
          message:
            "Resume content generation failed. Check the backend logs and try again.",
        });
      }

      await report.save();
    }
    const pdf = await generateResumePdf(report.atsResume);
    if (!pdf?.length) {
      return res.status(500).json({ message: "Failed to generate resume PDF" });
    }

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="resume-${interviewReportId}.pdf"`,
      "Content-Length": pdf.length,
      "Cache-Control": "no-store",
    });
    return res.send(pdf);
  } catch (error) {
    console.error("generateResumePdfController error:", error.message);
    return res.status(500).json({ message: "Failed to generate resume PDF" });
  }
}

/**
 * @description Controller to delete an interview report owned by the authenticated user.
 */
async function deleteInterviewReportController(req, res) {
  const { interviewId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(interviewId)) {
    return res.status(400).json({ message: "Invalid interview report ID" });
  }

  try {
    const deleted = await interviewReportModel.findOneAndDelete({
      _id: interviewId,
      user: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Interview report not found" });
    }

    return res.status(200).json({
      message: "Interview report deleted successfully",
      deletedId: interviewId,
    });
  } catch (error) {
    console.error("deleteInterviewReportController error:", error.message);
    return res.status(500).json({ message: "Failed to delete interview report" });
  }
}

module.exports = {
  generateInterviewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
  deleteInterviewReportController,
  evaluateAnswerController,
  generateResumePdfController,
};
