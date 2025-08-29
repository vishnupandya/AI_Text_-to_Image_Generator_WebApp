import React, { useContext, useEffect, useState } from "react";
import { FaUser, FaLock } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { assets } from "../assets/assets/assets";
import { AppContext } from "../context/AppContext";
import {motion} from "framer-motion"
import axios from "axios"
import { toast } from "react-toastify";

const Login = () => {

  const [state , setState] = useState('Login');
  const {setShowLogin , backendUrl , setToken , setUser} = useContext(AppContext);

  const [name , setName] = useState("");
  const [email , setEmail] = useState("");
  const [password , setPassword] = useState("");

  const onSubmitHandler = async (e) => {
      e.preventDefault();

      try {
        if(state === 'Login') {
            const {data} = await axios.post(backendUrl + "/api/user/login" , {
                email , password
            })
            if(data.success){ 
              localStorage.setItem("token" , data.token);
              setToken(data.token);
              setUser(data.user);
              setShowLogin(false);
            }else{
                  toast.error(data.message);
            }
        } else{
            const {data} = await axios.post(backendUrl + "/api/user/register" , {
             name , 
             email ,
             password
            })
            if(data.success){ 
              setToken(data.token);
              setUser(data.user);
              localStorage.setItem("token" , data.token);
              setShowLogin(false);
            }else{
                  toast.error(data.message);
            }
        }
      } catch (error) {
        toast.error(error.message);
      }
  }

  useEffect(() => {
          document.body.style.overflow = "hidden";

          return () => {
              document.body.style.overflow = "unset";
          }
  }, [])
  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 z-10 backdrop-blur-sm bg-black/30 flex justify-center items-center">
      <motion.form
      onSubmit={onSubmitHandler}
      initial={{ opacity: 0.2, y: 50 }}
      transition={{ duration: 0.3 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative w-full max-w-md bg-white p-8 rounded-2xl shadow-lg text-slate-600">
        {/* Heading */}
        <h1 className="text-center text-neutral-800 text-2xl font-semibold">
          {state}
        </h1>
        <p className="text-center text-sm mt-1 text-slate-500">
          Welcome back! Please sign in to continue
        </p>

        {/* Full Name */}
        { state !== 'Login' && <div className="flex items-center gap-3 px-4 py-2 mt-6 rounded-lg border border-gray-300 focus-within:border-blue-500">
          <FaUser className="text-gray-500 text-lg flex-shrink-0" />
          <input
            type="text"
            placeholder="Full Name"
            className="flex-1 outline-none text-sm bg-transparent"
            onChange={e => setName(e.target.value)}
            value={name}
            required
          />
        </div>}

        {/* Email */}
        <div className="flex items-center gap-3 px-4 py-2 mt-4 rounded-lg border border-gray-300 focus-within:border-blue-500">
          <MdEmail className="text-gray-500 text-lg flex-shrink-0" />
          <input
            type="email"
            placeholder="Email id"
            className="flex-1 outline-none text-sm bg-transparent"
            onChange={e => setEmail(e.target.value)}
            value={email}
            required
          />
        </div>

        {/* Password */}
        <div className="flex items-center gap-3 px-4 py-2 mt-4 rounded-lg border border-gray-300 focus-within:border-blue-500">
          <FaLock className="text-gray-500 text-lg flex-shrink-0" />
          <input
            type="password"
            placeholder="Password"
            className="flex-1 outline-none text-sm bg-transparent"
            onChange={e => setPassword(e.target.value)}
            value={password}
            required
          />
        </div>

        <p className="text-sm text-blue-600 my-4 cursor-pointer">
          Forget Password ?
        </p>
        {/* Submit Button */}
        <button
          type="submit"
          className="w-full mt-1 bg-blue-600 text-white py-2 rounded-full hover:bg-blue-700 transition-all cursor-pointer"
        >
          {state === "Login" ? "Login" : "Create Account"}
        </button>

      {state === "Login" ? <p className="text-center mt-5 ">
          Don't have an account?{" "}
          <span className="text-blue-600 cursor-pointer" onClick={() => setState("Sign Up")}>Sign Up</span>
        </p>
            :
        <p className="text-center mt-5 ">
          Already have an account?{" "}
          <span className="text-blue-600 cursor-pointer" onClick={() => setState("Login")}>Login</span>
        </p>}

        <img onClick={() => setShowLogin(false)} src={assets.cross_icon} alt="" className="absolute top-5 right-5 cursor-pointer"/>
      </motion.form>
    </div>
  );
};

export default Login;
