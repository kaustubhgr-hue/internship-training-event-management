import { useEffect, useState } from "react";
import { api } from "../api";

export default function Admin({ user }) {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: "", date: "", venue: "" });

  const load = () => api("/events").then(setEvents);
  useEffect(() => { load(); }, []);

  if (user?.role !== "admin") return <p>Admins only.</p>;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function add(e) {
    e.preventDefault();
    await api("/events", "POST", form);
    setForm({ title: "", date: "", venue: "" });
    load();
  }

  async function remove(id) {
    await api(`/events/${id}`, "DELETE");
    load();
  }

  return (
    <>
      <h2>Admin panel</h2>
      <form className="card" onSubmit={add}>
        <input name="title" placeholder="Event title" value={form.title} onChange={change} required />
        <input name="date" type="date" value={form.date} onChange={change} required />
        <input name="venue" placeholder="Venue" value={form.venue} onChange={change} required />
        <button>Add event</button>
      </form>

      {events.map((ev) => (
        <div className="card" key={ev._id}>
          <h3>{ev.title}</h3>
          <p>{ev.date} · {ev.venue}</p>
          <p>Registered ({ev.registered.length}): {ev.registered.map((u) => u.name).join(", ") || "none yet"}</p>
          <button className="danger" onClick={() => remove(ev._id)}>Delete</button>
        </div>
      ))}
    </>
  );
}
