require("dotenv").config();
const ImageKit = require("imagekit");

const imagekit = new ImageKit({
  publicKey: process.env.PUBLIC_KEY,
  privateKey: process.env.PRIVATE_KEY,
  urlEndpoint: process.env.ENDPOINT_URL,
});

async function upload(file, fileName) {
  try {
    const result = await imagekit.upload({
      file: file.buffer.toString("base64"), // Multer ke memory buffer ko base64 string me convert kiya
      fileName: fileName || `${Date.now()}-${file.originalname}`, // Agar file name pass nahi kiya toh auto generate ho jayega
      folder: "/property",
    });

    return result;
  } catch (error) {
    console.error("ImageKit Upload Error:", error);
    throw error;
  }
}

module.exports = upload;