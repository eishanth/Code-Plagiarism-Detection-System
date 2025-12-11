import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { studentService } from "../services/studentService";

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState("submit");
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    filename: "",
    codeContent: "",
    language: "python",
  });

  useEffect(() => {
    if (activeTab === "submissions") {
      fetchSubmissions();
    }
  }, [activeTab]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const response = await studentService.getSubmissions();
      setSubmissions(response.data.submissions);
    } catch (error) {
      toast.error("Failed to fetch submissions");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.filename || !formData.codeContent) {
      toast.error("Please provide both filename and code content");
      return;
    }

    setLoading(true);
    try {
      await studentService.submitCode(
        formData.filename,
        formData.codeContent,
        formData.language
      );

      toast.success("Code submitted successfully!");
      setFormData({ filename: "", codeContent: "", language: "python" });

      // Refresh submissions if on that tab
      if (activeTab === "submissions") {
        fetchSubmissions();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to submit code");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>📚 Student Dashboard</h1>
        <p>Submit your code assignments and track your academic progress</p>
      </div>

      <div className="tab-container">
        <button
          className={`tab-button ${activeTab === "submit" ? "active" : ""}`}
          onClick={() => setActiveTab("submit")}
        >
          📝 Submit Code
        </button>
        <button
          className={`tab-button ${
            activeTab === "submissions" ? "active" : ""
          }`}
          onClick={() => setActiveTab("submissions")}
        >
          📋 My Submissions
        </button>
      </div>

      {activeTab === "submit" && (
        <div className="card">
          <h2 style={{ color: "#667eea", marginBottom: "1.5rem" }}>
            💻 Submit Your Code Assignment
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="filename">Filename</label>
              <input
                type="text"
                id="filename"
                name="filename"
                value={formData.filename}
                onChange={handleChange}
                placeholder="e.g., assignment1.py"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="language">Programming Language</label>
              <select
                id="language"
                name="language"
                value={formData.language}
                onChange={handleChange}
              >
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
                <option value="javascript">JavaScript</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="codeContent">Code Content</label>
              <textarea
                id="codeContent"
                name="codeContent"
                value={formData.codeContent}
                onChange={handleChange}
                placeholder="Paste your code here..."
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Code"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "submissions" && (
        <div className="card">
          <h2 style={{ color: "#667eea", marginBottom: "1.5rem" }}>
            📊 My Submission History
          </h2>
          {loading ? (
            <div className="loading">Loading submissions...</div>
          ) : submissions.length === 0 ? (
            <p>No submissions found. Submit your first code!</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Language</th>
                  <th>Submitted At</th>
                  <th>Marks</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>{submission.filename}</td>
                    <td>{submission.language}</td>
                    <td>
                      {new Date(submission.submitted_at).toLocaleString()}
                    </td>
                    <td>
                      {submission.marks !== null ? (
                        <span
                          style={{
                            color: "#48bb78",
                            fontWeight: "bold",
                            fontSize: "16px",
                          }}
                        >
                          🎯 {submission.marks}
                        </span>
                      ) : (
                        <span className="status-badge pending">⏳ Pending</span>
                      )}
                    </td>
                    <td>
                      {submission.marks !== null ? (
                        <span className="status-badge graded">✅ Graded</span>
                      ) : (
                        <span className="status-badge submitted">
                          📤 Submitted
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
