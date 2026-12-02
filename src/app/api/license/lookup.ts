// Whether a `.single()` license lookup failed in the database. The license clients read a 4xx as "no license" and only
// no answer or a 5xx as "server unreachable" (their stored-answer failover), so a database failure must answer 5xx,
// not look like an unknown key (#182).

// PostgREST's code for `.single()` with no matching row: an unknown key, not a failure.
export const NO_ROWS = "PGRST116";

export const isLookupFailure = (error: { code?: string } | null): boolean => error !== null && error.code !== NO_ROWS;
