import { User } from "../model/user.model.js"
import { Post } from "../model/post.model.js";
import bcrypt from "bcryptjs"
import jwt from 'jsonwebtoken'
import getDataUri from "../utils/datauri.js"
import cloudinary from "../utils/cloudinary.js"



// export const register = async (req, res) => {
//     try {
//         const { username, email, password } = req.body
//         if (!username || !email || !password) {
//             return res.status(401).json({
//                 message: "Something is missing, please check",
//                 success: false,
//             })
//         }
//         const user = await User.findOne({ email });
//         if (user) {
//             return res.status(401).json({
//                 message: "Try different email",
//                 success: false,
//             })
//         };
//         const hashedPassword = await bcrypt.hash(password, 10);

//         await User.create({
//             username,
//             email,
//             password: hashedPassword

//         })
//         return res.status(201).json({
//             message: "Acoount created successfully",
//             success: true,
//         })
//     } catch (error) {
//         console.log(error)
//     }
// }
export const register = async (req, res) => {
    try {
        console.log("register api called");

        const { username, email, password } = req.body;

        console.log(username, email, password);

        if (!username || !email || !password) {
            return res.status(401).json({
                message: "Something is missing, please check",
                success: false,
            });
        }

        console.log("checking existing user");

        const existingUser = await User.findOne({ email });

        console.log("after db check");

        if (existingUser) {
            return res.status(401).json({
                message: "Try different email",
                success: false,
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        console.log("password hashed");

        await User.create({
            username,
            email,
            password: hashedPassword
        });

        console.log("user created");

        return res.status(201).json({
            message: "Account created successfully",
            success: true,
        });

    } catch (error) {
        console.log(error);
    }
};
export const login = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(401).json({
                message: "Something is missing, please check again",
                success: false,
            })
        }
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                message: "incorrect email ",
                success: false,
            })

        } const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(401).json({
                message: "incorrect  password",
                success: false,
            })
        }
        const token = await jwt.sign({ userId: user._id }, process.env.SECRET_KEY, { expiresIn: '1d' })

        //populate each post if in the post array
        const populatePosts = await Promise.all(
    user.posts.map(async (postId) => {
        const post = await Post.findById(postId);

        if (!post) return null;

        if (post.author.equals(user._id)) {
            return post;
        }

        return null;
    })
);
        user = {                                                     //data show on frontend except password rest everything
            _id: user._id,
            username: user.username,
            email: user.email,
            profilePicture: user.profilePicture,
            bio: user.bio,
            followers: user.followers,
            following: user.following,
            post: populatePosts

        }
        return res.cookie('token', token, { httpOnly: true, sameSite: 'lax',secure:'false', maxAge:  24 * 60 * 60 * 1000 }).json({
            message: `welcome back ${user.username}`,
            success: true,
            user
        })
    } catch (error) {
        console.log(error);
    }
}
export const logout = async (req, res) => {
    try {
        return res.cookie("token", "", { maxAge: 0 }).json({
            message: 'Logged out successfully',
            success: true
        })

    } catch (error) {
        console.log(error)
    }
}
export const getProfile = async (req, res) => {
    try {
        const userId = req.params.id;
        let user = await User.findById(userId).populate({path:'posts',createdAt:-1}).populate('bookmarks')
        return res.status(200).json({
            user,
            success: true
        })

    } catch (error) {
        console.log(error)
    }
}




// export const editProfile = async (req, res) => {
//     try {
//         const userId = req.id;
//         const { bio, gender } = req.body;
//         const profilePicture = req.file;
//         let cloudResponse
//         if (profilePicture) {
//             const fileUri = getDataUri(profilePicture);
//             cloudResponse = await cloudinary.uploader.upload(fileUri.content)
//         }
//         const user = await User.findById(userId)
//         if (!user) {
//             return res.status(404).json({
//                 message: 'User not found',
//                 success: false
//             })
//         }
//         if (bio) user.bio = bio
//         if (gender) user.gender = gender;
//         if (profilePicture) user.profilePicture = cloudResponse.secure_url;
//         await user.save()

//         return res.status(200).json({
//             message: 'profile updated successfully',
//             success: true,
//             user
//         })

//     } catch (error) {
//         console.log(error)
//     }
// }
export const editProfile = async (req, res) => {
    try {
        console.log("edit profile api called");

        const userId = req.id;
        console.log("userId:", userId);

        const { bio, gender } = req.body;
        console.log(bio, gender);

        const profilePicture = req.file;
        console.log("profilePicture:", profilePicture);

        let cloudResponse;

        if (profilePicture) {
            console.log("inside profile picture");

            const fileUri = getDataUri(profilePicture);

            console.log("before cloudinary upload");

            cloudResponse = await cloudinary.uploader.upload(fileUri.content);

            console.log("after cloudinary upload");
        }

        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found',
                success: false
            });
        }

        if (bio) user.bio = bio;
        if (gender) user.gender = gender;

        if (profilePicture) {
            user.profilePicture = cloudResponse.secure_url;
        }

        await user.save();

        return res.status(200).json({
            message: 'profile updated successfully',
            success: true,
            user
        });

    } catch (error) {
        console.log(error);
    }
}

export const getSuggestedUsers = async (req, res) => {
    try {
        const suggestedUsers = await User.find({ _id: { $ne: req.id } }).select("-password");
        if (!suggestedUsers) {
            return res.status(400).json({
                message: "currently do not have any user"
            })
        }
        return res.status(200).json({
            success: true,
            users: suggestedUsers
        })

    } catch (error) {
        console.log(error)
    }
}
export const followOrunfollow = async (req, res) => {
    try {
        const followKrneWala = req.id;
        const jiskoFollowKrunga = req.params.id;
        if (followKrneWala === jiskoFollowKrunga) {
            return res.status(400).json({
                message: "you cant not follow/ unfollow yourself",
                success: false
            })
        }
        const user = await User.findById(followKrneWala);
        const targetUser = await User.findById(jiskoFollowKrunga);
        if (!user || !targetUser) {
            return res.status(404).json({
                message: "user not found",
                success: false
            })
        }
        //now mai check krunga ki kya ki follow krna hai ya unfollow krna hai
        const isFollowing = user.following.includes(jiskoFollowKrunga);
        if (isFollowing) {
            //unfollow krna hai
            await Promise.all([
                User.updateOne({ _id: followKrneWala }, { $pull: { following: jiskoFollowKrunga } }),
                User.updateOne({ _id: jiskoFollowKrunga }, { $pull: { followers: followKrneWala } })
            ])
            return res.status(200).json({
                message: "unfollowed successfully",
                success: true
            })
        }
        else {
            //follow krna hai
            await Promise.all([                     //ek sath dono user ke document update krne hai isliye promise.all use krre hai
                User.updateOne({ _id: followKrneWala }, { $push: { following: jiskoFollowKrunga } }),
                User.updateOne({ _id: jiskoFollowKrunga }, { $push: { followers: followKrneWala } })
            ])
            return res.status(200).json({
                message: "follow successfully",
                success: true
            })
        }
    } catch (error) {
        console.log(error)
    }
}