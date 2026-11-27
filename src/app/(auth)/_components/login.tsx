'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Apple } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSendPhoneOtp, useSocialAuth } from '@/features/auth/hooks'
import { signInWithApple, signInWithGoogle } from '@/lib/firebase'
import { setToken } from '@/lib/cookies'
import Image from 'next/image'
import Link from 'next/link'
import Spinner from '@/components/ui/spinner'

// User enters digits only (10 digits), we prepend +1
const loginSchema = z.object({
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^\d{10}$/, 'Enter a valid 10-digit US phone number'),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const referralCode = searchParams.get('referralCode')

  React.useEffect(() => {
    if (referralCode) {
      sessionStorage.setItem('referralCode', referralCode)
    }
  }, [referralCode])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const { mutate: sendOtp, isPending } = useSendPhoneOtp({
    onSuccess: (data, variables) => {
      if (data.success) {
        router.push(`/verification?flow=login&phone=${encodeURIComponent(variables.phone)}`)
      }
    },
  })

  const { mutate: socialAuth, isPending: isSocialPending } = useSocialAuth({
    onSuccess: (data) => {
      if (data.success && data.data) {
        setToken(data.data.token)
        if (!data.data.user.isPhoneVerified) {
          router.replace(`/social-phone?isProfileCompleted=${data.data.user.isProfileCompleted}`)
        } else if (data.data.user.isProfileCompleted) {
          router.push('/dashboard');
          // Mark that jobs count should be fetched on next dashboard load
          sessionStorage.setItem('jobs-count-popup-shown', 'false');
        } else {
          document.cookie = `isProfileCompleted=${data.data.user.isProfileCompleted}; path=/; max-age=86400; SameSite=Lax`;
          router.push('/profile')
        }
      }
    },
  })

  const [googleError, setGoogleError] = React.useState('')
  const [termsAccepted, setTermsAccepted] = React.useState(false)

  const handleGoogleLogin = async () => {
    try {
      setGoogleError('')
      const idToken = await signInWithGoogle()
      socialAuth({ idToken, method: 'google', role: 'user' })
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code
      console.error('Google sign-in error:', err)
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setGoogleError(`Google sign-in failed: ${code ?? 'unknown error'}`)
      }
    }
  }

  const handleAppleLogin = async () => {
    try {
      setGoogleError('') // or setAppleError('') if you have a separate state

      const idToken = await signInWithApple()

      socialAuth({
        idToken,
        method: 'apple',
        role: 'user',
      })
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code

      console.error('Apple sign-in error:', err)

      if (
        code !== 'auth/popup-closed-by-user' &&
        code !== 'auth/cancelled-popup-request'
      ) {
        setGoogleError(`Apple sign-in failed: ${code ?? 'unknown error'}`)
        // or setAppleError(...)
      }
    }
  }

  const onSubmit = (data: LoginFormData) => {
    // Prepend +1 before sending to API
    sendOtp({ phone: `+1${data.phone}`, role: 'user' })
  }

  return (
    <div className="flex h-screen justify-center w-full bg-white">
      <div className="w-full bg-white rounded-r-3xl flex flex-col items-center justify-center px-12">
        <div className="w-full max-w-sm">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-[#181818] mb-4">Welcome!</h2>
            <p className="text-base text-[rgba(24,24,24,0.8)] leading-relaxed">
              Enter your phone number below to receive a one-time passcode on your phone number for login/signup
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#000000]">Phone Number</label>
              <div className="flex items-center gap-2">
                {/* +1 US flag prefix */}
                <div className="flex h-12 shrink-0 items-center gap-1.5 rounded-[12px] border border-[#005864] bg-[#F8F8F8] px-3">
                  <Image src="/images/us-flag.png" alt="US Flag" width={22} height={15} className="object-contain rounded-[2px]" />
                  <span className="text-sm font-semibold text-[#181818]">+1</span>
                </div>
                <input
                  {...register('phone', {
                    onChange: (e) => {
                      e.target.value = e.target.value.replace(/\D/g, '')
                    }
                  })}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter your phone number"
                  className="h-12 flex-1 rounded-[12px] border border-[#005864] bg-[#F8F8F8] px-4 py-3 text-base text-[#1C1C1C] placeholder:text-[rgba(24,24,24,0.6)] focus:outline-none focus:ring-0"
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-xs">{errors.phone.message}</p>
              )}
            </div>

            {/* Terms & Conditions checkbox */}
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-[#005864] accent-[#005864] cursor-pointer"
              />
              <span className="text-xs leading-[18px] text-[rgba(24,24,24,0.7)]">
                I agree to NexaHome&apos;s{' '}
                <a href="https://www.nexahomeapp.com/home-owner/terms-and-conditions" target='_blank' className="text-[#005864] underline underline-offset-2 font-medium">Terms &amp; Conditions</a>{' '}
                and{' '}
                <a href="https://www.nexahomeapp.com/home-owner/privacy-policy"
                  target='_blank' className="text-[#005864] underline underline-offset-2 font-medium">Privacy Policy</a>,
                and consent to receive account-related texts (msg &amp; data rates may apply) and emails from NexaHome.
              </span>
            </label>

            <button
              type="submit"
              disabled={isPending || !termsAccepted}
              className="w-full bg-[#005864] text-white py-3 rounded-lg font-semibold text-base hover:bg-[#004550] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <Spinner title='Sending Code...' />
              ) : (
                'Continue'
              )}
            </button>
          </form>

          <div className="flex items-center my-8">
            <div className="flex-1 border-t border-[#005864] opacity-20"></div>
            <span className="px-3 text-lg font-medium text-[#005864] uppercase">OR</span>
            <div className="flex-1 border-t border-[#005864] opacity-20"></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleGoogleLogin}
              disabled={isSocialPending || !termsAccepted}
              type="button"
              className="flex items-center justify-center gap-2 bg-[#F8F8F8] rounded-2xl py-3 hover:bg-[#F0F0F0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Image src={"/images/google.png"} alt="Google" width={20} height={20} />
              <span className="text-sm font-medium text-[#181818]">
                {isSocialPending ? 'Signing in...' : 'Google'}
              </span>
            </button>

            <button
              onClick={handleAppleLogin}
              disabled={isSocialPending || !termsAccepted}
              className="flex items-center justify-center gap-2 bg-[#F8F8F8] rounded-2xl py-3 hover:bg-[#F0F0F0] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
            >
              <Image src={"/images/apple.png"} alt="Apple" width={20} height={20} />
              <span className="text-sm font-medium text-[#181818]">Apple</span>
            </button>
          </div>
          {googleError && <p className="mt-3 text-center text-xs text-red-500">{googleError}</p>}

          {/* Mobile-only app store links & homeowner sign up prompt */}
          <div className="lg:hidden mt-8 pt-6 border-t border-slate-200 flex flex-col items-center text-center">
            <p className="text-xs text-slate-500 mb-3">Download the NexaHome App</p>
            <div className="flex items-center justify-center gap-3 w-full">
              <Link
                href="https://apps.apple.com/us/app/nexahome-app/id6769668269"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black text-white text-xs font-medium shadow-sm hover:opacity-90 transition-opacity"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.98.6-2.61 1.34-.55.63-1.03 1.66-.9 2.69 1.01.08 2.02-.49 2.59-1.18z" />
                </svg>
                <span>App Store</span>
              </Link>
              <Link
                href="https://play.google.com/store/apps/details?id=com.dignitestudios.nexahome&hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black text-white text-xs font-medium shadow-sm hover:opacity-90 transition-opacity"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a1.91 1.91 0 0 1-.22-.916V2.73c0-.336.082-.647.22-.916z" fill="#00E676" />
                  <path d="M17.207 8.586l-3.415 3.414 3.415 3.414 3.84-2.178c1.096-.622 1.096-1.636 0-2.257l-3.84-2.393z" fill="#FFD600" />
                  <path d="M3.609 1.814l10.183 10.186 3.415-3.414L5.42 1.353C4.693.94 3.99 1.134 3.609 1.814z" fill="#00B0FF" />
                  <path d="M3.609 22.186c.381.68 1.084.874 1.811.461l11.787-7.233-3.415-3.414L3.609 22.186z" fill="#FF3D00" />
                </svg>
                <span>Google Play</span>
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-600">
              <Link href="/sign-up" className="text-[#005864] font-semibold underline underline-offset-2">
                Click here
              </Link>{" "}
              if you want to sign up as an homeowner
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
