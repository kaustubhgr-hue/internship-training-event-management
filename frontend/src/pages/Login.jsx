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

  return (
    <form className="card" onSubmit={submit}>
      <h2>{isSignup ? "Sign up" : "Login"}</h2>
      {isSignup && <input name="name" placeholder="Name" onChange={change} required />}
      <input name="email" type="email" placeholder="Email" onChange={change} required />
      <input name="password" type="password" placeholder="Password" onChange={change} required />
      {error && <p className="error">{error}</p>}
      <button>{isSignup ? "Sign up" : "Login"}</button>
      <p className="switch" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "Have an account? Login" : "New here? Sign up"}
      </p>
    </form>
  );
}
