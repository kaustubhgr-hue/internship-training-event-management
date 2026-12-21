import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Ticket from "../components/Ticket";
import RegisterForm from "../components/RegisterForm";

export default function Events({ user }) {
  const [events, setEvents] = useState(null); // null means still loading
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null); // the event whose form is open
  const [message, setMessage] = useState("");
  const myId = user && JSON.parse(atob(user.token.split(".")[1])).id; // user id is inside the token

  const load = () => api("/events").then(setEvents).catch(() => setError("Couldn't load events. Refresh the page to try again."));
  useEffect(() => { load(); }, []);

  function registered(event, { email, emailed }) {
    setOpenId(null);
    setMessage(`You're registered for ${event.title}. ` +
      (emailed ? `We've sent a confirmation to ${email}.` : "The confirmation email couldn't be sent, but your place is saved."));
    load();
  }

  return (
    <main>
      <h1>Upcoming events</h1>
      {error && <p className="error">{error}</p>}
      {message && <p className="success" role="status">{message}</p>}
      {!events && !error && <p>Loading events…</p>}

      {events?.length === 0 && (
        <div className="empty">
          <p>No events have been added yet.</p>
          {user?.role === "admin" && <Link to="/admin" className="btn">Add an event</Link>}
        </div>
      )}

      {events?.map((ev) => {
        const joined = ev.registrations.some((r) => r.user === myId);
        return (
          <Fragment key={ev._id}>
            <Ticket event={ev} joined={joined}>
              {!user ? <Link to="/login">Log in to register</Link>
                : joined ? <b>Registered ✓</b>
                : openId !== ev._id && <button onClick={() => setOpenId(ev._id)}>Register</button>}
            </Ticket>
            {openId === ev._id && (
              <RegisterForm event={ev} onDone={(result) => registered(ev, result)} onCancel={() => setOpenId(null)} />
            )}
          </Fragment>
        );
      })}
    </main>
  );
}
