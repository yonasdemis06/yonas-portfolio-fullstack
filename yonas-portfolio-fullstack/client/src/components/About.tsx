export default function About() {
  return (
    <section id="about" className="relative z-[2] flex min-h-svh flex-col justify-center py-20 max-md:pt-[21rem] md:py-28">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 md:grid-cols-5">
        {/* empty left column: the fixed portrait settles here (see PortraitLayer) */}
        <div id="about-anchor" aria-hidden className="hidden md:col-span-2 md:block" />
        <div id="about-text" className="space-y-4 leading-relaxed text-mute md:col-span-3">
          <div className="pb-2">
            <h2 className="h2 text-fg">About me</h2>
            <p className="mt-3 text-sm text-mute">Addis Ababa, Ethiopia · Working worldwide</p>
          </div>
          <p>I’m Yonas, a full-stack developer who cares about the whole product: the interface people touch and the system that keeps it fast when thousands of them show up at once.</p>
          <p>I work in React and Next.js on the front, Node.js and PostgreSQL on the back, and I ship with tests, Lighthouse scores in the 90s and code a teammate can pick up on day one.</p>
          <p className="font-medium text-fg">Currently open to freelance projects and remote roles.</p>
        </div>
      </div>
    </section>
  );
}
