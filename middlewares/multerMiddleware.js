import multer from "multer";

// store file in memory (buffer) instead of local /uploads
const storage = multer.memoryStorage();

export const upload = multer({ storage });


// import multer from "multer";
// //set up multer to store files in /uploads folder
// const storage = multer.diskStorage({
//     destination:(req,file,cb)=>{
//         cb(null,'uploads');
//     },
//     filename:(req,file,cb)=>{
//         const suffix=Date.now();
//         cb(null,suffix+'-'+file.originalname);
//     }
// })
// export const upload=multer({storage});