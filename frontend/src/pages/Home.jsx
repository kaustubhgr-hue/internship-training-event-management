import { Link } from "react-router-dom";

export default function Home() {
  return (
    <section className="hero">
      <h1>What's happening on campus</h1>
      <p>Fests, workshops, talks and sports. Log in and register in one click.</p>
      <Link to="/events" className="btn">See events</Link>
    </section>
  );
}
