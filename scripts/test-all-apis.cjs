const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

// Test various Google APIs to see which ones are enabled for this key
const endpoints = [
  { name: "Places API (New) Text Search", url: `https://places.googleapis.com/v1/places:searchText` },
  { name: "Legacy Geocoding API", url: `https://maps.googleapis.com/maps/api/geocode/json?address=Pune&key=${apiKey}` },
  { name: "Legacy Places API Nearby", url: `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=18.5204,73.8567&radius=1000&key=${apiKey}` },
  { name: "Legacy Place Details", url: `https://maps.googleapis.com/maps/api/place/details/json?place_id=ChIJbf8C1yFxdDkR3n12P4DkKt0&key=${apiKey}` }
];

async function testEndpoint(ep) {
  return new Promise(resolve => {
    if (ep.url.includes("places.googleapis.com")) {
      const req = https.request(ep.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": "places.id"
        }
      }, res => {
        let body = "";
        res.on("data", d => body += d);
        res.on("end", () => resolve({ name: ep.name, status: res.statusCode, body: body.slice(0, 150) }));
      });
      req.write(JSON.stringify({ textQuery: "gym" }));
      req.end();
    } else {
      https.get(ep.url, res => {
        let body = "";
        res.on("data", d => body += d);
        res.on("end", () => resolve({ name: ep.name, status: res.statusCode, body: body.slice(0, 150) }));
      });
    }
  });
}

(async () => {
  for (const ep of endpoints) {
    const res = await testEndpoint(ep);
    console.log(res);
  }
})();
