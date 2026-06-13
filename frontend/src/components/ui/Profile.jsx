import useGetUserProfile from '@/hooks/useGetUserProfile';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';
import { Button } from './button';
import { Heart, MessageCircle } from 'lucide-react';

const Profile = () => {
  const params = useParams();
  const userId = params.id;

  useGetUserProfile(userId);
  const [activeTab, setActiveTab] = useState('posts')

  const { user, userProfile } = useSelector((store) => store.auth);

  const isLoggedInUserProfile = user?._id === userProfile?._id;
  const isFollowing = false;
  const handleTabChange = (tab) => {
    setActiveTab(tab)
  }
  const displayedPost = activeTab == 'posts' ? userProfile?.posts : userProfile?.bookmarks

  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="flex items-start gap-20">

        <section>
          <Avatar className="h-32 w-32">
            <AvatarImage
              src={userProfile?.profilePicture}
              alt="profilePhoto"
            />
            <AvatarFallback>
              {userProfile?.username?.charAt(0)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </section>

        <section className="flex flex-col gap-6">

          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-semibold text-xl">
              {userProfile?.username}
            </span>

            {isLoggedInUserProfile ? (
              <>
                <Link to="/account/edit"> <Button
                  variant="secondary"
                  className="hover:bg-gray-200 h-8"
                >
                  Edit Profile
                </Button></Link>

                <Button
                  variant="secondary"
                  className="hover:bg-gray-200 h-8"
                >
                  View Archive
                </Button>

                <Button
                  variant="secondary"
                  className="hover:bg-gray-200 h-8"
                >
                  Add Tools
                </Button>
              </>
            ) : (
              isFollowing ? (
                <>
                  <Button variant='secondary' className='bg-[#0095F6] '>Unfollow</Button>
                  <Button variant='secondary' className='bg-[#0095F6] '>Message</Button>
                </>
              ) : (
                <Button className='bg-[#0095F6] hover:bg-[#3192d2]'>follow</Button>
              )

            )}
          </div>
          <div className="flex items-center gap-8">
            <p>
              <span className="font-semibold">
                {userProfile?.posts?.length || 0}
              </span>{' '}
              posts
            </p>

            <p>
              <span className="font-semibold">
                {userProfile?.followers?.length || 0}
              </span>{' '}
              followers
            </p>

            <p>
              <span className="font-semibold">
                {userProfile?.following?.length || 0}
              </span>{' '}
              following
            </p>
          </div>

          <div>
            <h1 className="font-semibold">
              {userProfile?.username}
            </h1>

            <p className="text-sm text-gray-600">
              {userProfile?.bio || 'No bio available'}
            </p>
            <span className='text-sm'>DM for collaboration</span>
          </div>

        </section>
      </div>
      <div className='border-t border-t-gray-200'>
        <div className='flex items-center justify-center gap-10 text-sm'>
          <span className={`py-3 cursor-pointer ${activeTab == 'posts' ? 'font-bold' : ''}`} onClick={() => handleTabChange('posts')}>
            POSTS
          </span>
          <span className={`py-3 cursor-pointer ${activeTab == 'saved' ? 'font-bold' : ''}`} onClick={() => handleTabChange('saved')}>
            SAVED
          </span>
          <span className='py-3 cursor-pointer' >
            REELS
          </span>
          <span className='py-3 cursor-pointer'>
            TAGS
          </span>
        </div>
        <div className='grid grid-cols-3 g-1'>
          {
            displayedPost?.map((post) => {
              return (
                <div key={post?._id} className='relative group cursor-pointer'>
                  <img src={post.image} alt="postImage" className="w-full aspect-square object-cover rounded-sm transition-all duration-300 group-hover:brightness-75" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className='flex items-center text-white space-x-4'>
                      <button className='flex items-center gap-2 hover:text-gray-300'>
                         <Heart/>
                         <span>{post?.likes.length}</span>
                      </button>
                      <button className='flex items-center gap-2 hover:text-gray-300'>
                         <MessageCircle/>
                        <span>{post?.comments.length}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          }
        </div>
      </div>
    </div>
  );
};

export default Profile;