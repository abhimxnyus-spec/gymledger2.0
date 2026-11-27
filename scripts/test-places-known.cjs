const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

// Search for Taj Mahal to test if photos work at all on this API key
const postData = JSON.stringify({ textQuery: "Taj Mahal Agra" });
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
    console.log("Status:", res.statusCode);
    const json = JSON.parse(body);
    console.log(JSON.stringify(json, null, 2).slice(0, 500));
  });
});
req.write(postData);
req.end();
