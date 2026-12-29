"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useLogin } from "../context/logincontext";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [success, setSuccess] = useState(false)
    const { login, setLogin, user, setUser } = useLogin()
    const router = useRouter()


    const {
        register,
        handleSubmit,
        watch, setError, clearErrors,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "onChange" });

    const onSubmit = async (data) => {
        let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/login1`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(data)
        })
        res = await res.json()
        console.log(res)

        if (res.message === "user not found") {
            setError("identifier", {
                type: "invaliduser",
                message: "No user found"
            })
        }

        if (res.message === "Invalid credentials") {
            setError("password", {
                type: "invalid credentials",
                message: "Incorrect credentials"
            })
        }

        if (res.message === "success") {

            let resjson = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/dashboard`, { method: "GET", credentials: "include" })
            resjson = await resjson.json()
            console.log("in the if")
            console.log(resjson.username)
            setUser(resjson.username)
            setSuccess(true)
            setLogin(true)
            setTimeout(() => {
                router.push("/")
            }, 1000);
            reset()



        }
        console.log(res)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-light text-gray-900 mb-2">Welcome Back</h1>
                    <p className="text-gray-600 font-light">Sign in to your account</p>
                </div>

                {/* Form Container */}
                <div className="bg-white rounded-3xl p-10 shadow-2xl border border-gray-100">
                    <form autoComplete="off" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {isSubmitting && (
                            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
                                <div className="bg-white rounded-2xl p-8 shadow-2xl border border-gray-100">
                                    <div className="flex items-center space-x-4">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                                        <span className="text-gray-700 font-medium">Signing you in...</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Login Identifier Field */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Username, Email, or Phone</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all duration-300 font-light"
                                {...register("identifier", {
                                    required: { value: true, message: "This field is required" },
                                    validate: (value) => {
                                        // Check if it's a valid email
                                        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                                        // Check if it's a valid phone (10 digits)
                                        const phonePattern = /^\d{10}$/;
                                        // Check if it's a valid username (4-20 characters)
                                        const usernamePattern = /^.{4,20}$/;

                                        if (emailPattern.test(value) || phonePattern.test(value) || usernamePattern.test(value)) {
                                            return true;
                                        }
                                        return "Please enter a valid username (4-20 chars), email address, or 10-digit phone number";
                                    }
                                })}
                                type="text"
                                placeholder="Enter username, email, or phone number"
                            />
                            {errors.identifier && <div className="text-red-500 text-sm font-medium mt-1">{errors.identifier.message}</div>}
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all duration-300 font-light"
                                {...register("password", {
                                    required: { value: true, message: "Password is required" }
                                })}
                                type="password"
                                placeholder="Enter your password"
                            />
                            {errors.password && <div className="text-red-500 text-sm font-medium mt-1">{errors.password.message}</div>}
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    {...register("rememberMe")}
                                    className="rounded border-gray-300 text-gray-900 focus:ring-gray-500 focus:ring-2"
                                />
                                <span className="ml-2 text-sm text-gray-600 font-light">Remember me</span>
                            </label>
                            <Link href="/forgot-password" className="text-sm text-gray-700 hover:text-gray-900 font-medium transition-colors duration-200 border-b border-gray-300 hover:border-gray-900">
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                disabled={isSubmitting}
                                className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white font-medium py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.01] disabled:scale-100 shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
                                type="submit"
                            >
                                {isSubmitting ? 'Signing In...' : 'Sign In'}
                            </button>
                        </div>

                        {/* Success Message */}
                        {success && (
                            <div className="text-center space-y-4 pt-4">
                                <div className="inline-flex items-center space-x-3 bg-green-50 text-green-700 px-6 py-3 rounded-xl border border-green-200">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span className="font-medium">Login successful!</span>
                                </div>
                                <p className="text-gray-600 text-sm font-light">Redirecting to dashboard...</p>
                            </div>
                        )}
                    </form>
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-gray-500 text-sm font-light">
                        Don't have an account?
                        <Link href="/login3" className="text-gray-900 hover:text-gray-700 font-medium ml-1 transition-colors duration-200 border-b border-gray-300 hover:border-gray-900">
                            Create one here
                        </Link>
                    </p>
                </div>

                {/* Social Login Divider */}
                <div className="mt-8">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-gray-50 text-gray-500 font-light">Or continue with</span>
                        </div>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            className="w-full inline-flex justify-center items-center px-4 py-3 border border-gray-200 rounded-xl shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            <span className="ml-2">Google</span>
                        </button>

                        <button
                            type="button"
                            className="w-full inline-flex justify-center items-center px-4 py-3 border border-gray-200 rounded-xl shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                            <span className="ml-2">Facebook</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}