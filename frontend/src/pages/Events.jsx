import { useEffect, useState } from "react";
import { api } from "../api";

export default function Events({ user }) {
  const [events, setEvents] = useState([]);
  const myId = user && JSON.parse(atob(user.token.split(".")[1])).id; // user id is inside the token

  const load = () => api("/events").then(setEvents);
  useEffect(() => { load(); }, []);

  async function register(id) {
    await api(`/events/${id}/register`, "POST");
    load();
  }

  return (
    <>
      <h2>Upcoming events</h2>
      {events.length === 0 && <p>No events yet.</p>}
      {events.map((ev) => {
        const joined = ev.registered.some((u) => u._id === myId);
        return (
          <div className="card event" key={ev._id}>
            <div>
              <h3>{ev.title}</h3>
              <p>{ev.date} · {ev.venue}</p>
            </div>
            {!user ? <span>Log in to register</span>
              : joined ? <span className="done">Registered ✓</span>
              : <button onClick={() => register(ev._id)}>Register</button>}
          </div>
        );
      })}
    </>
  );
}
