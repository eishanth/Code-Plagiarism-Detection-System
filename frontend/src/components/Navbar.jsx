import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        <Link to="/" style={logoStyle}>
          Code Plagiarism Checker
        </Link>

        <div style={linksStyle}>
          {user ? (
            <>
              <span style={userInfoStyle}>
                Welcome, {user.username} ({user.role})
              </span>
              {user.role === "student" && (
                <Link to="/student/dashboard" style={linkStyle}>
                  Dashboard
                </Link>
              )}
              {user.role === "teacher" && (
                <Link to="/teacher/dashboard" style={linkStyle}>
                  Dashboard
                </Link>
              )}
              <button onClick={handleLogout} style={buttonStyle}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={linkStyle}>
                Login
              </Link>
              <Link to="/register" style={linkStyle}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const navStyle = {
  background: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(10px)",
  padding: "1rem 0",
  marginBottom: "2rem",
  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
  borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
};

const containerStyle = {
  maxWidth: "1200px",
  margin: "0 auto",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "0 2rem",
};

const logoStyle = {
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
  textDecoration: "none",
  fontSize: "1.75rem",
  fontWeight: "700",
  letterSpacing: "-0.5px",
};

const linksStyle = {
  display: "flex",
  alignItems: "center",
  gap: "1.5rem",
};

const linkStyle = {
  color: "#4a5568",
  textDecoration: "none",
  padding: "0.75rem 1.5rem",
  borderRadius: "12px",
  transition: "all 0.3s ease",
  fontWeight: "600",
  fontSize: "14px",
};

const userInfoStyle = {
  color: "#667eea",
  fontSize: "0.9rem",
  fontWeight: "600",
  padding: "0.5rem 1rem",
  background: "rgba(102, 126, 234, 0.1)",
  borderRadius: "20px",
};

const buttonStyle = {
  background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)",
  color: "white",
  border: "none",
  padding: "0.75rem 1.5rem",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: "600",
  fontSize: "14px",
  transition: "all 0.3s ease",
  boxShadow: "0 4px 15px rgba(255, 107, 107, 0.4)",
};

export default Navbar;
