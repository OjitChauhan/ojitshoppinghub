import fs from "fs";

(async () => {
  try {
    const res = await fetch("http://localhost:5000/api/products/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activity: ["6900bc9676e7515e04cae0b1"] }) // Hardcoded ID for shirt
    });
    const data = await res.json();
    fs.writeFileSync("recs-debug.json", JSON.stringify(data.map(d => d.name), null, 2));
    console.log("Wrote recommendations to recs-debug.json");
  } catch (e) {
    console.error("Fetch error:", e);
  }
})();
