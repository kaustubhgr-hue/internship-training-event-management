import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Ticket from "../components/Ticket";

export default function Events({ user }) {
  const [events, setEvents] = useState(null); // null means still loading
  const [error, setError] = useState("");
  const myId = user && JSON.parse(atob(user.token.split(".")[1])).id; // user id is inside the token

  const load = () => api("/events").then(setEvents).catch(() => setError("Couldn't load events. Refresh the page to try again."));
  useEffect(() => { load(); }, []);

  async function register(id) {
    try {
      await api(`/events/${id}/register`, "POST");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>Upcoming events</h1>
      {error && <p className="error">{error}</p>}
      {!events && !error && <p>Loading events…</p>}

      {events?.length === 0 && (
        <div className="empty">
          <p>No events have been added yet.</p>
          {user?.role === "admin" && <Link to="/admin" className="btn">Add an event</Link>}
        </div>
      )}

      {events?.map((ev) => {
        const joined = ev.registered.some((u) => u._id === myId);
        return (
          <Ticket key={ev._id} event={ev} joined={joined}>
            {!user ? <Link to="/login">Log in to register</Link>
              : joined ? <b>Registered ✓</b>
              : <button onClick={() => register(ev._id)}>Register</button>}
          </Ticket>
        );
      })}
    </main>
  );
}
