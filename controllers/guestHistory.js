import { success } from "zod";
import giveGuestHistory from "../services/giveGuestHistory.js";
import { totalImgCount } from "../services/allExtraServices.js";
import { findById } from "../services/guestAuthServices.js";
import { deleteUrlById } from "../services/imageLinksSavings.js";

export const guestHistory=async(req,res)=>{
    // console.log("hitted");
    
    try{
const userId=req.guest.id;
// console.log(userId);

const guestHistory=await giveGuestHistory(userId);
if(guestHistory.length==0){
    return res.status(200).json({message:"guest has no history.",guestHistory});
}
// console.log(guestHistory);
return res.status(200).json({message:"Fetched History!",guestHistory});
    }
    catch(err){
        console.log(err);
        return res.status(500).json({error:err, success: false, message: "Somethig Went Wrong!" });
    }
}

export const guestDetails=async(req,res)=>{
    try{
        console.log("newhitted");
const id=req.guest.id;
// console.log(id);

const guest=await findById(id);
if(!guest){
    return res.status(401).json({message:"guest not found!"});
}
// console.log(guest);

const guestDetails={
    name:guest.name,
    email:guest.email,
    emailVerified:guest.emailVerified,
    memberSince:guest.createdAt,
}
// console.log(guestDetails);
// console.log(id);


const totalImg=await totalImgCount(id);
// console.log(totalImg);
guestDetails.imgCount=totalImg;
return res.status(200).json({guestDetails:guestDetails});

    }
    catch(err){
        console.log(err);
        return res.status(500).json({error:err,success:false,message:"something Went Wrong!"});
        
    }
}


export const guestDeleteHistorySingle = async (req, res) => {
  try {
    const imageLinkId = req.query.id;
    const guestId = req.guest?.id;

    const deleted = await deleteUrlById(imageLinkId, guestId);

    if (!deleted || deleted.length === 0) {
      return res.status(404).json({ message: "No record found to delete" });
    }

    return res.status(200).json({ message: "Deleted!" });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ error: err.message, success: false, message: "Something went wrong!" });
  }
};