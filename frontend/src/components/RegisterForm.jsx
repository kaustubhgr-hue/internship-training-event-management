import { useState } from "react";
import { api, getUser } from "../api";

export default function RegisterForm({ event, onDone, onCancel }) {
  const [form, setForm] = useState({ name: getUser().name, regNo: "", course: "", className: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    try {
      onDone(await api(`/events/${event._id}/register`, "POST", form));
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <form className="register" onSubmit={submit}>
      <h2>Register for {event.title}</h2>
      <label>Full name<input name="name" value={form.name} onChange={change} maxLength="80" required autoFocus /></label>
      <label>Register number<input name="regNo" value={form.regNo} onChange={change} maxLength="30" required /></label>
      <label>Course<input name="course" placeholder="e.g. BCA" value={form.course} onChange={change} maxLength="60" required /></label>
      <label>Class<input name="className" placeholder="e.g. 5 BCA A" value={form.className} onChange={change} maxLength="30" required /></label>
      {error && <p className="error">{error}</p>}
      <div className="buttons">
        <button disabled={sending}>{sending ? "Registering…" : "Confirm registration"}</button>
        <button type="button" className="link" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
