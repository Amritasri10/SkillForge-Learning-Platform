
import cloudinary from '../config/cloudinary.js';

const uploadToCloudinary = (
  buffer,
  folder = 'technosavvys',
  resourceType = 'auto'
) => {

  return new Promise((resolve, reject) => {

    const stream =
      cloudinary.uploader.upload_stream(

        {
          folder,
          resource_type: resourceType,
          timeout: 120000,
        },

        (error, result) => {

          if (error) {

            console.log(
              '❌ CLOUDINARY ERROR =>',
              error
            );

            return reject(error);

          }

          return resolve({

            url: result.secure_url.trim(),

            publicId: result.public_id,

          });

        }
      );

    stream.end(buffer);

  });

};

export default uploadToCloudinary;

