import React from 'react'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'

const Comment = ({ comment }) => {
    return (
        <div className='my-2'>
            <Avatar className="flex gap-3 items-center">
                <AvatarImage src={comment.author.profilePicture} />
                <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <h1 className='font-boldtext-sm'>{comment?.uthor.username} <span className='font-normal pl-1'>{comment?.text}</span></h1>
        </div>
    )
}

export default Comment