(async () => {
  try {
    const res = await fetch("http://localhost:5000/api/products/recommendations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activity: ["6900bc9676e7515e04cae0b1"] })
    });
    if (!res.ok) {
      console.log("Error status:", res.status);
      console.log(await res.text());
      return;
    }
    const data = await res.json();
    console.log("Number of recommendations:", data.length);
    if (data.length > 0) {
      console.log("First recommendation:", data[0].name, "| Score:", data[0].score || "No score field");
    }
    console.log("All Names:", data.map(d => d.name));
  } catch (e) {
    console.error("Fetch error:", e);
  }
})();
