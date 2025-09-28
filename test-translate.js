import { translateTextService } from "./services/translationService.js";

(async () => {
  const res = await translateTextService("Hello world what is your name", "hi"); // Hindi
  console.log("Translated:", res);
})();
