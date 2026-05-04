import fs from "fs";

(async () => {
    try {
      let r = await fetch("http://localhost:5000/api/products");
      let data = await r.json();
      let products = data.products || data;
      const target = products.find(p => p.category?.name === "Electronic") || products[5]; 
      
      const res = await fetch("http://localhost:5000/api/products/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ activity: [target._id] })
      });
  
      const recsObj = await res.json();
      const mapped = recsObj.map(d => ({ name: d.name, cat: d.category?.name, score: d.score || 'none' }));
      fs.writeFileSync("recs3.json", JSON.stringify({target: target.name, recs: mapped}, null, 2));
    } catch(e) {
      console.log(e);
    }
  })();
