import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use("/uploads", express.static("server/uploads"));

const storage = multer.diskStorage({
 destination: "server/uploads/",
 filename: (req,file,cb)=>cb(null, Date.now()+"-"+file.originalname)
});

const upload = multer({ storage });

const Student = mongoose.model("Student", new mongoose.Schema({
 name:String,
 age:String,
 photo:String
}));

app.get("/api/students", async (req,res)=>{
 res.json(await Student.find());
});

app.post("/api/students", upload.single("photo"), async (req,res)=>{
 const s=new Student({
  ...req.body,
  photo:req.file?.filename
 });
 await s.save();
 res.json(s);
});

app.use(express.static(path.join(__dirname,"../client")));

app.get("*",(req,res)=>{
 res.sendFile(path.join(__dirname,"../client/index.html"));
});

mongoose.connect(process.env.MONGO_URI)
.then(()=>app.listen(process.env.PORT||10000));
