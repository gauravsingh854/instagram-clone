import sharp from 'sharp'
import cloudinary from "../utils/cloudinary.js"
import { Post } from "../model/post.model.js"
import { User } from "../model/user.model.js"
import { Comment } from '../model/comment.model.js'

export const addNewPost = async (req, res) => {
    try {
        const { caption } = req.body
        const image = req.file;
        const authorId = req.id;

        if (!image)
            return res.status(400).json({ message: 'Image required' })


        //image upload by using multer
        const optimizedImageBuffer = await sharp(image.buffer)
            .resize({ width: 800, height: 800, fit: 'inside' })
            .toFormat('jpeg', { quality: 80 })
            .toBuffer();


        const fileUri = `data:image/jpeg;base64,${optimizedImageBuffer.toString('base64')}`;
        const clourdResponse = await cloudinary.uploader.upload(fileUri);
        const post = await Post.create({
            caption,
            image: clourdResponse.secure_url,
            author: authorId
        })

        const user = await User.findById(authorId)
        if (user) {
            user.posts.push(post._id);
            await user.save();
        }

        await post.populate({ path: 'author', select: '-password' })
        return res.status(201).json({
            message: 'New post added',
            post,
            success: true,

        })



    } catch (error) {
        console.log(error)

    }
}
export const getAllPost = async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 })
            .populate({ path: 'author', select: 'username profilePicture' })
            .populate({ path: 'comments', sort: { createdAt: -1 }, populate: ({ path: 'author', select: 'username profilePicture' }) })

        return res.status(200).json({
            posts,
            success: true
        })

    } catch (error) {
        console.log(error)
    }
}
export const getUserPost = async (req, res) => {
    try {
        const authorId = req.id;
        const posts = await Post.find({ author: authorId }).sort({ createdAt: -1 }).populate({
            path: 'author', select: 'username,profilePicture'
        }).populate({ path: 'comments', sort: { createdAt: -1 }, populate: ({ path: 'author', select: 'username,profilePicture' }) })
        return res.status(200).json({
            posts,
            success: true
        })
    } catch (error) {
        console.log(error)
    }
}

export const likePost = async (req, res) => {
    try {
        const likeKrneWalaUserKiId = req.id;
        const postId = req.params.id;
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({
            message: 'Post not found',
            success: false
        })

        //like logic started
        await post.updateOne({ $addToSet: { likes: likeKrneWalaUserKiId } })
        await post.save()

        //implementing socket io for real time notification


        return res.status(200).json({ message: 'Post liked', success: true })
    } catch (error) {
        console.log(error)
    }
}

export const dislikePost = async (req, res) => {
    try {
        const likeKrneWalaUserKiId = req.id;
        const postId = req.params.id;
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({
            message: 'Post not found',
            success: false
        })

        //like logic started
        await post.updateOne({ $pull: { likes: likeKrneWalaUserKiId } })
        await post.save()

        //implementing socket io for real time notification


        return res.status(200).json({ message: 'Post disliked', success: true })
    } catch (error) {
        console.log(error)
    }
}

export const addComment = async (req, res) => {
    try {
        const postId = req.params.id;
        const commentKrneWalaUserKiId = req.id;

        console.log("REQ BODY:", req.body);

        if (!req.body) {
            return res.status(400).json({
                message: "Request body is missing",
                success: false
            });
        }

        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Text is required",
                success: false
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: "Post not found",
                success: false
            });
        }

        const comment = await Comment.create({
            text,
            author: commentKrneWalaUserKiId,
            post: postId
        });

        await comment.populate({
            path: "author",
            select: "username profilePicture"
        });

        post.comments.push(comment._id);
        await post.save();

        return res.status(201).json({
            message: "Comment added",
            comment,
            success: true
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};
export const getCommentsOfPost = async (req, res) => {
    try {
        const postId = req.params.id;
        const comments = await Comment.find({ post: postId }).populate('author', "username profilePicture")

        if (!comments) return res.status(404).json({ message: 'No comments found for this post', success: false })

        return res.status(200).json({ success: true, comments })
    } catch (error) {
        console.log(error)
    }
}

export const deletePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const authorId = req.id;

        const post = await Post.findById(postId)
        if (!post) return res.status(404).json({ message: 'Post not found', success: false })


        //check if the logged in user is the owner of the post
        if (post.author.toString() != authorId) return res.status(403).json({ message: 'Unauthorized', success: false })

        //delete post
        await Post.findByIdAndDelete(postId)

        //remove the post id from user post
        let user = await User.findById(authorId)
        user.posts = user.posts.filter(id => id.toString() != postId)
        await user.save()

        //delte assosicate comments
        await Comment.deleteMany({ post: postId })

        return res.status(200).json({ message: 'Post deleted', success: true })

    } catch (error) {
        console.log(error)
    }
}

export const bookmarkPost = async (req, res) => {
    try {
        const postId = req.params.id;
        const authorId = req.id;

        const post = await Post.findById(postId)
        if (!post) return res.status(404).json({ message: 'Post not found', success: false })

        const user = await User.findById(authorId)
        if (user.bookmarks.includes(post._id)) {
            //already bookmarked -> remove from the bookmark
            await user.updateOne({ $pull: { bookmarks: postId } })
            await user.save()
            return res.status(200).json({ type: 'unsaved', message: 'Post removed from bookmarks', success: true })
        }
        else {
            //bookmarks krna pdega
            await user.updateOne({ $addToSet: { bookmarks: postId } })
            await user.save()
            return res.status(200).json({ type: 'saved', message: 'Post bookmarked', success: true })

        }
    } catch (error) {
        console.log(error)
    }
}

