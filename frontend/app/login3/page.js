"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Page() {
    const [success, setSuccess] = useState(false)
    const router = useRouter()

    const {
        register,
        handleSubmit,
        watch, reset, resetField,
        setError, clearErrors,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "onChange" });

    const onSubmit = async (data) => {
        let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send-verification`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
            , body: JSON.stringify(data)
        })
        res = await res.json()
        if (res.message === "userexists") {
            setError("username", {
                type: "userexists",
                message: "Username is already taken, please choose a different username",
            });

        }

        if (res.message === "emailexists") {
            setError("email", {
                type: "emailexists",
                message: "An account with this email already exists. Please log in.",
            });
            return;
        }

        if (res.message === "phoneexists") {
            setError("phone", {
                type: "phoneexists",
                message: "An account with this phone number already exists. Please log in.",
            });
            return;
        }
        if (res.message === "Verification code sent") {
            console.log(res)
            setSuccess(true)
            reset()
            router.push(`/verify-code?email=${data.email}`)
        }
        console.log(res)
    }

    //   console.log(watch("example")); // watch input value by passing the name of it

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-light text-gray-900 mb-2">Create Account</h1>
                    <p className="text-gray-600 font-light">Join our exclusive community</p>
                </div>

                {/* Form Container */}
                <div className="bg-white rounded-3xl p-10 shadow-2xl border border-gray-100">
                    <form autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {isSubmitting && (
                            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
                                <div className="bg-white rounded-2xl p-8 shadow-2xl border border-gray-100">
                                    <div className="flex items-center space-x-4">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                                        <span className="text-gray-700 font-medium">Creating your account...</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Username Field */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                            <input onChange={() => { clearErrors("username") }}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all duration-300 font-light"
                                {...register("username", { required: { value: true, message: "this field is required" }, minLength: { value: 4, message: "min length is 4 characters " }, maxLength: { value: 20, message: "max-length permissible is 20 characters" } })}
                                type="text"
                                placeholder="Enter your username"
                            />
                            {errors.username && <div className="text-red-500 text-sm font-medium mt-1">{errors.username.message}</div>}

                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all duration-300 font-light"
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
                        </div>

                        {/* Phone Field */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all duration-300 font-light"
                                onInput={(e) => {
                                    e.target.value = e.target.value.replace(/\D/g, "");// to let the browser only take numbers as input
                                }}
                                type="tel" onChange={() => clearErrors("phone")}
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
                            {errors.phone && (
                                <div className="text-red-500 text-sm mt-1">
                                    {errors.phone.message} <Link href="/login" className="text-blue-600 underline">Login here</Link>
                                </div>
                            )}

                        </div>

                        {/* Email Field */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all duration-300 font-light"
                                type="email" onChange={() => clearErrors("email")}
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        // Simple email regex pattern
                                        value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                        message: "Please enter a valid email address",
                                    },
                                })}
                                placeholder="Enter your email"
                            />
                            {errors.email && (
                                <div className="text-red-500 text-sm mt-1">
                                    {errors.email.message} <Link href="/login" className="text-blue-600 underline">Login here</Link>
                                </div>
                            )}

                        </div>

                        {/* Address Field */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all duration-300 font-light"
                                {...register("address")}
                                type="text"
                                placeholder="Enter your address (optional)"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                disabled={isSubmitting}
                                className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white font-medium py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.01] disabled:scale-100 shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
                                type="submit"
                            >
                                {isSubmitting ? 'Creating Account...' : 'Create Account'}
                            </button>
                        </div>

                        {/* Success Message */}
                        {success && (
                            <div className="text-center space-y-4 pt-4">
                                <div className="inline-flex items-center space-x-3 bg-green-50 text-green-700 px-6 py-3 rounded-xl border border-green-200">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span className="font-medium">Sign-up successful!</span>
                                </div>
                                <Link
                                    href={"/login"}
                                    className='inline-flex items-center space-x-2 text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 group border-b border-gray-300 hover:border-gray-900'
                                >
                                    <span>Click here to login</span>
                                    <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </Link>
                            </div>
                        )}
                    </form>
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-gray-500 text-sm font-light">
                        Already have an account?
                        <Link href="/login2" className="text-gray-900 hover:text-gray-700 font-medium ml-1 transition-colors duration-200 border-b border-gray-300 hover:border-gray-900">
                            Sign in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}