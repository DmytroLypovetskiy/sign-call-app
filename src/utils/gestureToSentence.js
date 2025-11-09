export function gestureToSentence(gestures) {
  if (!gestures || gestures.length === 0) return "";

  const phrase = [];

  for (let g of gestures) {
    switch (g) {
      case "hello":
        phrase.push("Hello");
        break;
      case "you":
        phrase.push("you");
        break;
      case "me":
        phrase.push("me");
        break;
      case "thank_you":
        phrase.push("thank you");
        break;
      case "yes":
        phrase.push("yes");
        break;
      case "no":
        phrase.push("no");
        break;
      case "thumbs_up":
        phrase.push("good");
        break;
      case "victory":
        phrase.push("victory");
        break;
      default:
        break;
    }
  }

  // simple formatting
  let sentence = phrase.join(" ");
  sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  return sentence.trim() ? sentence + "." : "";
}
