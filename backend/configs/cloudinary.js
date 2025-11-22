import { v2 as cloudinary } from "cloudinary";

// Cấu hình Cloudinary từ biến môi trường
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// (Tùy chọn) In ra tên cloud để debug, chỉ khi ở dev
if (process.env.NODE_ENV !== "production") {
    console.log(`[cloudinary] connected to: ${cloudinary.config().cloud_name}`);
}

export default cloudinary;