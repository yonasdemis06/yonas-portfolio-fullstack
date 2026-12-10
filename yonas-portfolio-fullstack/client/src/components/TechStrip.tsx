import { SKILLS } from '../data/content';

function Row({ items }: { items: readonly string[] }) {
  // list is doubled and the track slides exactly -50%, so the loop is seamless
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="marquee-row overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]">
      <div className={`marquee-track flex w-max gap-3 py-1.5 animate-marquee`}>
        {loop.map((s, i) => (
          <span key={`${s}-${i}`} aria-hidden={i >= items.length} className="glass whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Single-row tech marquee. Lives in its own band above the projects so it never passes over the portrait. */
export default function TechStrip() {
  return (
    <section id="skills" aria-label={`Tech stack: ${SKILLS.join(', ')}`} className="relative z-[2] py-10 md:py-14">
      <Row items={SKILLS} />
    </section>
  );
}
