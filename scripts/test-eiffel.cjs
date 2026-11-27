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
  path: `/v1/places/${placeId}`,
  method: "GET",
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey,
    "X-Goog-FieldMask": "id,displayName,photos"
  }
}, res => {
  let body = "";
  res.on("data", d => body += d);
  res.on("end", () => {
    console.log("Status:", res.statusCode);
    const json = JSON.parse(body);
    console.log("Display Name:", json.displayName);
    console.log("Photos array:", json.photos ? json.photos.length : "None");
    if (json.photos) {
      console.log("First photo:", json.photos[0]);
    }
  });
});
req.end();
