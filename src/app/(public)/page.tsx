import Link from "next/link";
import { ArrowRight, ArrowUpRight, Megaphone } from "lucide-react";
import type { ReactNode } from "react";
import { settings, list, homepage, rows, peopleByIds } from "@/lib/data";
import { Markdown } from "@/components/ui";
import {
  committees,
  formatManilaDate,
  formatTime,
  positions,
  type Row,
} from "@/lib/domain";
import { PenJourney } from "@/components/pen-journey";
import { InkMark, InkStar } from "@/components/ink-mark";

// One part of a date in Manila time, for the activity date blocks.
const manila = (iso: string, part: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", ...part }).format(
    new Date(iso),
  );
const postMeta = (post: Row) =>
  `${formatManilaDate(post.published_at)} · ${post.type === "announcement" ? "Announcement" : "News"}`;

// Each section opens where the ink line reaches it.
function StationHead({
  id,
  title,
  kicker,
  children,
}: {
  id: string;
  title: string;
  kicker?: string;
  children?: ReactNode;
}) {
  return (
    <div className="station-head">
      <InkMark />
      {kicker && <p className="eyebrow">{kicker}</p>}
      <h2 id={id}>{title}</h2>
      {children}
    </div>
  );
}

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
  const [lead, ...moreStories] = (featured.length ? featured : news.items).slice(0, 4);
  const examHref = exam ? `/examinations/${exam.slug}` : "/examinations";
  // The current term's President and Executive Vice President (the first two positions).
  const term = terms.find((t) => t.is_current);
  const seats = term
    ? positions.slice(0, 2).flatMap(({ id: position, name: title }) => {
        const id = assignments.find(
          (a) => a.term_id === term.id && a.position_id === position,
        )?.person_id;
        return id ? [{ title, id: String(id) }] : [];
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
      <PenJourney />

      <section className="home-glance" aria-label="At a glance">
        <div className="wrap">
          <div className="station-head">
            <span className="ink-bridge" aria-hidden="true" />
            <InkStar />
            <p className="home-intro">
              {String(
                s.introduction ||
                  "A community brought together by scholarship, leadership, and the pursuit of greater excellence.",
              )}
            </p>
          </div>
          <div className="glance">
            <Link className="glance-tile tile-exam" href={examHref}>
              <span className="eyebrow">Next Examination</span>
              <strong>{exam ? exam.title : "No examination scheduled yet"}</strong>
              {exam?.starts_at && (
                <span className="glance-meta">
                  <time dateTime={exam.starts_at}>
                    {formatManilaDate(exam.starts_at)}, {formatTime(exam.starts_at)} PHT
                  </time>
                  {exam.venue ? ` · ${String(exam.venue)}` : null}
                </span>
              )}
            </Link>
            <Link
              className="glance-tile tile-results"
              href={result ? `/results/${result.slug}` : "/results"}
            >
              <span className="eyebrow">Latest Results</span>
              <strong>{result ? result.title : "No results published yet"}</strong>
              {result?.published_at && (
                <span className="glance-meta">
                  Published{" "}
                  <time dateTime={result.published_at}>
                    {formatManilaDate(result.published_at)}
                  </time>
                </span>
              )}
            </Link>
            <Link
              className="glance-tile tile-activity"
              href={activity ? `/activities/${activity.slug}` : "/activities"}
            >
              <span className="eyebrow">Next Activity</span>
              <strong>{activity ? activity.title : "No upcoming activities"}</strong>
              {activity?.starts_at && (
                <span className="glance-meta">
                  <time dateTime={activity.starts_at}>
                    {formatManilaDate(activity.starts_at)}
                  </time>
                  {activity.venue ? ` · ${String(activity.venue)}` : null}
                </span>
              )}
            </Link>
          </div>
        </div>
      </section>

      {lead && (
        <section className="home-station" aria-labelledby="news-title">
          <div className="wrap">
            <StationHead id="news-title" title="News">
              <Link className="text-link" href="/news">
                All News <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </StationHead>
            <div className="news-layout">
              <Link className="news-feature" href={`/news/${lead.slug}`}>
                {lead.cover_id ? (
                  <img
                    src={`/api/media/${lead.cover_id}`}
                    alt=""
                    width={1280}
                    height={720}
                  />
                ) : null}
                <p className="news-meta">{postMeta(lead)}</p>
                <h3>{lead.title}</h3>
              </Link>
              {moreStories.length > 0 && (
                <ul className="news-list">
                  {moreStories.map((post) => (
                    <li key={post.id}>
                      <Link href={`/news/${post.slug}`}>
                        <p className="news-meta">{postMeta(post)}</p>
                        <h3>{post.title}</h3>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {s.mission ? (
        <section className="home-mission" aria-labelledby="mission-title">
          <div className="wrap">
            <InkMark />
            <p className="eyebrow" id="mission-title">
              Our Mission
            </p>
            <Markdown text={s.mission} />
            <Link className="text-link" href="/about">
              Read Our Mission and Vision <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : null}

      {events.items.length > 0 && (
        <section className="home-station" aria-labelledby="activities-title">
          <div className="wrap">
            <StationHead id="activities-title" title="Upcoming Activities">
              <Link className="text-link" href="/activities">
                All Activities <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </StationHead>
            <ul className="activity-rows">
              {events.items.slice(0, 3).map((x) => (
                <li key={x.id}>
                  <Link className="activity-row" href={`/activities/${x.slug}`}>
                    {x.starts_at ? (
                      <time className="activity-date" dateTime={x.starts_at}>
                        {manila(x.starts_at, { day: "2-digit" })}{" "}
                        <span>{manila(x.starts_at, { month: "short" })}</span>
                      </time>
                    ) : (
                      <span className="activity-date" />
                    )}
                    <span className="activity-text">
                      <strong>{x.title}</strong>
                      <span>
                        {[x.venue && String(x.venue), x.starts_at && formatTime(x.starts_at)]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                    <ArrowUpRight size={22} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="home-station" aria-labelledby="leaders-title">
        <div className="wrap">
          <StationHead
            id="leaders-title"
            title="Officers and Committees"
            kicker={term && leaders.length > 0 ? String(term.name) : undefined}
          >
            <p className="station-intro">
              Meet the core officers and the four committees that bring SAGE together.
            </p>
            <Link className="button" href="/officers">
              Meet the Officers <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </StationHead>
          {leaders.length > 0 && (
            <div className="leader-cards">
              {leaders.map(({ title, person }) => (
                <article className="leader-card" key={title}>
                  <div className="leader-photo">
                    {person.photo_id ? (
                      <img
                        src={`/api/media/${person.photo_id}`}
                        alt=""
                        width={640}
                        height={640}
                        loading="lazy"
                      />
                    ) : (
                      <span aria-hidden="true">
                        {String(person.name || "").charAt(0)}
                      </span>
                    )}
                  </div>
                  {person.message ? (
                    <figure className="leader-body leader-quote">
                      <span aria-hidden="true">“</span>
                      <blockquote>{String(person.message)}</blockquote>
                      <figcaption>
                        <strong>{person.name}</strong>
                        <span>{title}</span>
                      </figcaption>
                    </figure>
                  ) : (
                    <div className="leader-body">
                      <p className="eyebrow">{title}</p>
                      <h3>{person.name}</h3>
                      {person.bio ? <p>{String(person.bio)}</p> : null}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
          <div className="committee-block">
            <p className="eyebrow">Committees</p>
            <ul className="committee-list">
              {committees.map(({ name }) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {usefulLinks.length > 0 && (
        <section className="home-station" aria-labelledby="links-title">
          <div className="wrap">
            <StationHead id="links-title" title="Useful Links" />
            <div className="link-grid">
              {usefulLinks.map(([label, url], i) => (
                <a key={i} href={url} rel="noopener noreferrer">
                  {label}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="ink-end">
        <InkMark size={36} />
      </div>
    </>
  );
}
