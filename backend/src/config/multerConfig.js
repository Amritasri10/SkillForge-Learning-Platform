
import multer from 'multer';

// ======================================
// STORAGE
// ======================================

const storage = multer.memoryStorage();


// ======================================
// FILE FILTER
// ======================================

const fileFilter = (req, file, cb) => {

  const allowed = [

    // IMAGES
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',

    // VIDEOS
    'video/mp4',
    'video/webm',
    'video/quicktime',

    // PDF
    'application/pdf',

    // DOC
    'application/msword',

    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',

    // PPT
    'application/vnd.ms-powerpoint',

    'application/vnd.openxmlformats-officedocument.presentationml.presentation',

  ];

  if (allowed.includes(file.mimetype)) {

    cb(null, true);

  } else {

    console.log(
      '❌ BLOCKED FILE TYPE =>',
      file.mimetype
    );

    cb(
      new Error('File type not allowed'),
      false
    );

  }

};


// ======================================
// MULTER
// ======================================

const upload = multer({

  storage,

  fileFilter,

  limits: {

    // 200 MB
    fileSize:
      200 * 1024 * 1024,

  },

});

export default upload;
