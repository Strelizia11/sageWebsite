import { it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { loadPage } from "../../src/lib/domain";
// Answers like PostgREST: right after the last row it returns no rows, and once
// the offset passes the row count it refuses with PGRST103 and no count.
function people(total: number, failure?: object) {
  const offsets: number[] = [];
  const db = createClient("https://test.supabase.co", "test-public-key", {
    global: {
      fetch: async (input) => {
        const url = new URL(String(input));
        const offset = Number(url.searchParams.get("offset"));
        const limit = Number(url.searchParams.get("limit"));
        offsets.push(offset);
        if (failure) return Response.json(failure, { status: 500 });
        if (offset > total)
          return Response.json(
            {
              code: "PGRST103",
              details: `An offset of ${offset} was requested, but there are only ${total} rows.`,
              hint: null,
              message: "Requested range not satisfiable",
            },
            { status: 416 },
          );
        const ids = span(offset, Math.min(offset + limit, total));
        const rows = ids.length ? `${offset}-${offset + ids.length - 1}` : "*";
        return Response.json(
          ids.map((id) => ({ id })),
          { headers: { "Content-Range": `${rows}/${total}` } },
        );
      },
    },
  });
  const query = () =>
    db.from("people").select("*", { count: "exact" }).order("name");
  return { query, offsets };
}
const span = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => from + i);
const ids = (rows: { id: number }[] | null) => rows?.map((r) => r.id);

it("loads a page that exists with one request", async () => {
  const { query, offsets } = people(44);
  const result = await loadPage(query(), 2);
  expect(result).toMatchObject({ page: 2, count: 44, error: null });
  expect(ids(result.data)).toEqual(span(12, 24));
  expect(offsets).toEqual([12]);
});
it("shows the last page once the offset passes the row count", async () => {
  const { query, offsets } = people(44);
  const result = await loadPage(query(), 5);
  expect(result).toMatchObject({ page: 4, count: 44, error: null });
  expect(ids(result.data)).toEqual(span(36, 44));
  expect(offsets).toEqual([48, 0, 36]);
});
it("shows the last page instead of an empty page right after a full one", async () => {
  const { query, offsets } = people(12);
  const result = await loadPage(query(), 2);
  expect(result).toMatchObject({ page: 1, count: 12, error: null });
  expect(ids(result.data)).toEqual(span(0, 12));
  expect(offsets).toEqual([12, 0]);
});
it("lands on page 1 of an empty list", async () => {
  const { query } = people(0);
  expect(await loadPage(query(), 3)).toMatchObject({
    page: 1,
    count: 0,
    data: [],
    error: null,
  });
});
it("passes any other database error through untouched", async () => {
  const failure = { code: "42501", message: "permission denied" };
  const { query, offsets } = people(44, failure);
  const result = await loadPage(query(), 5);
  expect(result.error).toMatchObject(failure);
  expect(offsets).toEqual([48]);
});
