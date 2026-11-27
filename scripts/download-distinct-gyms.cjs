const https = require("https");
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "..", "public", "assets", "gym");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

// License-checked Unsplash photos for each gym theme
const gymPhotos = {
  // Titan Fitness: Heavy powerlifting, iron plates, chalk
  "titan": [
    { name: "titan_lifting.jpg", url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1000&auto=format&fit=crop&q=80" },
    { name: "titan_cardio.jpg", url: "https://images.unsplash.com/photo-1576678927484-cc907957088c?w=700&auto=format&fit=crop&q=80" },
    { name: "titan_strength.jpg", url: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=700&auto=format&fit=crop&q=80" }
  ],
  // Alpha Strength: Calisthenics, cross-training, athletic rig
  "alpha": [
    { name: "alpha_lifting.jpg", url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1000&auto=format&fit=crop&q=80" },
    { name: "alpha_cardio.jpg", url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=700&auto=format&fit=crop&q=80" },
    { name: "alpha_strength.jpg", url: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=700&auto=format&fit=crop&q=80" }
  ],
  // FitZone Studio: Modern boutique conditioning, turf & kettlebells
  "fitzone": [
    { name: "fitzone_lifting.jpg", url: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=1000&auto=format&fit=crop&q=80" },
    { name: "fitzone_cardio.jpg", url: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=700&auto=format&fit=crop&q=80" },
    { name: "fitzone_strength.jpg", url: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=700&auto=format&fit=crop&q=80" }
  ],
  // Iron Forge: Heavy dumbbells, cable machines
  "iron": [
    { name: "iron_lifting.jpg", url: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=1000&auto=format&fit=crop&q=80" },
    { name: "iron_cardio.jpg", url: "https://images.unsplash.com/photo-1598136490941-30d885318ba6?w=700&auto=format&fit=crop&q=80" },
    { name: "iron_strength.jpg", url: "https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?w=700&auto=format&fit=crop&q=80" }
  ],
  // Summit Fit: South Extension, bright modern premium
  "summit": [
    { name: "summit_lifting.jpg", url: "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=1000&auto=format&fit=crop&q=80" },
    { name: "summit_cardio.jpg", url: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=700&auto=format&fit=crop&q=80" },
    { name: "summit_strength.jpg", url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=700&auto=format&fit=crop&q=80" }
  ]
};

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
            console.log(`Saved ${item.name} (${fs.statSync(dest).size}b)`);
            resolve();
          });
        }).on("error", reject);
        return;
      }
      res.pipe(file);
      file.on("finish", () => {
        file.close();
        console.log(`Saved ${item.name} (${fs.statSync(dest).size}b)`);
        resolve();
      });
    }).on("error", reject);
  });
}

(async () => {
  for (const group of Object.values(gymPhotos)) {
    for (const item of group) {
      await download(item);
    }
  }
  console.log("All distinct gym photos downloaded successfully!");
})();
