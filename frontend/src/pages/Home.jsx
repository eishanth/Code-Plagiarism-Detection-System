import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>🔍 Code Plagiarism Checker</h1>
        <p>
          Advanced AI-powered plagiarism detection for educational institutions.
          Ensure academic integrity with comprehensive code analysis and
          similarity detection.
        </p>

        {!user ? (
          <div style={{ marginTop: "2rem" }}>
            <h2 style={{ color: "#4a5568", marginBottom: "1rem" }}>
              Get Started
            </h2>
            <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
              <Link to="/register" className="btn btn-primary">
                📝 Register Now
              </Link>
              <Link to="/login" className="btn btn-secondary">
                🚀 Login
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: "2rem" }}>
            <h2 style={{ color: "#4a5568", marginBottom: "1rem" }}>
              👋 Welcome back, {user.username}!
            </h2>
            <p style={{ color: "#718096", marginBottom: "1.5rem" }}>
              You are logged in as a <strong>{user.role}</strong>.
            </p>
            {user.role === "student" && (
              <Link to="/student/dashboard" className="btn btn-primary">
                📚 Go to Student Dashboard
              </Link>
            )}
            {user.role === "teacher" && (
              <Link to="/teacher/dashboard" className="btn btn-primary">
                👨‍🏫 Go to Teacher Dashboard
              </Link>
            )}
          </div>
        )}
      </div>

      <div style={{ marginTop: "3rem" }}>
        <h2
          style={{
            textAlign: "center",
            color: "#4a5568",
            marginBottom: "2rem",
            fontSize: "2rem",
            fontWeight: "600",
          }}
        >
          ✨ Platform Features
        </h2>
        <div className="feature-grid">
          <div className="feature-card">
            <h3>👨‍🎓 For Students</h3>
            <ul>
              <li>Submit code files or paste code directly</li>
              <li>View comprehensive submission history</li>
              <li>Track assigned marks and feedback</li>
              <li>Secure authentication & data protection</li>
              <li>Multi-language code support</li>
            </ul>
          </div>
          <div className="feature-card">
            <h3>👨‍🏫 For Teachers</h3>
            <ul>
              <li>View all student submissions in one place</li>
              <li>Advanced AI-powered plagiarism detection</li>
              <li>Assign marks with detailed feedback</li>
              <li>Generate comprehensive similarity reports</li>
              <li>Export results for academic records</li>
            </ul>
          </div>
          <div className="feature-card">
            <h3>🔬 Detection Technology</h3>
            <ul>
              <li>AST-based code structure analysis</li>
              <li>TF-IDF text similarity matching</li>
              <li>Token-based pattern recognition</li>
              <li>Line-by-line comparison algorithms</li>
              <li>Configurable similarity thresholds</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
