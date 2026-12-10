import { list, rows, type Params } from "@/lib/data";
import { Heading, Empty, Pagination } from "@/components/ui";
import { positions, committees } from "@/lib/domain";
export const metadata = { title: "Member Directory" };
export default async function Members({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const p = await searchParams;
  const [data, assignments, memberships, terms] = await Promise.all([
    list("people", p),
    rows("officer_assignments"),
    rows("committee_memberships"),
    rows("academic_terms"),
  ]);
  const current = terms.find((t) => t.is_current);
  return (
    <>
      <Heading
        eyebrow="OUR COMMUNITY"
        title="The Scholars of SAGE"
        description="Many talents. Shared aspirations. Meet the people who make our community."
      />
      <section className="wrap section">
        <form className="filters">
          <label className="search-label">
            Name
            <input name="q" defaultValue={p.q} placeholder="Find a scholar…" />
          </label>
          <label>
            Department
            <input name="department" defaultValue={p.department} />
          </label>
          <label>
            Year / Batch
            <input name="batch" defaultValue={p.batch} />
          </label>
          <label>
            Committee
            <select name="committee" defaultValue={p.committee}>
              <option value="">All Committees</option>
              {committees.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Directory
            <select name="archive" defaultValue={p.archive || "false"}>
              <option value="false">Current Members</option>
              <option value="true">Archive</option>
            </select>
          </label>
          <button className="button">Search</button>
        </form>
        {data.items.length ? (
          <div className="people-grid">
            {data.items.map((p) => (
              <div key={p.id} className="person-card">
                {p.photo_id ? (
                  <img
                    src={`/api/media/${p.photo_id}`}
                    alt={p.name || "Member"}
                  />
                ) : (
                  <div className="avatar-placeholder">{p.name?.charAt(0)}</div>
                )}
                <h3>{p.name}</h3>
                <p>{String(p.department || "")}</p>
                <small>{String(p.batch || "")}</small>
                {assignments
                  .filter(
                    (a) => a.person_id === p.id && a.term_id === current?.id,
                  )
                  .map((a) => (
                    <p key={a.id}>
                      <span className="pill">
                        {positions.find((x) => x.id === a.position_id)?.name}
                      </span>
                    </p>
                  ))}
                {memberships
                  .filter(
                    (m) => m.person_id === p.id && m.term_id === current?.id,
                  )
                  .map((m) => (
                    <p key={m.id}>
                      <span className="pill">
                        {committees.find((c) => c.id === m.committee_id)?.name}
                        {m.role === "co_head" && " · Assistant Head"}
                      </span>
                    </p>
                  ))}
                <p>{String(p.bio || "")}</p>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="Meet Our Community Soon"
            text="Published member profiles will appear in this directory."
          />
        )}
        <Pagination {...data} params={p} />
      </section>
    </>
  );
}
