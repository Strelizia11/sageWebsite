import Link from "next/link";
import { ArrowRight, ArrowUpRight, Megaphone } from "lucide-react";
import { settings, list, homepage, rows, peopleByIds } from "@/lib/data";
import { Card, Markdown, SectionTitle } from "@/components/ui";
import {
  committees,
  formatManilaDate,
  formatTime,
  positions,
} from "@/lib/domain";
import { SealOrbit } from "@/components/seal-orbit";
import { PenRule } from "@/components/pen-rule";
import { HeroEntrance } from "@/components/hero-entrance";

// Where each part of the site lives, in words already used on those pages.
const guide = [
  [
    "/examinations",
    "Examinations",
    "Schedules, venues, and everything you need to know before examination day.",
  ],
  [
    "/results",
    "Results",
    "Official result announcements and downloadable files, in one place.",
  ],
  [
    "/news",
    "News and announcements",
    "Stories, official announcements, and updates from our community.",
  ],
  [
    "/activities",
    "Activities",
    "Upcoming and past activities organized by UDD-SAGE.",
  ],
  [
    "/members",
    "Member directory",
    "Published profiles of current and past members.",
  ],
  ["/about", "About UDD-SAGE", "Background, mission, vision and objectives."],
] as const;

export default async function Home() {
  const [
    s,
    news,
    nextExams,
    results,
    events,
    featured,
    announcements,
    terms,
    assignments,
  ] = await Promise.all([
    settings(),
    list("posts"),
    homepage("examination"),
    list("results"),
    list("activities", { period: "upcoming" }),
    homepage("featured"),
    homepage("announcements"),
    rows("academic_terms"),
    rows("officer_assignments"),
  ]);
  const exam = nextExams[0];
  const result = results.items[0];
  const activity = events.items[0];
  const announcement = announcements[0];
  const stories = (featured.length ? featured : news.items).slice(0, 3);
  const examHref = exam ? `/examinations/${exam.slug}` : "/examinations";
  // The current term's President and Executive Vice President (positions 1 and 2).
  const term = terms.find((t) => t.is_current);
  const seats = term
    ? [1, 2].flatMap((position) => {
        const id = assignments.find(
          (a) => a.term_id === term.id && a.position_id === position,
        )?.person_id;
        return id ? [{ title: positions[position - 1], id: String(id) }] : [];
      })
    : [];
  const people = await peopleByIds(seats.map((seat) => seat.id));
  const leaders = seats.flatMap((seat) => {
    const person = people.find((p) => String(p.id) === seat.id);
    return person ? [{ ...seat, person }] : [];
  });
  const usefulLinks = String(s.quick_links || "")
    .split("\n")
    .map((line) => line.split("|").map((x) => x.trim()))
    .filter(([label, url]) => label && /^https?:\/\//.test(url || ""));
  return (
    <>
      {announcement && (
        <Link className="announcement-bar" href={`/news/${announcement.slug}`}>
          <span className="wrap">
            <Megaphone size={18} aria-hidden="true" />
            <span>
              <strong>Announcement:</strong> {announcement.title}
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </span>
        </Link>
      )}
      <section
        className="home-hero"
        aria-labelledby="home-title"
        suppressHydrationWarning
      >
        <HeroEntrance />
        <div className="wrap home-hero-grid">
          <div className="home-seal">
            <SealOrbit>
              <img
                src={
                  s.logo_id ? `/api/media/${s.logo_id}` : "/udd-sage-logo.png"
                }
                alt="Universidad de Dagupan Scholars’ Association for Greater Excellence official seal"
                width={280}
                height={280}
              />
            </SealOrbit>
          </div>
          <h1 id="home-title">Scholars’ Association for Greater Excellence</h1>
          <p className="hero-university">Universidad de Dagupan</p>
          <p className="hero-brand">Scholars today. Leaders for tomorrow.</p>
          <PenRule />
          <p className="hero-intro">
            {String(
              s.introduction ||
                "A community brought together by scholarship, leadership, and the pursuit of greater excellence.",
            )}
          </p>
          <div className="home-actions">
            <Link className="button gold-button" href={examHref}>
              {exam ? "View exam details" : "See exam schedules"}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="hero-secondary" href="/about">
              About UDD-SAGE <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <Link className="status-tile tile-exam" href={examHref}>
            <span className="status-label">Next examination</span>
            <strong className="status-value">
              {exam ? exam.title : "No examination scheduled yet"}
            </strong>
            {exam?.starts_at && (
              <span className="status-meta">
                <time dateTime={exam.starts_at}>
                  {formatManilaDate(exam.starts_at)},{" "}
                  {formatTime(exam.starts_at)} PHT
                </time>
                {exam.venue ? ` · ${String(exam.venue)}` : null}
              </span>
            )}
            <ArrowUpRight className="status-arrow" size={18} aria-hidden="true" />
          </Link>
          <Link
            className="status-tile tile-results"
            href={result ? `/results/${result.slug}` : "/results"}
          >
            <span className="status-label">Latest results</span>
            <strong className="status-value">
              {result ? result.title : "No results published yet"}
            </strong>
            {result?.published_at && (
              <span className="status-meta">
                Published{" "}
                <time dateTime={result.published_at}>
                  {formatManilaDate(result.published_at)}
                </time>
              </span>
            )}
            <ArrowUpRight className="status-arrow" size={18} aria-hidden="true" />
          </Link>
          <Link
            className="status-tile tile-activity"
            href={activity ? `/activities/${activity.slug}` : "/activities"}
          >
            <span className="status-label">Next activity</span>
            <strong className="status-value">
              {activity ? activity.title : "No upcoming activities"}
            </strong>
            {activity?.starts_at && (
              <span className="status-meta">
                <time dateTime={activity.starts_at}>
                  {formatManilaDate(activity.starts_at)}
                </time>
                {activity.venue ? ` · ${String(activity.venue)}` : null}
              </span>
            )}
            <ArrowUpRight className="status-arrow" size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
      {stories.length > 0 && (
        <section className="wrap home-section">
          <SectionTitle
            title="News and announcements"
            href="/news"
            more="All news"
          />
          <div className="cards">
            {stories.map((x) => (
              <Card key={x.id} item={x} section="news" />
            ))}
          </div>
        </section>
      )}
      {events.items.length > 0 && (
        <section className="wrap home-section">
          <SectionTitle
            title="Upcoming activities"
            href="/activities"
            more="All activities"
          />
          <div className="cards">
            {events.items.slice(0, 3).map((x) => (
              <Card key={x.id} item={x} section="activities" />
            ))}
          </div>
        </section>
      )}
      {s.mission || s.vision ? (
        <section className="wrap home-section">
          <SectionTitle
            title="Mission and vision"
            href="/about"
            more="About UDD-SAGE"
          />
          <div className="mission-grid">
            {s.mission ? (
              <div>
                <h3>Mission</h3>
                <Markdown text={s.mission} />
              </div>
            ) : null}
            {s.vision ? (
              <div>
                <h3>Vision</h3>
                <Markdown text={s.vision} />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
      <section className="wrap home-section leadership">
        <div className="leadership-intro">
          <h2>Officers and committees</h2>
          <p>
            Meet the core officers and the four committees that bring SAGE
            together.
          </p>
          <Link className="button" href="/officers">
            Meet the officers <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="leadership-detail">
          {term && leaders.length > 0 && (
            <div>
              <h3>{term.name}</h3>
              <ul className="leaders">
                {leaders.map(({ title, person }) => (
                  <li key={title}>
                    {person.photo_id ? (
                      <img
                        src={`/api/media/${person.photo_id}`}
                        alt=""
                        width={56}
                        height={56}
                        loading="lazy"
                      />
                    ) : (
                      <span className="leader-initial" aria-hidden="true">
                        {String(person.name || "").charAt(0)}
                      </span>
                    )}
                    <span>
                      <strong>{person.name}</strong>
                      <span>{title}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3>Committees</h3>
            <ul className="committee-list">
              {committees.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="wrap home-section">
        <SectionTitle title="On this site" />
        <ul className="site-guide">
          {guide.map(([href, title, text]) => (
            <li key={href}>
              <Link href={href}>
                <strong>{title}</strong>
                <span>{text}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {usefulLinks.length > 0 && (
        <section className="wrap home-section">
          <SectionTitle title="Useful links" />
          <div className="link-grid">
            {usefulLinks.map(([label, url], i) => (
              <a key={i} href={url} rel="noopener noreferrer">
                {label}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
