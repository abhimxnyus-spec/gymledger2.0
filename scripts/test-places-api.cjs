const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

console.log("Found API Key length:", apiKey.length);

const placeId = "ChIJ11j5pL-RyzsR9Y54eXn8a9g";
const url = `https://places.googleapis.com/v1/places/${placeId}?fields=photos&key=${apiKey}`;

https.get(url, { headers: { "Content-Type": "application/json" } }, res => {
  let body = "";
  res.on("data", d => body += d);
  res.on("end", () => {
    console.log("Status:", res.statusCode);
    console.log("Headers:", res.headers);
    console.log("Body:", body);
  });
}).on("error", err => console.error("Error:", err));
