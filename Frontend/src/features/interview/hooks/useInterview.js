import {
  getAllInterviewReports,
  generateInterviewReport,
  getInterviewReportById,
  deleteInterviewReport as deleteInterviewReportRequest,
  generateResumePdf,
  evaluateInterviewAnswer as evaluateInterviewAnswerRequest,
} from "../services/interview.api";
import { useCallback, useContext } from "react";
import { InterviewContext } from "../interview.context.js";

const getApiErrorMessage = async (error, fallback) => {
  const responseData = error.response?.data;
  if (responseData instanceof Blob) {
    try {
      const payload = JSON.parse(await responseData.text());
      return payload.message || fallback;
    } catch {
      return fallback;
    }
  }

  return responseData?.message || error.message || fallback;
};

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error("useInterview must be used within an InterviewProvider");
  }

  const {
    isGenerating,
    setIsGenerating,
    isLoadingReport,
    setIsLoadingReport,
    isLoadingReports,
    setIsLoadingReports,
    isDownloadingResume,
    setIsDownloadingResume,
    report,
    setReport,
    reports,
    setReports,
  } = context;

  const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
    if (isGenerating) return null;
    setIsGenerating(true);
    try {
      const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile });
      setReport(response.interviewReport);
      return response.interviewReport;
    } finally {
      setIsGenerating(false);
    }
  };

  const getReportById = useCallback(async (interviewId) => {
    setIsLoadingReport(true);
    try {
      const response = await getInterviewReportById(interviewId);
      setReport(response.interviewReport);
      return response.interviewReport;
    } finally {
      setIsLoadingReport(false);
    }
  }, [setIsLoadingReport, setReport]);

  const getReports = useCallback(async () => {
    setIsLoadingReports(true);
    try {
      const response = await getAllInterviewReports();
      setReports(response.interviewReports);
      return response.interviewReports;
    } finally {
      setIsLoadingReports(false);
    }
  }, [setIsLoadingReports, setReports]);

  const getResumePdf = async (interviewReportId) => {
    if (isDownloadingResume) return;
    setIsDownloadingResume(true);
    let objectUrl;

    try {
      const { blob, filename } = await generateResumePdf({ interviewReportId });
      objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      const message = await getApiErrorMessage(error, "Could not download the resume.");
      throw new Error(message, { cause: error });
    } finally {
      if (objectUrl) {
        window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 30000);
      }
      setIsDownloadingResume(false);
    }
  };

  const evaluateAnswer = async ({ signal, ...payload }) => {
    try {
      const response = await evaluateInterviewAnswerRequest({ ...payload, signal });
      if (!response?.feedback) {
        throw new Error("The server returned an empty answer evaluation.");
      }
      return response.feedback;
    } catch (error) {
      if (error.code === "ERR_CANCELED") throw error;
      const message = await getApiErrorMessage(error, "Could not evaluate this answer.");
      throw new Error(message, { cause: error });
    }
  };

  const deleteReport = async (interviewId) => {
    try {
      await deleteInterviewReportRequest(interviewId);
      setReports((prev) => prev.filter((item) => item._id !== interviewId));
      if (report?._id === interviewId) {
        setReport(null);
      }
    } catch (error) {
      const message = await getApiErrorMessage(error, "Could not delete this interview plan.");
      throw new Error(message, { cause: error });
    }
  };

  return {
    loading: isGenerating || isLoadingReport || isLoadingReports || isDownloadingResume,
    isGenerating,
    isLoadingReport,
    isLoadingReports,
    isDownloadingResume,
    report,
    reports,
    generateReport,
    getReportById,
    getReports,
    deleteReport,
    getResumePdf,
    evaluateAnswer,
  };
};
