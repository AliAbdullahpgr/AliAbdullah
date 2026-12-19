/** Chapter titles and lines follow Ali's "The story so far" carousel on Instagram. */
const chapters = [
  {
    year: "2023",
    title: "Plan B",
    text: "Didn't clear MDCAT in 2023, so I tried my luck at CS. Started BSCS at MNSUAM, Multan. First workshop: Ignite cybersecurity. Didn't understand anything.",
  },
  {
    year: "2024",
    title: "Sites",
    text: "Started making websites. IndorePlants was my first Tailwind site, no AI involved. Then 100 DSA problems, then 200.",
  },
  {
    year: "2025",
    title: "Hired",
    text: "Dev Weekends Summer Fellowship, which helped me a lot. Late in the year I found my people at VieroMind.",
  },
  {
    year: "2026",
    title: "Building",
    text: "SehatScan at Ventures Park. RAF-SP for my university, as a volunteer.",
  },
  {
    year: "Next",
    title: "AI security",
    text: "I got into AI and into security, so why not AI security. I'm building my FYP around it.",
  },
];

const results = [
  { place: "1st", event: "Ignite cybersecurity workshop", year: "2026" },
  {
    place: "2nd",
    event: "DPCH online qualifier, nationwide, with team Sohan Halwa",
    year: "2026",
  },
  { place: "2nd", event: "Hacktoberfest Hack Day Multan", year: "2026" },
  { place: "2nd", event: "GDG Chai & Code", year: "2026" },
  { place: "5th", event: "ICPC online, as a mentor", year: "2026" },
  { place: "1st", event: "Pakathon", year: "2025" },
  { place: "1st", event: "Technology Voice", year: "2025" },
  { place: "3rd", event: "Ignite cybersecurity workshop", year: "2024" },
];

export function Story() {
  return (
    <section className="story" id="story">
      <div className="wrap">
        <h2>The story so far</h2>
        <ol className="chapters">
          {chapters.map(({ year, title, text }) => (
            <li key={year}>
              <span className="chapter-year">{year}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <h2 className="podium-title">Podium</h2>
        <ul className="podium">
          {results.map(({ place, event, year }) => (
            <li key={event + year} className={`place-${place}`}>
              <strong>{place}</strong>
              <span>
                {event}, {year}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
