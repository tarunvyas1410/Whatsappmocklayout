import React, { useState } from "react";
import api from "./API"; 
import useChatStore from "./useChatStore";
import "./login.css";

export default function Login() {
  const [mobile, setMobile] = useState("");
  // const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const setUser = useChatStore((s) => s.setUser);

  const handleLogin = async () => {
    try {
      const res = await api.post("/auth/login", { mobile });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

  const handleSignup = async () => {
    try {
      await api.post("/auth/signup", {
        mobile,
        name: "New User", 
      });
      alert("Signup successful! Please login.");
    } catch (err) {
      setError(err.response?.data?.error || "Signup failed");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="logo">
          <i className="fab fa-whatsapp whatsapp-icon"></i>
        </div>

        <h2 className="login-title">WhatsApp Login</h2>

        {error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}

        <input
          type="text"
          placeholder="Enter mobile number"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />
        {/* <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        /> */}

        <button onClick={handleLogin}>Login</button>
        <button
          onClick={handleSignup}
          style={{ marginTop: "10px", background: "#128c7e" }}
        >
          Signup
        </button>
      </div>
    </div>
  );
}
