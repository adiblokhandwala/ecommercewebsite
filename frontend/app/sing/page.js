"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import Link from "next/link";

export default function Page() {

    const [success, setSuccess] = useState(false)

    const {
        register,
        handleSubmit,
        watch, reset,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "onChange" });

    const onSubmit = async (data) => {
        let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
            , body: JSON.stringify(data)
        })
        res = await res.json()
        if (res.Status === "Success") {
            setSuccess(true)
        }
        console.log(res)
        reset()
    }

    //   console.log(watch("example")); // watch input value by passing the name of it

    return (
        <div>
            <form autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
                {isSubmitting && <div>Loading.....</div>}
                <div>
                    username:
                    <input className="border border-gray-300 px-2 py-1"  {...register("username", { required: { value: true, message: "this field is required" }, minLength: { value: 4, message: "min length is 4 characters " }, maxLength: { value: 20, message: "max-length permissible is 20 characters" } })} type="text" />
                    {errors.username && <div className="text-red-500">{errors.username.message}</div>}
                </div>

                <div>

                    password:
                    <input className="border border-gray-300 px-2 py-1" {...register("password", {
                        required: { value: true, message: "this field is required" }, pattern: {
                            value: /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,20}$/,
                            message:
                                "Password must be 8-20 characters, include at least 1 uppercase letter, 1 number, and 1 special character",
                        }
                    })} type="password" />
                    {errors.password && <div className="text-red-500">{errors.password.message}</div>}
                </div>

                <div>
                    phone:
                    <input className="border border-gray-300 px-2 py-1" onInput={(e) => {
                        e.target.value = e.target.value.replace(/\D/g, "");// to let the browser only take numbers as input
                    }}
                        type="tel"
                        {...register("phone", {
                            required: "Phone number is required",
                            pattern: {
                                value: /^\d{10}$/, // exactly 10 digits
                                message: "Phone number must be exactly 10 digits",
                            },
                        })}
                        placeholder="Enter 10 digit phone number"
                        maxLength={10}
                    />
                    {errors.phone && <p style={{ color: "red" }}>{errors.phone.message}</p>}
                </div>

                <div>
                    email:
                    <input className="border border-gray-300 px-2 py-1"
                        type="email"
                        {...register("email", {
                            required: "Email is required",
                            pattern: {
                                // Simple email regex pattern
                                value:
                                    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                message: "Please enter a valid email address",
                            },
                        })}
                        placeholder="Enter your email"
                    />
                    {errors.email && <p style={{ color: "red" }}>{errors.email.message}</p>}
                </div>

                <div>
                    address
                    <input className="border border-gray-300 px-2 py-1"{...register("address")} type="text" />
                </div>

                <div>
                    <input disabled={isSubmitting} className="border border-gray-300 px-2 py-1" type="submit" value="submit" />
                </div>

                {success && <div className="text-green-500">Sign-up successfull!</div>}
                {success && <Link href={"/login"} className='underline text-blue-600'>Click here to login</Link>}
            </form>
        </div>
    );
}
