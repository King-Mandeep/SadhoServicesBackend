import { and, eq, gte, lt, sql } from "drizzle-orm";
import {db} from "../config/db.js";
import { guestArch, oauthAccountsTable, verifyEmailTokensTable } from "../schemas/allTable.js";
import crypto from "crypto";
import { createAccessToken, createRefreshToken, createSession } from "./duolAuthServices.js";
import { log } from "console";
export const getGuestByEmail=async(email)=>{
const [guest]=await db.select().from(guestArch).where(eq(guestArch.email,email));

return guest;
}

// export const createGuest = async ({ name, email, password }) => {
//   const result = await db.insert(guestArch).values({ name, email, password });
//   const [guest] = await db
//     .select()
//     .from(guestArch)
//     .where(eq(guestArch.id, result.insertId));
//   return guest;
// };
export const createGuest = async ({ name, email, password }) => {
  await db.insert(guestArch).values({ name, email, password });

  // Fetch the inserted guest by unique email
  const [guest] = await db
    .select()
    .from(guestArch)
    .where(eq(guestArch.email, email));

  return guest;
};


export const findGuest=async({email})=>{
  const [guest] = await db
    .select()
    .from(guestArch)
    .where(
      eq(guestArch.email, email),
    );
    return guest;
}


export const verifyPassword=async(password,hash)=>{
  // return await argon2.verify(hash,password);
  return password===hash;
}

export const findById=async(guestId)=>{
  const [guest] = await db
    .select()
    .from(guestArch)
    .where(
      eq(guestArch.id, guestId),
    );
    return guest;
}

export const generateRandomToken=(digit=8)=>{

const min=10**(digit-1);//10000000
const max=10**digit;//100000000
return crypto.randomInt(min,max).toString();

};

export const insertVerifyEmailtoken=async({guestId,token})=>{

//transaction
  return db.transaction(async(tx)=>{
try{
await tx.delete(verifyEmailTokensTable).where(lt(verifyEmailTokensTable.expiresAt,sql`CURRENT_TIMESTAMP`));

await tx.delete(verifyEmailTokensTable).
where(eq(verifyEmailTokensTable.guestId,guestId));

  return await tx.insert(verifyEmailTokensTable).values({guestId,token});
}
catch(err){
console.log("Failed to insert verification token: ",err);
throw new Error("Unable to create verification token");
}
  }

)

};

// export const createVerifyEmailLink=async({email,token})=>{
//   const uriEncodedEmail=encodeURIComponent(email);
//   return `${process.env.FRONTEND_URL}/verify-email-token?token=${token}&email=${uriEncodedEmail}`;
// };

export const createVerifyEmailLink=async({email,token})=>{
const url=new URL(`${process.env.FRONTEND_URL}/verify-email-token`);

url.searchParams.append('token',token);
url.searchParams.append('email',email);

return url.toString();
};



export const findVerificationEmailToken=async({token,email})=>{
const tokenData=await db.select({
  guestId:verifyEmailTokensTable.guestId,
  token:verifyEmailTokensTable.token,
  expiresAt:verifyEmailTokensTable.expiresAt,
}).from(verifyEmailTokensTable).where(and(
 eq(verifyEmailTokensTable.token,token),gte(verifyEmailTokensTable.expiresAt,sql`CURRENT_TIMESTAMP`)
)
);
if(!tokenData.length){
  return null;
}

const {guestId}=tokenData[0];

const guestData=await db.select({guestId:guestArch.id,
  email:guestArch.email,
}).from(guestArch).where(eq(guestArch.id,guestId));



if(!guestData.length){
  return null;
}
// console.log("guestData:",guestData);
// console.log("hiiiiiii");

return {
  guestId:guestData[0].guestId,
  email:guestData[0].email,
  token:token,
};

};



export const verifyGuestEmailAndUpdate=async(email)=>{
  return db.update(guestArch).set({emailVerified:true}).where(eq(guestArch.email,email));
};

export const  clearVerifyEmailTokens=async(email)=>{
const [guest]=await db.select().from(guestArch).where(eq(guestArch.email,email));

return await db.delete(verifyEmailTokensTable).where(eq(verifyEmailTokensTable.guestId,guest.id));
};



export async function getUserWithOauthId({email,provider}){
  const [user]=await db.select({
    id:guestArch.id,
    name:guestArch.name,
    email:guestArch.email,
    emailVerified:guestArch.emailVerified,
    providerAccountId:oauthAccountsTable.providerAccountId,
    provider:oauthAccountsTable.provider,
  })
  .from(guestArch)
    .leftJoin(
      oauthAccountsTable,
      and(
        eq(oauthAccountsTable.provider, provider),
        eq(oauthAccountsTable.guestId, guestArch.id)
      )
    )
    .where(eq(guestArch.email, email)); // ✅ now after join

  console.log("usergiving:", user);
  return user ?? null;
}

export const linkUserWithOauth=async({
  userId,provider,providerAccountId
})=>{
  await db.insert(oauthAccountsTable).values({
    guestId:userId,
    provider,
    providerAccountId,
  });
};


export async function createUserWithOauth({
  name,email,provider,providerAccountId,
}){
  const user=await db.transaction(async(trx)=>{
    const [user]=await trx
    .insert(guestArch)
    .values({
      email,
      name,
      //password:"",
      emailVerified:true,//we know that google's email are valid
    }).$returningId();

    await trx.insert(oauthAccountsTable).values({
      provider,
      providerAccountId,
      guestId:user.id,
    });

    return {
      id:user.id,
      name,
      email,
      emailVerified:true,
      provider,
      providerAccountId,
    };
  });
  return user;
}


export const authenticateNewGuest=async({req,res,user,name,email})=>{
    const guest=user;
   const session=await createSession(guest.id,{
    ip:req.clientIp,
    userAgent:req.headers["user-agent"],
});
const accessToken=createAccessToken({
    guestId:guest.id,
    name:name,
    email:email,
    sessionId:session.id,
   emailVerified:guest.emailVerified,
});
const refreshToken=createRefreshToken(session.id);

const baseConfig={httpOnly:true,secure:true};

res.cookie("access_token",accessToken,{
    ...baseConfig,
    maxAge:15*60*1000
});
res.cookie("refresh_token",refreshToken,{
    ...baseConfig,
    maxAge:7*24*60*60*1000
});

}