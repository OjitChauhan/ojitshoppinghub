import natural from "natural";

const TfIdf = natural.TfIdf;
const tfidf = new TfIdf();

tfidf.addDocument('this document is about node.');
tfidf.addDocument('this document is about ruby.');
tfidf.addDocument('this document is about ruby and node.');
tfidf.addDocument('this document is about node. it has node examples');

const targetContent = "node examples";

// Method 1: tfidfs returns array? No, tfidfs needs a callback, but in natural it says it CAN return an array in some versions?
try {
  const scores = [];
  tfidf.tfidfs(targetContent, function(i, measure) {
      scores.push({ i, measure });
  });
  console.log("Returned scores from callback:", scores);

  const directScores = tfidf.tfidfs(targetContent);
  console.log("Returned scores direct:", directScores);
} catch (e) {
  console.error("Error:", e);
}
