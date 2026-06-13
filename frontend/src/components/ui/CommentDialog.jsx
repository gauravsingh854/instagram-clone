import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";

import { Dialog, DialogContent, DialogTrigger } from "./dialog";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { Button } from "./button";

import { setPosts, setSelectedPost } from "@/redux/postSlice";

const CommentDialog = ({ open, setOpen }) => {
    const [text, setText] = useState("");

    const dispatch = useDispatch();

    const { selectedPost, posts } = useSelector((store) => store.post);
    const [comment, setComment] = useState([])
    useEffect(() => {
        if (selectedPost){
            setComment(selectedPost.comments);
        }
    }, [selectedPost])


    const changeEventHandler = (e) => {
        setText(e.target.value);
    };

    const sendMessageHandler = async () => {
        if (!text.trim()) return;

        try {
            const res = await axios.post(
                `http://localhost:8000/api/v1/post/${selectedPost._id}/comment`,
                { text },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                    withCredentials: true,
                }
            );

            if (res.data.success) {
                const newComment = res.data.comment;

                const updatedComments = [
                    ...(selectedPost.comments || []),
                    newComment,
                ];

                const updatedSelectedPost = {
                    ...selectedPost,
                    comments: updatedComments,
                };

                dispatch(setSelectedPost(updatedSelectedPost));

                const updatedPosts = posts.map((p) =>
                    p._id === selectedPost._id
                        ? { ...p, comments: updatedComments }
                        : p
                );

                dispatch(setPosts(updatedPosts));

                setText("");

                toast.success("Comment added successfully");
            }
        } catch (error) {
            console.log(error);
            toast.error(
                error?.response?.data?.message || "Failed to add comment"
            );
        }
    };

    if (!selectedPost) return null;

    return (
        <Dialog open={open}>
            <DialogContent
                onInteractOutside={() => setOpen(false)}
                className="max-w-5xl p-0 flex flex-col"
            >
                <div className="flex flex-1">
                    {/* Left Side Image */}
                    <div className="w-1/2">
                        <img
                            src={selectedPost?.image}
                            alt="post"
                            className="w-full h-full object-cover rounded-l-lg"
                        />
                    </div>

                    {/* Right Side */}
                    <div className="w-1/2 flex flex-col justify-between">
                        {/* Header */}
                        <div className="flex items-center justify-between p-4">
                            <div className="flex gap-3 items-center">
                                <Link>
                                    <Avatar>
                                        <AvatarImage
                                            src={selectedPost?.author?.profilePicture}
                                        />
                                        <AvatarFallback>
                                            {selectedPost?.author?.username
                                                ?.charAt(0)
                                                ?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>

                                <Link className="font-semibold text-sm">
                                    {selectedPost?.author?.username}
                                </Link>
                            </div>

                            <Dialog>
                                <DialogTrigger asChild>
                                    <MoreHorizontal className="cursor-pointer" />
                                </DialogTrigger>

                                <DialogContent className="flex flex-col items-center text-sm">
                                    <div className="cursor-pointer w-full text-center text-red-500 font-bold">
                                        Unfollow
                                    </div>

                                    <div className="cursor-pointer w-full text-center">
                                        Add to favourite
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <hr />

                        {/* Comments Section */}
                        <div className="flex-1 overflow-y-auto max-h-96 p-4">
                            {selectedPost?.comments?.length > 0 ? (
                                selectedPost.comments.map((comment) => (
                                    <div
                                        key={comment._id}
                                        className="flex items-start gap-3 mb-4"
                                    >
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage
                                                src={comment?.author?.profilePicture}
                                            />
                                            <AvatarFallback>
                                                {comment?.author?.username
                                                    ?.charAt(0)
                                                    ?.toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div>
                                            <span className="font-semibold text-sm mr-2">
                                                {comment?.author?.username}
                                            </span>

                                            <span className="text-sm">
                                                {comment?.text}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500">
                                    No comments yet
                                </p>
                            )}
                        </div>

                        {/* Comment Input */}
                        <div className="p-4 border-t">
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={text}
                                    onChange={changeEventHandler}
                                    placeholder="Add a comment..."
                                    className="w-full border border-gray-300 rounded p-2 outline-none"
                                />

                                <Button
                                    disabled={!text.trim()}
                                    onClick={sendMessageHandler}
                                    variant="outline"
                                >
                                    Send
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default CommentDialog;