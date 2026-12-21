import { useEffect, useState } from "react";
import { api } from "../api";
import Ticket from "../components/Ticket";

const blank = { title: "", date: "", venue: "" };

export default function Admin({ user }) {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");

  const load = () => api("/events").then(setEvents).catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);

  if (user?.role !== "admin") return <main><h1>Admins only</h1><p>Log in with the admin account to manage events.</p></main>;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function add(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/events", "POST", form);
      setForm(blank);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(ev) {
    if (!confirm(`Delete "${ev.title}"? This can't be undone.`)) return;
    try {
      await api(`/events/${ev._id}`, "DELETE");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="admin">
      <form onSubmit={add}>
        <h2>Add an event</h2>
        <label>Event name<input name="title" value={form.title} onChange={change} required /></label>
        <label>Date<input name="date" type="date" value={form.date} onChange={change} required /></label>
        <label>Venue<input name="venue" value={form.venue} onChange={change} required /></label>
        {error && <p className="error">{error}</p>}
        <button>Add event</button>
      </form>

      <section>
        <h1>Manage events</h1>
        {events.length === 0 && <p>Events you add will show up here.</p>}
        {events.map((ev) => (
          <div className="managed" key={ev._id}>
            <Ticket event={ev}>
              <button className="danger" onClick={() => remove(ev)}>Delete</button>
            </Ticket>
            <p><b>{ev.registered.length} registered</b> {ev.registered.map((u) => u.name).join(", ")}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
