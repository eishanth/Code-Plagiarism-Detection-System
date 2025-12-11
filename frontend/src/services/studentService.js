import api from './api'

export const studentService = {
  submitCode: (filename, codeContent, language = 'python') => {
    return api.post('/student/submit', {
      filename,
      code_content: codeContent,
      language
    })
  },

  getSubmissions: () => {
    return api.get('/student/submissions')
  },

  getSubmission: (submissionId) => {
    return api.get(`/student/submission/${submissionId}`)
  }
}
