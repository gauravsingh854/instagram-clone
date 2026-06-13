import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './button';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setAuthUser } from '@/redux/authSlice';



const Login = () => {
    const [input, setInput] = useState({
        email: "",
        password: ""
    })
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate()
    const dispatch = useDispatch()

    const changeEventHandler = (e) => {
        setInput({ ...input, [e.target.name]: e.target.value })
    }
    const loginHandler = async (e) => {
        e.preventDefault();                        //ye nhi krne se pura page refresh ho jaayega to data loss ho jaayega
        try {
            setLoading(true);

            const res = await axios.post('http://localhost:8000/api/v1/user/login', input, {
                headers: {
                    'Content-Type': 'application/json'
                },
                withCredentials: true
            })
            if (res.data.success) {
                dispatch(setAuthUser(res.data.user))
                navigate('/')
                toast.success(res.data.message)
                setInput({

                    email: '',
                    password: ''
                })
            }
        } catch (error) {
            console.log(error)
            toast.error(error?.response?.data?.message || "Something went wrong")
        }
        finally {
            setLoading(false);
        }
    }
    return (
        <div className='flex items-center w-screen h-screen justify-center'>
            <form onSubmit={loginHandler} className='shadow-lg flex flex-col gap-5 p-8'>
                <div className='my-4'>
                    <h1 className='text-center font-bold text-xl'>LOGO</h1>
                    <p className='text-sm text-center'>login to see photos and videos from your friends</p>
                </div>

                <div className='flex flex-col'>
                    <span className='font-medium'> Email</span>
                    <input
                        type="email"
                        name='email'
                        value={input.email}
                        onChange={changeEventHandler}
                        className="border border-gray-300 rounded-md p-2 mt-2 outline-none focus:border-blue-500" />
                </div>
                <div className='flex flex-col'>
                    <span className='font-medium'> Password</span>
                    <input
                        type="password"
                        name='password'
                        value={input.password}
                        onChange={changeEventHandler}
                        className="border border-gray-300 rounded-md p-2 mt-2 outline-none focus:border-blue-500" />
                </div>
                {
                    loading ? (
                        <Button>
                            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                            please wait
                        </Button>
                    ) : (
                        <Button type='submit'>Login</Button>

                    )
                }


                <span className='text-center'>Don't have an account ?<Link className='text-blue-600' to='/signup'>Signup</Link></span>

            </form>
        </div>

    )
}

export default Login