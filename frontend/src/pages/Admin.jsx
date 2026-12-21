import { useEffect, useState } from "react";
import { api } from "../api";
import Ticket from "../components/Ticket";

const blank = { title: "", date: "", venue: "" };

export default function Admin({ user }) {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");

  const load = () => api("/admin/events").then(setEvents).catch((err) => setError(err.message));
  useEffect(() => { if (user?.role === "admin") load(); }, []);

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

  // Totals for the top of the dashboard
  const all = events.flatMap((ev) => ev.registrations);
  const students = new Set(all.map((r) => r.user?._id)).size;

  return (
    <main className="admin">
      <header>
        <h1>Dashboard</h1>
        <dl className="totals">
          <div><dt>Events</dt><dd>{events.length}</dd></div>
          <div><dt>Registrations</dt><dd>{all.length}</dd></div>
          <div><dt>Students</dt><dd>{students}</dd></div>
        </dl>
      </header>

      <form onSubmit={add}>
        <h2>Add an event</h2>
        <label>Event name<input name="title" value={form.title} onChange={change} required /></label>
        <label>Date<input name="date" type="date" value={form.date} onChange={change} required /></label>
        <label>Venue<input name="venue" value={form.venue} onChange={change} required /></label>
        {error && <p className="error">{error}</p>}
        <button>Add event</button>
      </form>

      <section>
        <h2>Who registered</h2>
        {events.length === 0 && <p>Events you add will show up here.</p>}
        {events.map((ev) => (
          <div className="managed" key={ev._id}>
            <Ticket event={ev}>
              <button className="danger" onClick={() => remove(ev)}>Delete</button>
            </Ticket>
            {ev.registrations.length === 0 ? <p>No registrations yet</p> : (
              <details>
                <summary>{ev.registrations.length} registered</summary>
                <div className="table">
                  <table>
                    <thead>
                      <tr><th>Name</th><th>Register no.</th><th>Course</th><th>Class</th><th>Email</th></tr>
                    </thead>
                    <tbody>
                      {ev.registrations.map((r) => (
                        <tr key={r._id}>
                          <td>{r.name}</td><td>{r.regNo}</td><td>{r.course}</td><td>{r.className}</td><td>{r.user?.email}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </div>
        ))}
      </section>
    </main>
  );
}
