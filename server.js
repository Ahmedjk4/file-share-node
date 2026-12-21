require("dotenv").config()
const multer = require("multer")
const mongoose = require("mongoose")
const bcrypt = require("bcrypt")
const path = require("path")
const fs = require("fs")
const File = require("./models/File")

const express = require("express")
const app = express()

const uploadDir = path.join(__dirname, "uploads")
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir)
}

app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, "views")))
app.set("view engine", "ejs")

const upload = multer({
  dest: "uploads",
  limits: { fileSize: 25 * 1024 * 1024 }
})

mongoose.connect(process.env.DATABASE_URL)

app.get("/", (req, res) => {
  res.render("index")
})

app.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).render("index", { error: "Please choose a file" })
  }

  const fileData = {
    path: req.file.path,
    originalName: req.file.originalname,
  }

  if (req.body.password != null && req.body.password !== "") {
    fileData.password = await bcrypt.hash(req.body.password, 10)
  }

  const file = await File.create(fileData)
  const baseUrl = `${req.protocol}://${req.get("host")}`
  res.render("index", { fileLink: `${baseUrl}/file/${file.id}` })
})

app.route("/file/:id").get(handleDownload).post(handleDownload)

async function handleDownload(req, res) {
  const file = await File.findById(req.params.id).catch(() => null)
  if (!file) {
    return res.status(404).send("File not found")
  }

  if (file.password != null) {
    if (req.body.password == null) {
      return res.render("password")
    }

    const ok = await bcrypt.compare(req.body.password, file.password)
    if (!ok) {
      return res.render("password", { error: true })
    }
  }

  file.downloadCount++
  await file.save()

  res.download(file.path, file.originalName)
}

app.use((err, req, res, next) => {
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).render("index", { error: "File is too big (max 25MB)" })
  }
  res.status(500).send("Something went wrong")
})

const port = process.env.PORT || 3000
app.listen(port, () => {
  console.log(`Server running on port ${port}`)
})
