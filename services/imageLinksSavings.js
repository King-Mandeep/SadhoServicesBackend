// import { db } from "../config/db.js";
// import { imageLinksArch } from "../schemas/allTable.js";

// export const saveLinkFirst = async ({ guestId, url, targetLang }) => {
//   const [inserted] = await db
//     .insert(imageLinksArch)
//     .values({ guestId, url, targetLang })
//     .returning({ id: imageLinksArch.id }); // return id of inserted row


//   return inserted.id;
// };




import { and, eq } from "drizzle-orm";
import { db } from "../config/db.js";
import { imageLinksArch } from "../schemas/allTable.js";

export const saveLinkFirst = async ({ guestId, url, targetLang }) => {
  const [result] = await db.insert(imageLinksArch).values({
    guestId,
    url,
    targetLang,
  });

  console.log("Insert result:", result); // should show insertId
  return result.insertId; // <-- use result.insertId, not result.insertId on the array
};

export const saveLinkSecond = async ({ extractedText, translatedText, recordId }) => {
  const result = await db
    .update(imageLinksArch)
    .set({
      ocrText: extractedText,        // ✅ must use schema field
      translatedText: translatedText // ✅ must use schema field
    })
    .where(eq(imageLinksArch.id, recordId));

  console.log("Update result:", result);
};


export const deleteUrlById = async (id, guestId) => {
  if (!id || !guestId) {
    throw new Error("Missing id or guestId");
  }

  const result = await db
    .delete(imageLinksArch)
    .where(and(eq(imageLinksArch.id, id), eq(imageLinksArch.guestId, guestId)));

  return result; // check rows affected in controller
};