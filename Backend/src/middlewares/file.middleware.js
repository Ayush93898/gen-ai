const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 3 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    const extension = file.originalname.toLowerCase().split(".").pop();
    const allowedMimeTypes = {
      pdf: ["application/pdf", "application/octet-stream"],
      docx: [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/octet-stream",
      ],
    };
    const isSupportedType =
      allowedMimeTypes[extension]?.includes(file.mimetype) ?? false;

    if (!isSupportedType) {
      const error = new Error("Only PDF or DOCX resumes are supported");
      error.status = 400;
      return callback(error);
    }

    return callback(null, true);
  },
});

module.exports = upload