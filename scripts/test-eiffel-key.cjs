const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

const placeId = "ChIJLU7jZClu5kcR4PcOOO6p3I0"; // Eiffel Tower
const req = https.request({
  hostname: "places.googleapis.com",
  path: `/v1/places/${placeId}?key=${apiKey}`,
  method: "GET",
  headers: {
    "Content-Type": "application/json",
    "X-Goog-FieldMask": "photos"
  }
}, res => {
  let body = "";
  res.on("data", d => body += d);
  res.on("end", () => {
    console.log("Status:", res.statusCode);
    console.log("Headers:", res.headers);
    console.log("Body:", body);
  });
});
req.end();
