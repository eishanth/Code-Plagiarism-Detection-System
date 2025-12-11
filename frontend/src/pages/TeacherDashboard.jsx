import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { teacherService } from "../services/teacherService";

const TeacherDashboard = () => {
  const [activeTab, setActiveTab] = useState("submissions");
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [plagiarismResults, setPlagiarismResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [marksInput, setMarksInput] = useState("");
  const [showCodeModal, setShowCodeModal] = useState(false);

  useEffect(() => {
    if (activeTab === "submissions") {
      fetchSubmissions();
    } else if (activeTab === "plagiarism") {
      fetchPlagiarismResults();
    }
  }, [activeTab]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const response = await teacherService.getAllSubmissions();
      setSubmissions(response.data.submissions);
    } catch (error) {
      toast.error("Failed to fetch submissions");
    } finally {
      setLoading(false);
    }
  };

  const fetchPlagiarismResults = async () => {
    setLoading(true);
    try {
      const response = await teacherService.getAllPlagiarismResults();
      console.log("DEBUG: Plagiarism results received:", response.data.results);
      setPlagiarismResults(response.data.results);
    } catch (error) {
      console.error("Error fetching plagiarism results:", error);
      toast.error("Failed to fetch plagiarism results");
    } finally {
      setLoading(false);
    }
  };

  const handleViewCode = async (submissionId) => {
    try {
      const response = await teacherService.getSubmission(submissionId);
      setSelectedSubmission(response.data.submission);
      setShowCodeModal(true);
    } catch (error) {
      toast.error("Failed to fetch submission details");
    }
  };

  const handleAssignMarks = async (submissionId) => {
    const marks = parseFloat(marksInput);

    if (isNaN(marks) || marks < 0) {
      toast.error("Please enter a valid non-negative number for marks");
      return;
    }

    try {
      await teacherService.assignMarks(submissionId, marks);
      toast.success("Marks assigned successfully!");
      setMarksInput("");
      fetchSubmissions(); // Refresh the list
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to assign marks");
    }
  };

  const handleCheckPlagiarism = async () => {
    setLoading(true);
    try {
      const response = await teacherService.checkPlagiarism();
      toast.success(response.data.message);

      // Refresh plagiarism results if on that tab
      if (activeTab === "plagiarism") {
        fetchPlagiarismResults();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.error || "Failed to initiate plagiarism check"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>👨‍🏫 Teacher Dashboard</h1>
        <p>Manage student submissions, assign grades, and detect plagiarism</p>
      </div>

      <div className="tab-container">
        <button
          className={`tab-button ${
            activeTab === "submissions" ? "active" : ""
          }`}
          onClick={() => setActiveTab("submissions")}
        >
          📚 All Submissions
        </button>
        <button
          className={`tab-button ${activeTab === "plagiarism" ? "active" : ""}`}
          onClick={() => setActiveTab("plagiarism")}
        >
          🔍 Plagiarism Results
        </button>
        <button
          className="btn btn-primary"
          onClick={handleCheckPlagiarism}
          disabled={loading}
          style={{ marginLeft: "auto" }}
        >
          {loading ? "🔄 Running Check..." : "🚀 Run Plagiarism Check"}
        </button>
      </div>

      {activeTab === "submissions" && (
        <div className="card">
          <h2 style={{ color: "#667eea", marginBottom: "1.5rem" }}>
            📋 All Student Submissions
          </h2>
          {loading ? (
            <div className="loading">Loading submissions...</div>
          ) : submissions.length === 0 ? (
            <p>No submissions found.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Filename</th>
                  <th>Language</th>
                  <th>Submitted At</th>
                  <th>Marks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <div>
                        <strong>{submission.student?.username}</strong>
                        <br />
                        <small>{submission.student?.email}</small>
                      </div>
                    </td>
                    <td>{submission.filename}</td>
                    <td>{submission.language}</td>
                    <td>
                      {new Date(submission.submitted_at).toLocaleString()}
                    </td>
                    <td>
                      {submission.marks !== null ? (
                        <span style={{ color: "green", fontWeight: "bold" }}>
                          {submission.marks}
                        </span>
                      ) : (
                        <span style={{ color: "orange" }}>Not graded</span>
                      )}
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleViewCode(submission.id)}
                          style={{ fontSize: "12px", padding: "4px 8px" }}
                        >
                          View Code
                        </button>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <input
                            type="number"
                            placeholder="Marks"
                            value={marksInput}
                            onChange={(e) => setMarksInput(e.target.value)}
                            style={{
                              width: "70px",
                              fontSize: "12px",
                              padding: "4px",
                            }}
                            min="0"
                            step="0.1"
                          />
                          <button
                            className="btn btn-primary"
                            onClick={() => handleAssignMarks(submission.id)}
                            style={{ fontSize: "12px", padding: "4px 8px" }}
                          >
                            Assign
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "plagiarism" && (
        <div className="card">
          <h2 style={{ color: "#667eea", marginBottom: "1.5rem" }}>
            🔍 Plagiarism Detection Results
          </h2>
          {loading ? (
            <div className="loading">Loading plagiarism results...</div>
          ) : plagiarismResults.length === 0 ? (
            <p>No plagiarism results found. Run a plagiarism check first.</p>
          ) : (
            <div>
              <div
                style={{
                  backgroundColor: "rgba(255, 107, 107, 0.1)",
                  padding: "1rem",
                  borderRadius: "8px",
                  marginBottom: "2rem",
                  border: "1px solid rgba(255, 107, 107, 0.3)",
                }}
              >
                <h3 style={{ color: "#e53e3e", marginBottom: "0.5rem" }}>
                  🚨 Plagiarism Detection Summary
                </h3>
                <p
                  style={{
                    marginBottom: "0.5rem",
                    fontSize: "16px",
                    fontWeight: "600",
                  }}
                >
                  Found {plagiarismResults.length} potential plagiarism match
                  {plagiarismResults.length !== 1 ? "es" : ""}
                </p>
                {plagiarismResults.length > 0 && (
                  <p style={{ color: "#666", fontSize: "14px" }}>
                    The following student pairs have been flagged for code
                    similarity:
                  </p>
                )}
              </div>
              {plagiarismResults.map((result, index) => (
                <div
                  key={result.id}
                  className={`plagiarism-match ${
                    result.similarity_score > 0.8
                      ? "high-similarity"
                      : result.similarity_score > 0.6
                      ? "medium-similarity"
                      : ""
                  }`}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <h4>🚨 Match #{index + 1}</h4>
                    <span
                      className={`similarity-score ${
                        result.similarity_score > 0.8
                          ? "high"
                          : result.similarity_score > 0.6
                          ? "medium"
                          : "low"
                      }`}
                    >
                      {(result.similarity_score * 100).toFixed(1)}% Similar
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "1.5rem",
                      marginBottom: "1.5rem",
                      padding: "1rem",
                      backgroundColor: "rgba(255, 107, 107, 0.1)",
                      borderRadius: "8px",
                      border: "1px solid rgba(255, 107, 107, 0.3)",
                    }}
                  >
                    <div
                      style={{
                        padding: "1rem",
                        backgroundColor: "white",
                        borderRadius: "8px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      }}
                    >
                      <h4
                        style={{
                          color: "#e53e3e",
                          marginBottom: "0.5rem",
                          fontSize: "16px",
                        }}
                      >
                        👨‍🎓 Student A
                      </h4>
                      <div style={{ fontSize: "14px" }}>
                        <strong>Name:</strong>{" "}
                        {result.submission1?.student?.username || "Unknown"}
                        <br />
                        <strong>Email:</strong>{" "}
                        {result.submission1?.student?.email || "N/A"}
                        <br />
                        <strong>File:</strong>{" "}
                        {result.submission1?.filename || "N/A"}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "1rem",
                        backgroundColor: "white",
                        borderRadius: "8px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      }}
                    >
                      <h4
                        style={{
                          color: "#e53e3e",
                          marginBottom: "0.5rem",
                          fontSize: "16px",
                        }}
                      >
                        👨‍🎓 Student B
                      </h4>
                      <div style={{ fontSize: "14px" }}>
                        <strong>Name:</strong>{" "}
                        {result.submission2?.student?.username || "Unknown"}
                        <br />
                        <strong>Email:</strong>{" "}
                        {result.submission2?.student?.email || "N/A"}
                        <br />
                        <strong>File:</strong>{" "}
                        {result.submission2?.filename || "N/A"}
                      </div>
                    </div>
                  </div>

                  {result.matches && result.matches.length > 0 && (
                    <div>
                      <strong>Similar Code Blocks:</strong>
                      <div
                        style={{
                          maxHeight: "200px",
                          overflow: "auto",
                          marginTop: "0.5rem",
                        }}
                      >
                        {result.matches.map((match, matchIndex) => (
                          <div
                            key={matchIndex}
                            style={{
                              backgroundColor: "#f0f0f0",
                              padding: "0.5rem",
                              marginBottom: "0.5rem",
                              borderRadius: "4px",
                              fontSize: "12px",
                            }}
                          >
                            <div
                              style={{
                                marginBottom: "0.25rem",
                                fontWeight: "bold",
                              }}
                            >
                              Lines {match.code1_start + 1}-{match.code1_end} ↔
                              Lines {match.code2_start + 1}-{match.code2_end} (
                              {match.matching_lines} lines)
                            </div>
                            <pre
                              style={{
                                margin: 0,
                                fontSize: "11px",
                                overflow: "auto",
                              }}
                            >
                              {match.content}
                            </pre>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      fontSize: "12px",
                      color: "#666",
                      marginTop: "0.5rem",
                    }}
                  >
                    Checked: {new Date(result.checked_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Code Modal */}
      {showCodeModal && selectedSubmission && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
              }}
            >
              <h3>Code Submission: {selectedSubmission.filename}</h3>
              <button
                onClick={() => setShowCodeModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <p>
                <strong>Student:</strong> {selectedSubmission.student?.username}
              </p>
              <p>
                <strong>Language:</strong> {selectedSubmission.language}
              </p>
              <p>
                <strong>Submitted:</strong>{" "}
                {new Date(selectedSubmission.submitted_at).toLocaleString()}
              </p>
              {selectedSubmission.marks !== null && (
                <p>
                  <strong>Marks:</strong> {selectedSubmission.marks}
                </p>
              )}
            </div>

            <div>
              <h4>Code:</h4>
              <pre style={codeStyle}>{selectedSubmission.code_content}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalStyle = {
  backgroundColor: "white",
  padding: "2rem",
  borderRadius: "8px",
  maxWidth: "80%",
  maxHeight: "80%",
  overflow: "auto",
  minWidth: "600px",
};

const codeStyle = {
  backgroundColor: "#f5f5f5",
  padding: "1rem",
  borderRadius: "4px",
  overflow: "auto",
  maxHeight: "400px",
  fontSize: "14px",
  fontFamily: "monospace",
};

export default TeacherDashboard;
