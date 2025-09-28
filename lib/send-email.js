import { Resend } from "resend";

const resend=new Resend("re_GPC4Pdyw_HMNBTUMwqh4UfoM5MLUAGZzU");

export const sendEmail = async ({to,subject,html})=>{
    try{
 const {data,error}=await resend.emails.send({
    from:"Website <website@resend.dev>",
    to:[to],
    subject,
    html,
  });

  if(error){
    return console.error({error});
  }
  else{
    console.log(data);
  }
    }
 
  catch(err){
    console.error(error);
    
  }
};