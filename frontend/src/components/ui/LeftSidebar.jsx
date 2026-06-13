import React, { useState } from "react";
import {
  Home,
  Search,
  TrendingUp,
  MessageCircle,
  Heart,
  PlusSquare,
  LogOut,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setAuthUser } from "@/redux/authSlice";
import CreatePost from "./CreatePost";


const LeftSidebar = () => {
  const navigate = useNavigate()
  const { user } = useSelector(store => store.auth);
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false)

  const logoutHandler = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/v1/user/logout", { withCredentials: true })
      if (res.data.success) {
        dispatch(setAuthUser(null))
        navigate('/login')
        toast.success(res.data.message)
      }
    } catch (error) {
      toast.error(error.response.data.message)
    }
  }

  const sidebarHandler = (textType) => {
    if (textType == 'Logout') {
      logoutHandler()
    }
    else if (textType == 'Create') {
      setOpen(true)
    }
    else if(textType=="Profile"){
      navigate(`/profile/${user?._id}`)
    }
    else if(textType=='Home'){
      navigate('/')
    }

    }

  const sidebarItems = [
    { icon: <Home />, text: "Home" },
    { icon: <Search />, text: "Search" },
    { icon: <TrendingUp />, text: "Explore" },
    { icon: <MessageCircle />, text: "Messages" },
    { icon: <Heart />, text: "Notifications" },
    { icon: <PlusSquare />, text: "Create" },
    {
      icon: (
        <Avatar className="w-6 h-6">
          <AvatarImage src={user?.profilePicture} />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
      ),
      text: "Profile",
    },
    { icon: <LogOut />, text: "Logout" },
  ];
  return (
    <div className="fixed top-0 left-0 w-64 h-screen border-r p-4 bg-white z-50">
      <h1 className="text-2xl font-bold mb-8">Instagram</h1>

      <div className="flex flex-col gap-4">
        {sidebarItems.map((item, index) => (
          <div onClick={() => sidebarHandler(item.text)}
            key={index}
            className="flex items-center gap-4 p-3 rounded-lg cursor-pointer hover:bg-gray-100"
          >
            {item.icon}
            <span className="font-medium">{item.text}</span>
          </div>
        ))}
      </div>
      <CreatePost open={open} setOpen={setOpen} />
    </div>
  );
};

export default LeftSidebar;