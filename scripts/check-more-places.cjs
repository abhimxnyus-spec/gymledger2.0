const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

const queries = [
  "Starbucks Times Square New York",
  "Statue of Liberty New York",
  "Gym Indiranagar Bangalore",
  "Cult Gym Bangalore"
];

async function checkQuery(q) {
  return new Promise(resolve => {
    const postData = JSON.stringify({ textQuery: q, maxResultCount: 1 });
    const req = https.request({
      hostname: "places.googleapis.com",
      path: "/v1/places:searchText",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id,places.displayName,places.photos"
      }
    }, res => {
      let body = "";
      res.on("data", d => body += d);
      res.on("end", () => {
        try {
          const json = JSON.parse(body);
          const p = json.places?.[0];
          resolve({ query: q, status: res.statusCode, name: p?.displayName?.text, hasPhotos: Boolean(p?.photos?.length) });
        } catch (e) {
          resolve({ query: q, status: res.statusCode, error: e.message });
        }
      });
    });
    req.write(postData);
    req.end();
  });
}

(async () => {
  for (const q of queries) {
    const r = await checkQuery(q);
    console.log(r);
  }
})();
