import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();
const port = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "/public")));
app.set("view engine", "ejs");

app.get("/", (req, res, next) => {
  fs.readdir("./files", (err, files) => {
    return res.render("index", { files: files });
  });
});

app.get("/file/:filename", (req, res, next) => {
  fs.readFile(
    `./files/${req.params.filename}.txt`,
    "utf-8",
    (err, description) => {
      return res.render("show", {
        filename: req.params.filename,
        description: description,
      });
    }
  );
});

app.get("/edit/:filename",(req,res,next)=>{
  fs.readFile(
    `./files/${req.params.filename}.txt`,
    "utf-8",
    (err, description) => {
      return res.render("edit", {
        filename: req.params.filename,
        description: description,
      });
    }
  );
})

app.get("/delete/:filename",(req,res,next)=>{
  
  fs.unlink(`./files/${req.params.filename}`,(err)=>{
    if(err) return next(err);
    return res.redirect("/");
  })
})

app.post("/edit/:filename",(req,res,next)=>{  
  const oldFilePath=`${req.params.filename}.txt`;
  const newFilePath=`${req.body.title.trim().toLowerCase().split(" ").join("_")}.txt`;

    fs.rename(`./files/${oldFilePath}`,`./files/${newFilePath}`,(err)=>{
    if(err) return next(err);

    fs.writeFile(`./files/${newFilePath}`,req.body.description,(err)=>{
      if(err) return next(err);
       return res.redirect(`/file/${newFilePath.split(".")[0]}`)
    })  
    
  })
})

app.post("/create", (req, res, next) => {
  const fileName = req.body.title.toLowerCase().split(" ").join("_");
  fs.writeFile(`./files/${fileName}.txt`, req.body.description, (err) => {
    if (err) console.log(`something went wrong :`, err);
  });
  return res.redirect("/");
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  return res.status(500).send(err);
});

app.listen(port, () => {
  console.log(`Server is up at port : ${port}`);
});
