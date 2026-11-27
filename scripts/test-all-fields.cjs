const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

const placeId = "ChIJ2fzCmcW7j4AR2JzfXBBoh6E"; // Google GWC2
const req = https.request({
  hostname: "places.googleapis.com",
  path: `/v1/places/${placeId}`,
  method: "GET",
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey,
    "X-Goog-FieldMask": "*"
  }
}, res => {
  let body = "";
  res.on("data", d => body += d);
  res.on("end", () => {
    console.log("Status:", res.statusCode);
    const json = JSON.parse(body);
    console.log("Returned keys on *:", Object.keys(json));
  });
});
req.end();
