import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000" : undefined),
    withCredentials: true,
    timeout: 120000,
})


/**
 * @description Generate an interview report from the user's profile and job description.
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile }) => {

    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    if (resumeFile) {
        formData.append("resume", resumeFile)
    }

    const response = await api.post("/api/interview/", formData)

    return response.data

}


/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    return response.data
}


/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/")

    return response.data
}

/**
 * @description Delete a saved interview report owned by the logged-in user.
 */
export const deleteInterviewReport = async (interviewId) => {
    const response = await api.delete(`/api/interview/report/${interviewId}`)

    return response.data
}

export const evaluateInterviewAnswer = async ({ interviewId, mode, questionType, questionIndex, answer, signal }) => {
    const response = await api.post(`/api/interview/report/${interviewId}/answer-feedback`, {
        mode,
        questionType,
        questionIndex,
        answer,
    }, { signal })

    return response.data
}


/**
 * @description Service to generate resume pdf based on user self description, resume content and job description.
 */
export const generateResumePdf = async ({ interviewReportId }) => {
    let response
    try {
        response = await api.post(`/api/interview/resume/pdf/${interviewReportId}`, null, {
            responseType: "blob"
        })
    } catch (error) {
        if (error.response?.data instanceof Blob) {
            try {
                error.response.data = JSON.parse(await error.response.data.text())
            } catch {
                // Keep the original response error if the server returned a non-JSON body.
            }
        }
        throw error
    }

    const contentType = response.headers["content-type"]?.split(";")[0].trim().toLowerCase()
    if (contentType !== "application/pdf") {
        throw new Error("The server did not return a PDF file.")
    }
    if (!(response.data instanceof Blob) || response.data.size === 0) {
        throw new Error("The server returned an empty PDF file.")
    }

    const contentDisposition = response.headers["content-disposition"] || ""
    const encodedFilename = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
    const regularFilename = contentDisposition.match(/filename="?([^";]+)"?/i)?.[1]
    const fallbackFilename = `resume-${interviewReportId}.pdf`
    let filename = fallbackFilename
    if (encodedFilename) {
        try {
            filename = decodeURIComponent(encodedFilename)
        } catch {
            filename = encodedFilename
        }
    } else if (regularFilename) {
        filename = regularFilename
    }
    filename = filename.split(/[\\/]/).pop()?.replace(/[^a-zA-Z0-9._-]/g, "_")
    if (!filename || !/\.pdf$/i.test(filename)) {
        filename = fallbackFilename
    }

    return { blob: response.data, filename }
}
