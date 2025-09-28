import { eq } from "drizzle-orm";
import { db } from "../config/db.js";
import { guestArch, imageLinksArch } from "../schemas/allTable.js";

 const giveGuestHistory=async(id)=>{
const History= await db.select().from(imageLinksArch).where(eq(imageLinksArch.guestId,id));
// console.log(History);

return History;
}
export default giveGuestHistory;

