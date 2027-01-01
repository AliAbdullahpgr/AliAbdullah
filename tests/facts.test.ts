// Run with: pnpm test:facts
import assert from "node:assert/strict";
import test from "node:test";
import { queryFacts } from "../src/server/facts";

const rows = async (sql: string) => {
  const result = await queryFacts(sql);
  assert.ok("rows" in result, JSON.stringify(result));
  return result.rows;
};

const REFUSED: Record<string, string> = {
  "a write": "DELETE FROM projects",
  "a write behind WITH": "WITH x AS (SELECT 1) DELETE FROM projects",
  "a second statement": "SELECT 1; DROP TABLE projects",
  "the system tables": "SELECT sql FROM sqlite_master",
  "the account table": "SELECT email FROM user",
  "endless recursion":
    "WITH RECURSIVE t(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM t) SELECT n FROM t",
  "a setting": "PRAGMA table_info(projects)",
  "a setting as a table": "SELECT * FROM pragma_table_info('projects')",
  "a file": "SELECT load_extension('x')",
  "a huge value": "SELECT zeroblob(1000000000)",
  "too many tables":
    "SELECT 1 FROM articles a, articles b, projects c, projects d, jobs e",
};

for (const [what, sql] of Object.entries(REFUSED))
  void test(`refuses ${what}`, async () => {
    assert.ok("error" in (await queryFacts(sql)));
  });

void test("still has every project after the attempts above", async () => {
  const [row] = await rows("SELECT COUNT(*) AS n FROM projects WHERE size = 'main'");
  assert.equal(row?.n, 11);
});

void test("keeps RAF-SP links hidden in chat facts", async () => {
  const [row] = await rows(
    "SELECT context, live_url, repo_url FROM projects WHERE slug = 'raf-sp-platform'",
  );
  assert.equal(row?.context, "Volunteer work for MNSUAM.");
  assert.equal(row?.live_url, null);
  assert.equal(row?.repo_url, null);
});

void test("joins, filters and adds up", async () => {
  const python = await rows(
    "SELECT p.title FROM projects p JOIN project_technologies t ON t.project_slug = p.slug WHERE t.technology LIKE '%python%'",
  );
  assert.deepEqual(python, [{ title: "SPHEREx Drift" }]);
  const [solved] = await rows("SELECT SUM(total) AS n FROM problems_solved");
  assert.ok(Number(solved?.n) >= 384);
});

void test("cuts long answers instead of sending everything", async () => {
  const result = await queryFacts("SELECT a.details, b.details AS other FROM projects a, projects b");
  assert.ok("rows" in result && result.cut);
  assert.ok(JSON.stringify(result.rows).length < 10_000);
});
