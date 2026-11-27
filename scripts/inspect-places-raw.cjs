const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

const postData = JSON.stringify({ textQuery: "gym in Connaught Place New Delhi" });
const req = https.request({
  hostname: "places.googleapis.com",
  path: "/v1/places:searchText",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": apiKey,
    "X-Goog-FieldMask": "*"
  }
}, res => {
  let body = "";
  res.on("data", d => body += d);
  res.on("end", () => {
    try {
      const json = JSON.parse(body);
      console.log("Status:", res.statusCode);
      if (json.places && json.places[0]) {
        console.log("Place keys:", Object.keys(json.places[0]));
        console.log("Display Name:", json.places[0].displayName);
        console.log("Has photos:", Boolean(json.places[0].photos));
        if (json.places[0].photos) {
          console.log("Photos count:", json.places[0].photos.length);
          console.log("Photo 0:", JSON.places[0].photos[0]);
        }
      } else {
        console.log("Response:", body);
      }
    } catch (e) {
      console.error(e);
    }
  });
});
req.write(postData);
req.end();
