import {v2 as cloudinary} from "cloudinary"
import fs from "fs"


cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null
        //upload the file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        })
        // file has been uploaded successfull
        //console.log("file is uploaded on cloudinary ", response.url);
        fs.unlinkSync(localFilePath)
        return response;

    } catch (error) {
        // Remove the locally saved temporary file as the upload operation failed
        try { fs.unlinkSync(localFilePath); } catch (e) { /* ignore */ }
        console.error("Cloudinary upload failed:", error?.message || error);
        return null;
    }
}



export {uploadOnCloudinary}

// Delete a resource from Cloudinary by its public_id. Return true if deleted, false otherwise.
const deleteFromCloudinary = async (publicId, resourceType = "auto") => {
    try {
        if (!publicId) return false;
        const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
        // Cloudinary returns { result: 'ok' } if deletion succeeded
        return result?.result === "ok";
    } catch (err) {
        // log & swallow — controller can act if deletion fails, but we don't want to throw from helper
        console.error("Cloudinary delete failed", err?.message || err);
        return false;
    }
};

export { deleteFromCloudinary };