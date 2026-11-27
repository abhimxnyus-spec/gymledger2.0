const https = require("https");
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "..", "public", "assets", "gym");
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const items = [
  {
    name: "lifting.jpg",
    url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&auto=format&fit=crop&q=80"
  },
  {
    name: "cardio.jpg",
    url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop&q=80"
  },
  {
    name: "strength.jpg",
    url: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80"
  }
];

function download(item) {
  return new Promise((resolve, reject) => {
    const dest = path.join(dir, item.name);
    const file = fs.createWriteStream(dest);
    https.get(item.url, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, redirectRes => {
          redirectRes.pipe(file);
          file.on("finish", () => {
            file.close();
            console.log(`Downloaded ${item.name} via redirect (${fs.statSync(dest).size} bytes)`);
            resolve();
          });
        }).on("error", reject);
        return;
      }
      res.pipe(file);
      file.on("finish", () => {
        file.close();
        console.log(`Downloaded ${item.name} (${fs.statSync(dest).size} bytes)`);
        resolve();
      });
    }).on("error", reject);
  });
}

(async () => {
  for (const item of items) {
    await download(item);
  }
  console.log("All gym images saved successfully!");
})();
