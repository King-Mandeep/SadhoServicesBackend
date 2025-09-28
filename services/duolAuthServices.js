import { eq } from "drizzle-orm";
import { db } from "../config/db.js"
import { guestArch, sessionTable } from "../schemas/allTable.js"
import jwt from "jsonwebtoken";
export const createSession=async(guestId,{
    ip,userAgent
})=>{
const [session]=await db.insert(sessionTable).values({guestId,ip,userAgent}).$returningId();
return session;

}

export const createAccessToken=({guestId,name,email,sessionId,emailVerified})=>{
    return jwt.sign({
        guestId,name,email,sessionId,emailVerified
    },
process.env.JWT_SECRET,{expiresIn:15*60});
};

export const createRefreshToken=(sessionId)=>{
    return jwt.sign({sessionId},process.env.JWT_SECRET,{
        expiresIn:7*24*60*60
    });
};

export const findSessionById=async(sessionId)=>{
    const [session]=await db.select().from(sessionTable).where(eq(sessionTable.id,sessionId));
    return session;
}

export const findGuestById=async(guestId)=>{
const [guest]=await db.select().from(guestArch).where(eq(guestArch.id,guestId));
return guest;
}


export const refreshTokens=async(refreshToken)=>{
try{
const decodedToken=jwt.verify(refreshToken,process.env.JWT_SECRET);
const currentSession=await findSessionById(decodedToken.sessionId);
if(!currentSession||!currentSession.valid){
    throw new Error("invalid session");
}
const guest=await findGuestById(currentSession.guestId);
if(!guest){
    throw new Error("invalid guest");
}
const guestInfo={
    id:guest.id,name:guest.name,email:guest.email,sessionId:currentSession.id,
};

const newAccessToken=createAccessToken({guestId:guest.id,name:guest.name,email:guest.email,sessionId:currentSession.id,emailVerified:guest.emailVerified});
const newRefreshToken=createRefreshToken(currentSession.id);

return {newAccessToken,newRefreshToken,guest:guestInfo};
}
catch(err){
console.log(err);
}
}


