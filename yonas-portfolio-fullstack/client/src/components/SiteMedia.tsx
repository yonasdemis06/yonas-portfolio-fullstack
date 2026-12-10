import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { MOCKS } from '../data/mocks';
import type { Project } from '../types';

/** Scrolls its content top → bottom → top on a loop, like someone browsing the site. Pauses when `active` is false. */
function AutoScroll({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [m, setM] = useState({ dist: 0, ratio: 1 });

  useLayoutEffect(() => {
    const w = wrap.current, n = inner.current;
    if (!w || !n) return;
    const measure = () => {
      const dist = Math.max(0, n.scrollHeight - w.clientHeight);
      setM({ dist, ratio: dist ? w.clientHeight / n.scrollHeight : 1 });
    };
    measure();
    const ro = new ResizeObserver(measure); // re-measures when images/fonts change the height
    ro.observe(w);
    ro.observe(n);
    return () => ro.disconnect();
  }, []);

  const vars = { '--dist': `${m.dist}px`, '--dur': `${Math.max(12, m.dist / 38)}s`, '--ratio': m.ratio } as CSSProperties;
  return (
    <div ref={wrap} className={`as ${className}`} style={{ ...vars, ...style }}>
      <div ref={inner} className="as-in">{children}</div>
      <i className="as-bar"><i /></i>
    </div>
  );
}

/**
 * What the browser frame shows, in priority order (each layer only appears if its file exists):
 *   1. project.video  – a screen recording (mp4/webm), muted + looped
 *   2. project.image  – a FULL-PAGE screenshot, auto-scrolled top to bottom
 *   3. built-in animated preview from data/mocks.ts
 */
export default function SiteMedia({ project, active }: { project: Project; active: boolean }) {
  const [imgOk, setImgOk] = useState(false);
  const [videoOk, setVideoOk] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoOk) return;
    if (active) v.play().catch(() => {}); else v.pause();
  }, [active, videoOk]);

  return (
    <div className={`mk-stage ${active ? '' : 'paused'}`}>
      <AutoScroll>
        <div dangerouslySetInnerHTML={{ __html: MOCKS[project.id] ?? '' }} />
      </AutoScroll>

      {project.image && (
        <AutoScroll className="as-img-layer" style={{ display: imgOk ? 'block' : 'none' }}>
          <img
            className="as-img"
            src={project.image}
            alt={`${project.name} website`}
            onLoad={() => setImgOk(true)}
            onError={() => setImgOk(false)}
          />
        </AutoScroll>
      )}

      {project.video && (
        <video
          ref={videoRef}
          className="mk-media"
          src={project.video}
          poster={project.image}
          muted
          loop
          playsInline
          preload="metadata"
          style={{ display: videoOk ? 'block' : 'none' }}
          onLoadedData={() => setVideoOk(true)}
          onError={() => setVideoOk(false)}
        />
      )}
    </div>
  );
}
