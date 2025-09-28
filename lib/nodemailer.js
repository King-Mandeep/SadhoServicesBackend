import nodemailer from "nodemailer";

const testAccount=await nodemailer.createTestAccount();
// Create a test account or replace with real credentials.
const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: "lori35@ethereal.email",
    pass: "5uZ2xfUW8TACAS66tG",
  },
});





export const sendEmail = async ({to,subject,html})=>{
  const info=await transporter.sendMail({
    from:`'SADHO SERVICES'<${testAccount.user}>`,
    to,
    subject,
    html,
   }) ;
   const testEmailURL=nodemailer.getTestMessageUrl(info);
   console.log("verify Email: ",testEmailURL);
};


