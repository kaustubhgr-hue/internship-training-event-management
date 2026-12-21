// One event drawn as a ticket. Whatever is placed inside <Ticket> shows on the right.
export default function Ticket({ event, joined, children }) {
  const date = new Date(event.date + "T00:00");
  const show = (options) => date.toLocaleDateString("en-IN", options);

  return (
    <article className={joined ? "ticket joined" : "ticket"}>
      <div className="stub">
        <span>{show({ month: "short" })}</span>
        <strong>{show({ day: "numeric" })}</strong>
        <span>{show({ year: "numeric" })}</span>
      </div>
      <div className="details">
        <h3>{event.title}</h3>
        <p>{show({ weekday: "long" })} at {event.venue}</p>
      </div>
      <div className="action">{children}</div>
    </article>
  );
}
