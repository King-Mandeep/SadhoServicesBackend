import { authenticateNewGuest, clearVerifyEmailTokens, createGuest, createUserWithOauth, createVerifyEmailLink, findGuest, findVerificationEmailToken, generateRandomToken, getGuestByEmail, getUserWithOauthId, insertVerifyEmailtoken, linkUserWithOauth, verifyGuestEmailAndUpdate, verifyPassword } from "../services/guestAuthServices.js";
import path from "path";
import fs from "fs/promises";
import ejs from "ejs";
import { loginGuestSchema, signupGuestSchema, verifyEmailSchema } from "../validators/authValidation.js";
import { createAccessToken, createRefreshToken, createSession, findGuestById } from "../services/duolAuthServices.js";
import jwt, { decode } from 'jsonwebtoken';
// import { sendEmail } from "../lib/nodemailer.js";
import {sendEmail} from "../lib/send-email.js";
// import { $ZodCheckMimeType } from "zod/v4/core";
// import { check, email } from "zod";
import mjml2html from "mjml";
import { decodeIdToken, generateCodeVerifier, generateState } from "arctic";
import { OAUTH_EXCHANGE_EXPIRY } from "../config/constants.js";
import { google } from "../lib/oauth/google.js";
import { authenticateguest } from "../middlewares/dualBaseAuthMiddleware.js";
export const signup=async(req,res)=>{
    try{

const result=signupGuestSchema.safeParse(req.body);
// console.log(result);

if (!result.success) {
  const errors = result.error.issues.map((issue) => issue.message).join(" | ");
  return res.status(400).json({ success: false, message: errors });
}
const {name,email,password}=result.data;
const existed=await getGuestByEmail(email);
if(existed){
 return res.status(400).json({ success: false, message: "Guest Already Exist!" });

}
const guest=await createGuest({name,email,password});
console.log(guest);
return res.status(200).json({ success: true, message: "Signup Succesfull!" });

    }
    catch(err){
        console.log(err);
        return res.status(500).json({error:err, success: false, message: "Something Went Wrong!" });

        
    }
}


//login
export const login=async(req,res)=>{
    try{

const result=loginGuestSchema.safeParse(req.body);
// console.log(result);

if (!result.success) {
  const errors = result.error.issues.map((issue) => issue.message).join(" | ");
  return res.status(400).json({ success: false, message: errors });
}

const {email,password}=result.data;

const guest=await findGuest({email});
if(!guest){
   return res.status(400).json({ success: false, message: "Invalid email or password" });

}

if(!guest.password){
  res.status(501).json({message:"you have created account using social login. Please login with your social account."});
}


const isPasswordValid=await verifyPassword(password,guest.password);
 if(!isPasswordValid)return res.status(400).json({ success: false, message: "Invalid email or password" });

//   const token = jwt.sign(
//   { guestId: guest.id }, 
//   process.env.JWT_SECRET,  // store secret in .env
//   { expiresIn: "7d" }      // optional expiry
// );
  
//    res.cookie("access_token", token, {
//   httpOnly: true, // prevents JS access
//   secure: process.env.NODE_ENV === "production",// use HTTPS in prod
//    sameSite: "none",
// });
const session=await createSession(guest.id,{
    ip:req.clientIp,
    userAgent:req.headers["user-agent"],
});
const accessToken=createAccessToken({
    guestId:guest.id,
    name:guest.name,
    email:guest.email,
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


return res.status(200).json({ success: true, message: "Logged in successfully!" });


}
    catch(err){
        console.log(err);
        return res.status(500).json({error:err, success: false, message: "Somethig Went Wrong!" });

        
    }
}

export const isLoogedIn=async(req,res)=>{
    // console.log("hitted");
    
    const accessToken = req.cookies.access_token;
  const refreshToken = req.cookies.refresh_token;
// console.log(`accessToken:${accessToken},refreshToken:${refreshToken}`);

  if(!accessToken&&!refreshToken){
    return res.status(401).json({loogedIn:false});
  }
  
  try{
 if(accessToken){
const decoded=jwt.verify(accessToken, process.env.JWT_SECRET || 'secret');
// console.log(decoded);

return res.status(200).json({loogedIn:true});
  }
  if(refreshToken){
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET || 'secret');
    // console.log("Decoded refresh:", decoded);
    return res.status(200).json({loogedIn:true});
  }
  }
  catch(err){
    return res.status(401).json({loogedIn:false});
  }

}


export const resendVerificationLink=async (req,res)=>{
  try{
    // console.log("hitted");
    // console.log(req.guest);
    
if(!req.guest)return res.redirect("/");
const guest=await findGuestById(req.guest.id);
if(!guest || guest.emailVerified)return res.status(401).json({message:"already verified"});


const randomToken=generateRandomToken();

await insertVerifyEmailtoken({guestId:req.guest.id,token:randomToken});
// console.log("yhan tak");

const verifyEmailLink=await createVerifyEmailLink({
  email:req.guest.email,
  token:randomToken,
});
// console.log("yhan tk");

// 1.to get the file data of mjml 
// const mjmlTemplate=fs.readFile(path.join(import.meta.dirname,"..","email"));
const mjmlTemplate=await fs.readFile(path.join(import.meta.dirname,"..","emails","verify-email.mjml"),"utf-8");

// console.log(mjmlTemplate);
//to replace the placeholders with the actual values
const filledTemplate=ejs.render(mjmlTemplate,{code:randomToken,link:verifyEmailLink});
//convert mjml to html
const htmlOutput=mjml2html(filledTemplate).html;
sendEmail({
  to:req.guest.email,
  subject: "Verify your email",
  html:htmlOutput,
});
return res.status(200).json({message:"check your email and give the token here or go to the verification link!"});
  }
  catch(err){
    return res.status(500).json({message:err});
  }

};




export const verifyEmailToken=async(req,res)=>{
    // console.log("let's debug");
  const result=verifyEmailSchema.safeParse(req.query);
  // console.log("let's debug");
  // console.log(req.query);
  // console.log("let's debug");

  if (!result.success) {
    console.log("let's debug");
  const errors = result.error.issues.map((issue) => issue.message).join(" | ");
  // console.log("let's debug");
  return res.status(400).json({ success: false, message: errors,mainError:"Verification link invalid or expired!" });
}
// console.log("let's debug");

// 1.token- same hona 
// 2.expire check
// 3.userId find email
const data={token:req.query.token,email:req.query.email};
const token =await findVerificationEmailToken(data);
console.log("verifyEmailToken-token",token);

if(!token)res.status(401).json({message:"Verification link invalid or expired!"});

// 1.to find email- uptade the validity state
await verifyGuestEmailAndUpdate(token.email);

 clearVerifyEmailTokens(token.email).catch(console.error);
 
 return res.status(200).json({message:"email verifed!"});
}



export const  getGoogleLoginPage=async(req,res)=>{
if(req.guest){
  // return res.status(401).json({message:"allready LoggedIn!"});
  return res.redirect("http://localhost:5173");
}

//arctic things
const state=generateState();
const codeVerifier=generateCodeVerifier();

const url=google.createAuthorizationURL(state,codeVerifier,[
  "openid",//this is called scopes, here we are giving openidand profile
  "profile",//openidgives tokens if needed and profile gives user  information
  //we are telling google about the information that we require
  "email",
]);

const cookieConfig={
  httpOnly:true,
  secure:true,
  maxAge:OAUTH_EXCHANGE_EXPIRY,
  sameSite:"lax",//this is such that when google redirects to our website,cookies are miantained
};
res.cookie("google_oauth_state",state,cookieConfig);
res.cookie("google_code_verifier",codeVerifier,cookieConfig);

// res.redirect(url.toString());
// console.log(url.toString());

res.status(200).json({url:url.toString()});
};


//getGoogleLoginCallback
export const getGoogleLoginCallback=async(req,res)=>{
  console.log("let's start");
  
//google redirects with code,and state in query Params
//we will use code to find out the user
const {code,state}=req.query;
// console.log(code,state);

const {
  google_oauth_state:storedState,
  google_code_verifier:codeVerifier
}=req.cookies;

if(!code||!state||!storedState||!codeVerifier||state!=storedState){
  return res.redirect("http://localhost:5173/login");
  // res.status(501).json({message:"Couldn't login with Google because of invalid login attempt.Retry again!"}); 
}

let tokens;
try{
  //arctic will verify the code given with code verifier internally
  tokens=await google.validateAuthorizationCode(code,codeVerifier);
}catch(err){
  // res.status(501).json({message:"Could'nt login with Google because of invalid login attempt. Please try again!"});
  return res.redirect("http://localhost:5173/login");
}

// console.log("token google:",tokens);

const claims=decodeIdToken(tokens.idToken());
const {sub:googleUserId,name,email}=claims;
// console.log("its okay from here1!");
//there are few things that we should do
//Condition 1: User already exists with google's oauth linked
//Condition 2: User already exists with the same email but google's oauth isn't linked
//condition3: User doesn't exist.

 //if user is already linked then we will get the user
//  console.log(email);
 
 let user=await getUserWithOauthId({
  provider:"google",email,
 });
// console.log("its okay from here2!");

 //if user exists but user is not linked with oauth
 if(user &&!user.providerAccountId){
  await linkUserWithOauth({
    userId:user.id,
    provider:"google",
    providerAccountId:googleUserId,
  });
 }
// console.log("its okay from here3!");
//if user doesn't exist
if(!user){
  user=await createUserWithOauth({
    name,email,provider:"google",providerAccountId:googleUserId
  });
}
// console.log("its okay from here4!");
await authenticateNewGuest({req,res,user,name,email});
// console.log("its okay from here5!");

// return res.status(200).json({ success: true, message: "Logged in successfully!" });
return res.redirect("http://localhost:5173/");

};