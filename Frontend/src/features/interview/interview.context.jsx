import { useState } from "react";
import { InterviewContext } from "./interview.context.js";

export const InterviewProvider = ({ children }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [isDownloadingResume, setIsDownloadingResume] = useState(false);
  const [report, setReport] = useState(null);
  const [reports, setReports] = useState([]);

  return (
    <InterviewContext.Provider
      value={{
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
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};
