const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

const placeId = "ChIJbf8C1yFxdDkR3n12P4DkKt0";
const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=photos,name&key=${apiKey}`;

https.get(url, res => {
  let body = "";
  res.on("data", d => body += d);
  res.on("end", () => {
    console.log("Legacy API Status:", res.statusCode);
    const json = JSON.parse(body);
    console.log("Legacy Status Field:", json.status);
    console.log("Error message:", json.error_message);
    if (json.result && json.result.photos) {
      console.log("Photos found in legacy:", json.result.photos.length);
      console.log(json.result.photos[0]);
    }
  });
});
