import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import Ticket from "../components/Ticket";

export default function Home() {
  const [next, setNext] = useState(null);

  // Events come sorted by date, so the first one from today onwards is the next event
  useEffect(() => {
    const today = new Date().toLocaleDateString("en-CA"); // gives YYYY-MM-DD
    api("/events").then((events) => setNext(events.find((ev) => ev.date >= today))).catch(() => {});
  }, []);

  return (
    <section className="hero">
      <div className="hero-inner">
        <h1>Don't hear about it the day after.</h1>
        <p>Every fest, workshop, talk and match on campus, in one list. Save your place in one click.</p>
        <Link to="/events" className="btn">See all events</Link>
        {next && (
          <div className="next">
            <h2>Next on campus</h2>
            <Ticket event={next}><Link to="/events">View event</Link></Ticket>
          </div>
        )}
      </div>
    </section>
  );
}
