// import express from "express";
// import upload from "../../middleware/multer_middleware.js";
// import db from "../../config/db.js";

// const router = express.Router();

// router.post("/upload", upload.single("file"), async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ error: "No file was uploaded." });
//     }

//     // 1. Extract Local Client Details
//     const originalName = req.file.originalname; // e.g., "vacation.png"
//     const mimeType = req.file.mimetype; // e.g., "image/png"
//     const sizeInBytes = req.file.size; // File size in bytes

//     // 2. Extract Cloudinary Details
//     const cloudinaryUrl = req.file.path; // The HTTPS delivery URL
//     const publicId = req.file.filename; // The Cloudinary asset ID (needed for deletion)

//     // 3. Optional: Format the size for readability
//     const sizeInKB = (sizeInBytes / 1024).toFixed(2) + " KB";

//     // Send details back or save them to your database
//     const uploadInDB = await db.fileupload.create({
//       filename: originalName,
//       fileUrl: cloudinaryUrl,
//       fileSize: sizeInBytes,
//       uploadedby: req.user.id,
//       WorkspaceId: req.body.workspaceId,
//     });
//     res.status(200).json({
//       success: true,
//       message:
//         "File uploaded directly to Cloudinary via Multer storage engine!",
//       details: {
//         name: originalName,
//         type: mimeType,
//         size: sizeInKB,
//         rawBytes: sizeInBytes,
//         url: cloudinaryUrl,
//         publicId: publicId,
//       },
//     });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// export default router;

import express from "express";
import upload from "../../middleware/multer_middleware.js";
import db from "../../config/db.js";
import { protect } from "../../middleware/auth_middleware.js";

const router = express.Router();

router.post("/upload", protect, upload.array("files"), async (req, res) => {
  console.log("UserId :", req.user);
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        error: "No files were uploaded.",
      });
    }

    const { workspaceId } = req.body;

    if (!workspaceId) {
      return res.status(400).json({
        error: "Workspace ID is required.",
      });
    }

    const uploadedFiles = [];

    for (const file of req.files) {
      const { originalname, mimetype, size, path, filename } = file;

      const uploadInDB = await db.fileUpload.create({
        data: {
          fileName: originalname,
          fileUrl: path,
          fileSize: size,
          uploadedBy: req.user.id, // Assuming req.user is set by auth middleware
          workspaceId,
        },
      });

      uploadedFiles.push(uploadInDB);
    }

    return res.status(200).json({
      success: true,

      message: "Files uploaded successfully",

      files: uploadedFiles,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: error.message,
    });
  }
});

router.get("/uploads", protect, async (req, res) => {
  try {
    const workspaceId = req.query.workspaceId;
    if (!workspaceId) {
      return res.status(400).json({
        error: "Workspace ID is required.",
      });
    }

    const uploads = await db.fileUpload.findMany({
      where: {
        workspaceId: workspaceId,
      },
    });
    return res.status(200).json({
      success: true,
      uploads: uploads,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: error.message,
    });
  }
});

export default router;
