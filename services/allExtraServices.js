import { eq, sql } from "drizzle-orm";
import { db } from "../config/db.js";
import { imageLinksArch } from "../schemas/allTable.js";

export const totalImgCount=async(guestId)=>{
    try{
        // console.log(guestId);
        
const [row]=await db
                      .select({
        totalImg: sql`COUNT(${imageLinksArch.id})`.as("totalImg"),
      })
      .from(imageLinksArch)
      .where(eq(imageLinksArch.guestId, guestId));return row?.totalImg || 0;
    }
    catch(err){
        console.log(err);
        return 0;
        
    }
}