interface Group {
  dimensions: { date: string; requestPath: string };
  count: number;
  sum: { visits: number };
}
export interface AnalyticsEnv {
  INLAY_ANALYTICS_READ?: string;
}

export async function traffic(env: AnalyticsEnv, now: Date) {
  const from = new Date(now.getTime() - 29 * 86400000)
    .toISOString()
    .slice(0, 10);
  const to = now.toISOString().slice(0, 10);
  const query = `query {
    viewer { accounts(filter:{accountTag:"8294df7b2cc0a26511c5fc8330608380"}) {
      rumPageloadEventsAdaptiveGroups(limit:5000,filter:{
        date_geq:"${from}", date_leq:"${to}", requestHost:"inlay.lol",
        siteTag:"a08b386a79e342dbaddb2c61defcccd1", bot:0
      }) { count sum { visits } dimensions { date requestPath } }
    }}
  }`;
  try {
    if (!env.INLAY_ANALYTICS_READ) throw Error();
    const response = await fetch(
      "https://api.cloudflare.com/client/v4/graphql",
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: "Bearer " + env.INLAY_ANALYTICS_READ,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      },
    );
    if (!response.ok) throw Error();
    const json = await response.json();
    if (json.errors?.length) throw Error();
    const groups: Group[] =
      json.data.viewer.accounts[0].rumPageloadEventsAdaptiveGroups;
    if (!Array.isArray(groups) || groups.length >= 5000) throw Error();
    const rows = groups.map(({ dimensions, count, sum }) => {
      if (!Number.isFinite(count) || !Number.isFinite(sum.visits))
        throw Error();
      return {
        day: dimensions.date,
        path: dimensions.requestPath.split(/[?#]/, 1)[0],
        views: count,
        visits: sum.visits,
      };
    });
    return { rows };
  } catch {
    return null;
  }
}
