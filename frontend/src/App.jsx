import Signup from './components/ui/Signup';
import Login from './components/ui/Login';
import MainLayout from './components/ui/MainLayout';
import Home from './components/ui/Home';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Profile from './components/ui/Profile';
import EditProfile from './components/ui/EditProfile';
import ChatPage from './components/ui/ChatPage';
import { io } from 'socket.io-client'
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSocket } from './redux/socketSlice';
import { setOnlineUsers } from './redux/chatSlice';

const browserRouter = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        path: '/',
        element: <Home />
      },
      {
        path: '/profile/:id',
        element: <Profile />
      },
      {
        path: '/account/edit',
        element: <EditProfile />
      },
      {
        path: '/chat',
        element: <ChatPage />
      }
    ]
  },
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/signup',
    element: <Signup />
  }
]);


function App() {
  const { user } = useSelector(stor => store.auth)
  const dispatch =useDispatch()
  useEffect(() => {
    if (user) {
      const socketio = io('http://localhost:8000', {
        query: {
          userId: user?._id
        },
        transports:['websocket']
      });
      dispatch(setSocket(socketio))
      //listening all the event

      socketio.on('getOnlineUser',(onlineUsers)=>{
        dispatch(setOnlineUsers(onlineUsers))
      })


    }
  }, [])
  return <RouterProvider router={browserRouter} />;
}

export default App;