const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

function getPlaceDetails(placeId) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "places.googleapis.com",
      path: `/v1/places/${placeId}`,
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "id,displayName,photos"
      }
    };

    const req = https.request(options, res => {
      let body = "";
      res.on("data", d => body += d);
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on("error", reject);
    req.end();
  });
}

(async () => {
  const res = await getPlaceDetails("ChIJqY6PvwfBwjsR3C9LIRiwF6Q");
  console.log("Place Details Status:", res.status);
  console.log("Place Name:", res.data.displayName);
  console.log("Photos count:", res.data.photos?.length);
  if (res.data.photos?.length > 0) {
    console.log("First photo:", res.data.photos[0]);
  }
})();
