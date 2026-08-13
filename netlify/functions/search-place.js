const cache = new Map();
let lastRequest = 0;
let requestQueue = Promise.resolve();
const CACHE_TTL = 60 * 60 * 1000;

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function queryNominatim(query) {
  const cached = cache.get(query);
  if (cached && Date.now() - cached.createdAt < CACHE_TTL) return cached.data;

  const run = requestQueue.then(async () => {
    const delay = Math.max(0, 1100 - (Date.now() - lastRequest));
    if (delay) await wait(delay);
    lastRequest = Date.now();

    const params = new URLSearchParams({ q: query, format: "jsonv2", limit: "5", addressdetails: "1", "accept-language": "ko,en" });
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { "User-Agent": "DistanceLink-Netlify-App/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Nominatim returned ${response.status}`);
    const places = await response.json();
    const data = places.map((place) => ({
      id: place.place_id,
      lat: Number(place.lat),
      lon: Number(place.lon),
      shortName: place.name || place.display_name.split(",")[0],
      displayName: place.display_name,
    }));
    cache.set(query, { createdAt: Date.now(), data });
    return data;
  });

  requestQueue = run.catch(() => {});
  return run;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") return { statusCode: 405, body: JSON.stringify({ error: "GET 요청만 지원합니다." }) };
  const query = event.queryStringParameters?.q?.trim();
  if (!query || query.length < 2 || query.length > 200) {
    return { statusCode: 400, headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ error: "검색어는 2자 이상 200자 이하로 입력해 주세요." }) };
  }

  try {
    const data = await queryNominatim(query.toLocaleLowerCase("ko-KR"));
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      body: JSON.stringify(data),
    };
  } catch (error) {
    console.error("Place search failed", error);
    return { statusCode: 502, headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ error: "장소 검색 서비스에 연결할 수 없습니다." }) };
  }
};
