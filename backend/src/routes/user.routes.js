import { Router } from "express";

import { registerUser } from "../controllers/user.controller.js";

import { loginUser,logoutUser,updateEmail,getAllUsers, updateAccountDetails } from "../controllers/user.controller.js";


import { upload } from "../middleware/multer.middleware.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUser
);


//login user
router.route("/login").post(loginUser);


//logout user
router.route("/logout").post(verifyJWT, logoutUser);


// Update email (protected)
router.route("/update-email").put(verifyJWT, updateEmail);


// Get All Users
router.route("/all").get(verifyJWT, getAllUsers);


// Update Account Details
router.route("/update-account").patch(verifyJWT, updateAccountDetails);

export default router;
