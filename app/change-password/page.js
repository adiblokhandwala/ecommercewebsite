"use client"
import React from 'react'
import { useState,useEffect } from 'react'
import { useForm } from "react-hook-form";
import Link from "next/link";


const page = () => {
    
    const [email, setEmail] = useState("")
    const [authorized, setAuthorized] = useState(false)
    const [message, setMessage] = useState("")
    const [success, setSuccess] = useState(false)

    const {
            register,
            handleSubmit,
            watch, reset, resetField,
            setError, clearErrors,
            formState: { errors, isSubmitting },
        } = useForm({ mode: "onChange" });

      const passwordValue = watch("password", ""); 


      const onSubmit = async (data) => {
        let request = {...data, email}
        let res = await fetch("http://localhost:3000/change-password",{method:"POST",credentials:"include",headers:{ "Content-Type": "application/json"}, body:JSON.stringify(request)})
        res = await res.json()
        setMessage(res.message)
        setSuccess(true)
        
      }
      




    useEffect(() => {
        
        let loademail = async() => {
            let res = await fetch("http://localhost:3000/fgp-mail",{credentials:"include",headers:{"Content-Type":"Application/json"}})
            res = await res.json()
            console.log(res)
            if(res.message === "Unauthorized"){
                setAuthorized(false)
            }
            if(res.message === "verified"){
                setAuthorized(true)
                setEmail(res.email)
                
            }
        }

        loademail()

    }, [])
    

  return (
    <div>
      {/* {authorized? <div>you can now change your password {email}</div>: <div>sorry you are not authorized to change the password</div> } */}
      {/* Password Field */}{ authorized ?
      <form autoComplete='off' onSubmit={handleSubmit(onSubmit)}>

        {isSubmitting && <div>Please wait....</div> }

                        <div className="space-y-2 flex flex-col items-center gap-4">
                            <label className="block mt-3 font-medium text-gray-700 mb-2 text-3xl">Change your password</label>
                            <input
                                className='border border-gray-400 px-2 py-1'
                                {...register("password", {
                                    required: { value: true, message: "this field is required" }, pattern: {
                                        value: /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,20}$/,
                                        message: "Password must be 8-20 characters, include at least 1 uppercase letter, 1 number, and 1 special character",
                                    }
                                })}
                                type="password"
                                placeholder="Enter your password"
                                />
                            {errors.password && <div className="text-red-500 text-sm font-medium mt-1">{errors.password.message}</div>}

                             <input
        className='border border-gray-400 px-2 py-1'
        {...register("confirmPassword", {
          required: "Please confirm your password",
          // 2. Add a validate function
          validate: (value) =>
            value === passwordValue || "Passwords do not match" // Use the watched value
        })}
        type="password"
        placeholder="Confirm your new password"
      />
      {/* 3. Display the error for the confirmPassword field */}
      {errors.confirmPassword && <div className="text-red-500 text-sm font-medium mt-1">{errors.confirmPassword.message}</div>}


                                <div className="pt-4">
                            <button className='bg-black text-white px-2 py-1 cursor-pointer hover:bg-gray-700'
                                disabled={isSubmitting}
                                
                                type="submit"
                            >
                                {isSubmitting ? 'Creating Account...' : 'change password'}
                            </button>
                        </div>

                        </div>

            {message && <div className='text-center'>{message}</div> }
            {success && <Link className='underline text-blue-500' href={"/login2"}>Click here to login</Link> }

                                </form>: <div>Error 401: you are not allowed to do this action </div> }

    </div>
  )
}

export default page
