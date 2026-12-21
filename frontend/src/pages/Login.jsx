import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Login({ setUser }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    try {
      if (isSignup) await api("/signup", "POST", form);
      const user = await api("/login", "POST", form);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);
      navigate("/events");
    } catch (err) {
      setError(err.message);
    }
  }

  function switchForm() {
    setIsSignup(!isSignup);
    setError("");
  }

  return (
    <main className="narrow">
      <form onSubmit={submit}>
        <h1>{isSignup ? "Sign up" : "Log in"}</h1>
        {isSignup && <label>Name<input name="name" autoComplete="name" onChange={change} required /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" onChange={change} required /></label>
        <label>Password<input name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} onChange={change} required /></label>
        {error && <p className="error">{error}</p>}
        <button>{isSignup ? "Sign up" : "Log in"}</button>
        <button type="button" className="link" onClick={switchForm}>
          {isSignup ? "Have an account? Log in" : "New here? Sign up"}
        </button>
      </form>
    </main>
  );
}
