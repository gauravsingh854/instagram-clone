import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { setSelectedUser } from '@/redux/authSlice'
import { MessageCircleCode } from 'lucide-react'
import { Input } from './input'
import { Button } from './button'
import Messages from './Messages'

const ChatPage = () => {
    const { user, suggestedUsers, selectedUser } = useSelector(
        (store) => store.auth
    )

    const isOnline = false
    const dispatch = useDispatch()

    return (
        <div className='flex ml-[16%] h-[calc(100vh-20px)] overflow-hidden'>
            
            
            <section className='w-[350px] border-r border-gray-300'>
                <h1 className='font-bold mb-4 px-3 text-xl'>
                    {user?.username}
                </h1>

                <hr className='mb-4 border-gray-300' />

                <div className='overflow-y-auto h-[80vh]'>
                    {suggestedUsers?.map((suggestedUser) => {
                        return (
                            <div
                                key={suggestedUser?._id}
                                onClick={() =>
                                    dispatch(setSelectedUser(suggestedUser))
                                }
                                className='flex gap-3 items-center p-3 hover:bg-gray-50 cursor-pointer'
                            >
                                <Avatar>
                                    <AvatarImage
                                        src={suggestedUser?.profilePicture}
                                    />
                                    <AvatarFallback>
                                        {suggestedUser?.username
                                            ?.charAt(0)
                                            ?.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>

                                <div className='flex flex-col'>
                                    <span className='font-medium'>
                                        {suggestedUser?.username}
                                    </span>

                                    <span
                                        className={`text-xs font-bold ${
                                            isOnline
                                                ? 'text-green-600'
                                                : 'text-red-600'
                                        }`}
                                    >
                                        {isOnline ? 'Online' : 'Offline'}
                                    </span>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </section>

            {/* Right Chat Section */}
            {selectedUser ? (
                <section className='flex-1 flex flex-col h-full'>
                    {/* Chat Header */}
                    <div className='flex gap-3 items-center px-4 py-3 border-b border-gray-300 bg-white'>
                        <Avatar>
                            <AvatarImage
                                src={selectedUser?.profilePicture}
                                alt='profile'
                            />
                            <AvatarFallback>
                                {selectedUser?.username
                                    ?.charAt(0)
                                    ?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>

                        <div className='flex flex-col'>
                            <span className='font-medium'>
                                {selectedUser?.username}
                            </span>

                            <span
                                className={`text-xs ${
                                    isOnline
                                        ? 'text-green-600'
                                        : 'text-red-600'
                                }`}
                            >
                                {isOnline ? 'Online' : 'Offline'}
                            </span>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className='flex-1 overflow-y-auto'>
                        <Messages selectedUser={selectedUser} />
                    </div>

                    {/* Input */}
                    <div className='flex items-center p-4 border-t border-gray-300'>
                        <Input
                            type='text'
                            className='flex-1 mr-2 focus-visible:ring-transparent'
                            placeholder='Message...'
                        />

                        <Button>
                            Send
                        </Button>
                    </div>
                </section>
            ) : (
                <div className='flex flex-col items-center justify-center mx-auto'>
                    <MessageCircleCode className='w-32 h-32 my-4' />

                    <h1 className='font-medium text-xl'>
                        Your messages
                    </h1>

                    <span>
                        Send a message to start a chat
                    </span>
                </div>
            )}
        </div>
    )
}

export default ChatPage