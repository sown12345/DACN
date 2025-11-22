import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../configs/cloudinary.js";

// Thư mục lưu ảnh mặc định trên Cloudinary
const folder = process.env.CLOUDINARY_FOLDER || "dacn/uploads";

// Cấu hình storage cho multer
const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => ({
        folder,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        public_id: undefined, // Cloudinary tự sinh tên
        transformation: [{ quality: "auto" }],
    }),
});

// Bộ lọc file – chỉ chấp nhận ảnh
function fileFilter(_req, file, cb) {
    const ok = ["image/png", "image/jpeg", "image/webp"].includes(file.mimetype);
    cb(ok ? null : new Error("Chỉ cho phép upload ảnh PNG/JPEG/WEBP"), ok);
}

// Tạo instance upload
const uploadCloud = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // tối đa 5MB/ảnh
});

export default uploadCloud;
