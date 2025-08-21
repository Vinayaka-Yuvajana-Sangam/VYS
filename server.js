const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 8080;

// ====== CONFIG ====== //
const ADMIN_PASSWORD = "admin123"; // Change this!
const UPLOADS_DIR = path.join(__dirname, "public/uploads");

// Ensure uploads folder exists
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Middleware
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Multer config (single definition)
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// ====== DONATIONS ====== //
app.post("/donate", (req, res) => {
    console.log("Donation received:", req.body);
    res.send('<h1>✅ Thank you for your donation!</h1><a href="/">Go back</a>');
});

// ====== GALLERY ====== //

// Upload photo
app.post("/upload", upload.single("photo"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: "No file uploaded" });
    }
    res.json({
        success: true,
        message: "Photo uploaded successfully!",
        url: `/uploads/${req.file.filename}`
    });
});

// Get all photos
app.get("/photos", (req, res) => {
    fs.readdir(UPLOADS_DIR, (err, files) => {
        if (err) return res.status(500).json({ error: "Failed to load photos" });
        const urls = files.map(file => `/uploads/${file}`);
        res.json(urls);
    });
});

// Delete photo (admin only)
app.delete("/photos/:filename", (req, res) => {
    const { password } = req.body;
    if (password !== ADMIN_PASSWORD) {
        return res.status(403).json({ success: false, message: "Unauthorized: Invalid password" });
    }

    const filePath = path.join(UPLOADS_DIR, req.params.filename);
    fs.unlink(filePath, (err) => {
        if (err) return res.status(500).json({ success: false, message: "Failed to delete photo" });
        res.json({ success: true, message: "Photo deleted successfully" });
    });
});

// ====== START SERVER ====== //
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
