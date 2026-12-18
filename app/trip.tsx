const STEPS = [
  { title: "You post it.", text: "On r/webdev, in a Discord, in a group chat. Each post gets its own link.", count: "1 post" },
  { title: "Someone opens it.", text: "They land on your site as usual. Sled remembers which link it was.", count: "1 visit" },
  { title: "They sign up.", text: "Today or next week. The signup goes to the post that started it.", count: "1 signup" },
];

/**
 * One link, followed from post to signup. Scrolling turns it from link blue to
 * visited purple to highlighted. Without scroll animations it is a plain list.
 */
export function Trip() {
  return (
    <section id="how" className="trip" aria-labelledby="trip-title">
      <div className="trip-pin wrap">
        <h2 id="trip-title" className="big t2">
          Follow one link.
        </h2>
        <p className="big trip-link">
          <span>?ref=webdev-3</span>
        </p>
        <ol>
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3 className="t3">{step.title}</h3>
              <p>{step.text}</p>
              <p className="trip-count">{step.count}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
