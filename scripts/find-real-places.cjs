const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

function searchPlace(query) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      textQuery: query
    });

    const options = {
      hostname: "places.googleapis.com",
      path: "/v1/places:searchText",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.photos"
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
    req.write(postData);
    req.end();
  });
}

(async () => {
  console.log("Searching for Titan Fitness Banjara Hills...");
  const titan = await searchPlace("Titan Fitness Club Banjara Hills Hyderabad");
  console.log("Titan Search Result:", JSON.stringify(titan, null, 2));

  console.log("\nSearching for Alpha Strength Koregaon Park...");
  const alpha = await searchPlace("gym Koregaon Park Pune");
  console.log("Alpha/Gym Search Result:", JSON.stringify(alpha, null, 2));
})();
