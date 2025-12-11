import api from "./api";

export const teacherService = {
  getAllSubmissions: () => {
    return api.get("/teacher/submissions");
  },

  getSubmission: (submissionId) => {
    return api.get(`/teacher/submission/${submissionId}`);
  },

  assignMarks: (submissionId, marks) => {
    return api.post(`/teacher/submission/${submissionId}/assign-marks`, {
      marks,
    });
  },

  checkPlagiarism: () => {
    return api.post("/teacher/check-plagiarism");
  },

  getPlagiarismResults: (submissionId) => {
    return api.get(`/teacher/plagiarism-results/${submissionId}`);
  },

  getAllPlagiarismResults: () => {
    return api.get("/teacher/plagiarism-results");
  },
};
