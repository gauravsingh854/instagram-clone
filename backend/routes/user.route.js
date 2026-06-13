import express from "express";
import { login } from "../controllers/user.controller.js";
import { logout } from "../controllers/user.controller.js";
import { getProfile } from "../controllers/user.controller.js";
import { editProfile } from "../controllers/user.controller.js";


import isAuthenticated from "../middlewares/isAuthenticated.js";
import { followOrunfollow, getSuggestedUsers, register } from "../controllers/user.controller.js";
import upload from "../middlewares/multer.js";

const router=express.Router();
router.route('/register').post(register);
router.route('/login').post(login);
router.route('/logout').get(logout);
router.route('/:id/profile').get(isAuthenticated,getProfile);

router.route('/profile/edit').post(isAuthenticated,upload.single('profilePhoto'),editProfile);
router.route('/suggested').get(isAuthenticated,getSuggestedUsers);
router.route('/followunfollow/:id').post(isAuthenticated,followOrunfollow);

export default router;






