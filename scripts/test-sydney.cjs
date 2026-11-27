const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

const placeId = "ChIJN1t_tDeuEmsRUsoyG83frY4"; // Sydney Opera House from Google docs

async function testMask(mask) {
  return new Promise(resolve => {
    const req = https.request({
      hostname: "places.googleapis.com",
      path: `/v1/places/${placeId}`,
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": mask
      }
    }, res => {
      let body = "";
      res.on("data", d => body += d);
      res.on("end", () => resolve({ mask, status: res.statusCode, body }));
    });
    req.end();
  });
}

(async () => {
  console.log(await testMask("photos,displayName"));
  console.log(await testMask("places.photos,places.displayName"));
})();
