const fs = require('fs');

try {
  let content = fs.readFileSync('README.md', 'utf16le');
  
  // Replace references
  content = content.replace(/HuXn WebDev|HuXn/gi, "Ojit Chauhan, Kuldeep Saini, Rangoli Saini and Rachit");
  
  // Also replace Author tags if specific format
  content = content.replace(/### Author\s*\n\s*:bust_in_silhouette:\s*\*\*.*?\*\*/, "### Authors\n\n:bust_in_silhouette: **Ojit Chauhan, Kuldeep Saini, Rangoli Saini and Rachit**");

  fs.writeFileSync('README.md', content, 'utf8'); // Convert to UTF8 while we're at it
  console.log('Updated README.md');
} catch (e) {
  console.log("Error:", e.message);
}
