const multer = require('multer');
const AppError = require('../utils/AppError');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
}).single('file');

module.exports = function uploadCsv(req, res, next) {
  upload(req, res, error => {
    if (error?.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError(413, 'Choose a CSV smaller than 5 MB.'));
    }
    if (error || !req.file?.originalname.toLowerCase().endsWith('.csv')) {
      return next(new AppError(400, 'Upload one .csv file in the file field.'));
    }
    next();
  });
};
