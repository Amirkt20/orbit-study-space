/* Compact UTC rollups cover whole days. Only the two partial edge days need individual spans.
 * A date range is half-open so boundaries cannot count twice across consecutive periods. */
const DAY_MS = 86400000;
function recordTotals(query, record, actor, stamp) {
  const days = new Map();
  for (const [a, b] of record.spans) {
    for (let d = Math.floor(a / DAY_MS) * DAY_MS; d < b; d += DAY_MS) {
      days.set(d, (days.get(d) || 0) + Math.min(b, d + DAY_MS) - Math.max(a, d));
    }
  }
  return query(
    `INSERT INTO focus_days (day_ms,actor,ms)
    SELECT json_extract(j.value,'$[0]'),p.id,json_extract(j.value,'$[1]')
    FROM profiles AS p, json_each(?) AS j WHERE p.id=? AND p.stamp=?
    ON CONFLICT(day_ms,actor) DO UPDATE SET ms=ms+excluded.ms`,
    JSON.stringify([...days.entries()]),
    actor,
    stamp
  );
}
async function ranking(query, from, to, page = 0) {
  const firstWhole = Math.ceil(from / DAY_MS) * DAY_MS,
    lastWhole = Math.floor(to / DAY_MS) * DAY_MS;
  const firstDay = Math.floor(from / DAY_MS) * DAY_MS,
    lastDay = Math.floor((to - 1) / DAY_MS) * DAY_MS;
  const result = await query(
    `WITH
    edges AS (
      SELECT day_ms,actor,ms FROM focus_days
        WHERE day_ms IN (?,?) AND (day_ms<? OR day_ms>=?)
    ),
    windows AS (
      SELECT actor,ms FROM focus_days WHERE day_ms>=? AND day_ms<?
      UNION ALL
      SELECT e.actor, SUM(MAX(0, MIN(json_extract(segment.value,'$[1]'),?,e.day_ms+86400000)
                                -MAX(json_extract(segment.value,'$[0]'),?,e.day_ms)))
      FROM edges AS e JOIN sessions AS s ON s.actor=e.actor AND s.ended>e.day_ms AND s.started<e.day_ms+86400000
        JOIN json_each(s.detail,'$.spans') AS segment
      GROUP BY e.actor
    ), totals AS (SELECT actor,SUM(ms) AS dur FROM windows GROUP BY actor HAVING SUM(ms)>0)
    SELECT p.username AS name,t.dur,RANK() OVER (ORDER BY t.dur DESC) AS position
    FROM totals AS t JOIN profiles AS p ON p.id=t.actor
    ORDER BY t.dur DESC,p.handle ASC LIMIT 26 OFFSET ?`,
    firstDay,
    lastDay,
    firstWhole,
    lastWhole,
    firstWhole,
    lastWhole,
    to,
    from,
    page * 25
  ).all();
  return { rows: result.results.slice(0, 25), more: result.results.length > 25 };
}
