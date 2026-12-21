const express = require("express");
const multer = require("multer");
const fs = require("fs");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

const app = express();
const upload = multer({ dest: "uploads/" });

const s3 = new S3Client({ region: "ap-south-1" }); // make sure this matches your bucket's region

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.post("/upload", upload.single("cv"), async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).send("No file uploaded ❌");
  }

  try {
    const fileContent = fs.readFileSync(file.path);

    const params = {
      Bucket: "jai-devops-site-backup", // change if needed
      Key: `cv/${Date.now()}-${file.originalname}`,
      Body: fileContent,
      ContentType: file.mimetype
    };

    await s3.send(new PutObjectCommand(params));

    res.send("CV uploaded successfully 🚀");
  } catch (err) {
    console.error(err);
    res.status(500).send("Upload failed ❌");
  } finally {
    if (file && file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));
