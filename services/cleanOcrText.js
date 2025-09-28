function cleanOCRText(text) {
  return text
    .replace(/\bIZ\b/g, "In")                 // Fix "IZ" → "In"
    .replace(/\b1\b/g, "I")                   // Fix "1" → "I"
    .replace(/-\s*\n/g, "")                   // Remove hyphen + linebreak splits
    .replace(/\s{2,}/g, " ")                  // Collapse multiple spaces
    .replace(/\n+/g, " ")                     // Merge broken lines
    .replace(/([a-z])([A-Z])/g, "$1 $2")      // Split words jammed together
    .replace(/\s’/g, "’")                     // Fix spaces before apostrophes
    .replace(/‘\s/g, "‘")                     // Fix spaces after opening quotes
    .replace(/\n/g," ")
    .trim();
}
export default cleanOCRText;