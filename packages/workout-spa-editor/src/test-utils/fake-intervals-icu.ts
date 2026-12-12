/**
 * A fake intervals.icu API, answering `fetch` the way the official API is
 * documented to: `POST /api/v1/athlete/0/events` creates a calendar event
 * for the athlete whose key signs the request (HTTP Basic, user `API_KEY`).
 * It accepts one synthetic key; any other key gets a 401. `failWith` makes
 * every request answer that status, `unreachable` makes `fetch` reject as a
 * dropped connection does. No request ever leaves the test.
 */
type FakeIntervalsRequest = {
  url: string;
  method: string;
  authorization: string | null;
  body: Record<string, unknown>;
};

export type FakeIntervalsIcu = {
  fetch: typeof fetch;
  requests: FakeIntervalsRequest[];
};

export const FAKE_INTERVALS_KEY = "synthetic-test-key-0000";

type Options = { failWith?: number; unreachable?: boolean };

const basicFor = (key: string) => `Basic ${btoa(`API_KEY:${key}`)}`;

export const createFakeIntervalsIcu = (
  options: Options = {}
): FakeIntervalsIcu => {
  const requests: FakeIntervalsRequest[] = [];
  let nextId = 1000;
  const fakeFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    if (options.unreachable) throw new TypeError("Failed to fetch");
    const headers = new Headers(init?.headers);
    const authorization = headers.get("Authorization");
    requests.push({
      url: String(input),
      method: init?.method ?? "GET",
      authorization,
      body: JSON.parse(String(init?.body ?? "{}")),
    });
    if (options.failWith) return new Response("", { status: options.failWith });
    if (authorization !== basicFor(FAKE_INTERVALS_KEY)) {
      return new Response("", { status: 401 });
    }
    return Response.json({ id: nextId++ }, { status: 200 });
  };
  return { fetch: fakeFetch as typeof fetch, requests };
};
