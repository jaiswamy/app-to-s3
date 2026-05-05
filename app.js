const express = require("express");
const multer = require("multer");
const fs = require("fs");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

const app = express();
const upload = multer({ dest: "uploads/" });

const s3 = new S3Client({ region: "ap-south-1" });

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.post("/upload", upload.single("cv"), async (req, res) => {
  try {
    const file = req.file;
    const fileContent = fs.readFileSync(file.path);

    const params = {
      Bucket: "jai-devops-site-backup",
      Key: `cv/${Date.now()}-${file.originalname}`,
      Body: fileContent,
      ContentType: file.mimetype
    };

    await s3.send(new PutObjectCommand(params));

    fs.unlinkSync(file.path);

    res.send("CV uploaded successfully 🚀");

  } catch (err) {
    console.error(err);
    res.send("Upload failed ❌");
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));
