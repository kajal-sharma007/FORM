import Image from "next/image";
import type { ChapterDetails } from "@/config/studies";

export function Chapter({ chapter, doorClosed, onDoorToggle }: {
  chapter: ChapterDetails;
  doorClosed?: boolean;
  onDoorToggle?: () => void;
}) {
  return (
    <section className={`chapter chapter--${chapter.side}`} id={chapter.id} data-camera={chapter.camera} tabIndex={-1} aria-labelledby={`${chapter.id}-title`}>
      <article className={`chapter-card chapter-card--${chapter.tone}`}>
        <div className="chapter-card__head eyebrow"><span>{chapter.name}</span><span>{chapter.room}</span></div>
        <div className="chapter-card__body">
          <h2 id={`${chapter.id}-title`}>{chapter.title}</h2>
          <p>{chapter.description}</p>
        </div>
        <Image src={chapter.image} width={1536} height={1024} alt={chapter.imageAlt} sizes="(max-width: 700px) 100vw, 420px" className="chapter-card__image" />
        <div className="chapter-card__foot">
          <p className="chapter-card__caption">{chapter.detail}</p>
          {onDoorToggle && <button type="button" className="chapter-card__door" aria-pressed={doorClosed}
            onClick={onDoorToggle}>{doorClosed ? "Open entry door" : "Close entry door"}</button>}
        </div>
      </article>
    </section>
  );
}
