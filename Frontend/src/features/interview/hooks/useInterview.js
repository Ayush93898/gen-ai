import {
  getAllInterviewReports,
  generateInterviewReport,
  getInterviewReportById,
  generateResumePdf,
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
    } catch (error) {
      console.error("Failed to generate interview report:", error);
      throw error;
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
    } catch (error) {
      console.error("Failed to fetch interview report:", error);
      throw error;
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
    } catch (error) {
      console.error("Failed to fetch interview reports:", error);
      throw error;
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
      console.error("Failed to generate resume PDF:", error);
      throw new Error(message, { cause: error });
    } finally {
      if (objectUrl) {
        window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 30000);
      }
      setIsDownloadingResume(false);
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
    getResumePdf,
  };
};
