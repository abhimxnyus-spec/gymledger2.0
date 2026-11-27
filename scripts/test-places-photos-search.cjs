const fs = require("fs");
const https = require("https");

const devVars = fs.readFileSync(".dev.vars", "utf8");
let apiKey = "";
devVars.split("\n").forEach(line => {
  if (line.startsWith("GOOGLE_PLACES_API_KEY=")) {
    apiKey = line.split("=")[1].trim().replace(/["']/g, "");
  }
});

function searchPlaceWithPhotos(query) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ textQuery: query, maxResultCount: 3 });
    const options = {
      hostname: "places.googleapis.com",
      path: "/v1/places:searchText",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id,places.displayName,places.photos,places.photos.authorAttributions"
      }
    };

    const req = https.request(options, res => {
      let body = "";
      res.on("data", d => body += d);
      res.on("end", () => {
        resolve(JSON.parse(body));
      });
    });
    req.write(postData);
    req.end();
  });
}

(async () => {
  const data = await searchPlaceWithPhotos("Gold's Gym Pune");
  console.log("Gold Gym search places:", data.places?.length);
  if (data.places && data.places[0]) {
    console.log("First place:", data.places[0].displayName);
    console.log("Photos:", data.places[0].photos?.length);
    if (data.places[0].photos) {
      console.log("Sample photo:", data.places[0].photos[0]);
    }
  }
})();
