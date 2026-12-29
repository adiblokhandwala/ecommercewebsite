"use client"
import React from 'react'
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useLogin } from "../context/logincontext";
import Link from "next/link";
import { useSearchParams } from 'next/navigation';


const page = () => {

    const [success, setSuccess] = useState(null)
    const [failure, setFailure] = useState(null)
    const searchParams = useSearchParams()
    const email = searchParams.get("email")


    const {
        register,
        handleSubmit,
        watch, setError, clearErrors,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "onChange" });


    const onSubmit = async (data) => {

        const request = { ...data, emailOrPhone: email }

        let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-code`, { method: "POST", headers: { "Content-Type": "Application/json" }, body: JSON.stringify(request) })

        res = await res.json()
        if (res.message === "Invalid or expired code") {
            console.log("Invalid or expired code, please try to sign-up again")
            setSuccess(false)
            setFailure(true)
        }
        if (res.message === "Signup complete") {
            setSuccess(true)
            setFailure(false)
        }

    }



    return (
        <div>
            <form autoComplete='off' onSubmit={handleSubmit(onSubmit)} >
                <div className='flex flex-col justify-center items-center p-10  gap-10'>

                    {isSubmitting && <div>please wait</div>}
                    <div className='text-center text-4xl'>Verify the code here </div>
                    <div>An email has been sent to : {email} containing a 6 digit code for verification, please enter the code here to sign-up </div>
                    <div><input className='px-2 py-1 border border-gray-300' onInput={(e) => {
                        e.target.value = e.target.value.replace(/\D/g, "");// to let the browser only take numbers as input
                    }}  {...register("code", {
                        required: "OTP is required",
                        pattern: {
                            value: /^\d{6}$/,//exactly 6 digits
                            message: "otp must be exactly 6 digits"
                        }
                    })} type="tel" placeholder='Enter 6 digit OTP' maxLength={6} />
                        {errors.code && <div className='text-red-500'>{errors.code.message}</div>}</div>
                    <div><input className='bg-black text-white px-4 py-1 cursor-pointer hover:bg-gray-700 ' disabled={isSubmitting} type="submit" value="submit" />
                        {isSubmitting && <div>Please wait while we verify...</div>}</div>
                    {success && <div>Sign up Successfull !<Link href={"/login2"}>Click here to Login</Link></div>}
                    {failure && <div>Invalid or expired OTP, <Link href={"/login3"}>Click here to sign-up again</Link></div>}
                </div>
            </form>
        </div>
    )
}

export default page
