const multer = require('multer');
const path = require('path');

// 1. Configure Storage
const storage = multer.diskStorage({
  destination(req, file, cb) {
    // Files will be saved in the 'uploads' folder in your root directory
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    // Naming convention: fieldname-timestamp.extension (e.g., profile-16234234.jpg)
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

// 2. File Type Validation (Images Only)
function checkFileType(file, cb) {
  // Allowed file extensions
  const filetypes = /jpg|jpeg|png/;
  // Check extension
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime type (e.g. image/jpeg)
  const mimetype = filetypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Images only!'));
  }
}

// 3. Initialize Multer
const upload = multer({
  storage: storage,
  limits: { fileSize: 2000000 }, // Limit file size to 2MB
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

module.exports = upload;