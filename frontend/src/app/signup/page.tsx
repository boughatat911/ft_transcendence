// 'use client';

import SingupBranding from "@/components/auth/Singup/SingupBranding";
import SignupSection from "@/components/auth/Singup/SingupSection";

// import { useState, type SubmitEvent } from 'react';
// import Link from 'next/link';
// import { useRouter } from 'next/navigation';

// export default function SignInPage() {
//   const router = useRouter();
//   const [email, setEmail] = useState('oufarah@1337.ma');
//   const [password, setPassword] = useState('•••••••••');
//   const [rememberMe, setRememberMe] = useState(true);

//   const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     router.push('/dashboard');
//   };

//   const handleGoogleSignIn = () => {
//     router.push('/dashboard');
//   };

//   return (
//     <div className="auth-page">
//       {/* Left Column - Form */}
//       <div className="auth-left">
//         <div className="auth-card">
//           {/* Logo */}
//           <div className="auth-logo">
//             <div className="auth-logo-icon">
//               <svg
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="2.5"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path d="M3 14l4.5-6 4.5 7 4-5 5 6" />
//               </svg>
//             </div>
//             <span className="auth-logo-text">SellerFlow</span>
//           </div>

//           {/* Heading */}
//           <div className="auth-header">
//             <h1>Welcome back</h1>
//             <p>Sign in to manage your business.</p>
//           </div>

//           {/* Form */}
//           <form onSubmit={handleSubmit} noValidate className="auth-form">
//             <div className="form-group">
//               <label htmlFor="email">Email</label>
//               <input
//                 id="email"
//                 type="text"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 placeholder="name@business.com"
//                 autoComplete="email"
//               />
//             </div>

//             <div className="form-group">
//               <label htmlFor="password">Password</label>
//               <input
//                 id="password"
//                 type="password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 placeholder="Enter your password"
//                 autoComplete="current-password"
//               />
//             </div>

//             <div className="form-row-remember">
//               <label className="remember-me-label">
//                 <input
//                   type="checkbox"
//                   checked={rememberMe}
//                   onChange={(e) => setRememberMe(e.target.checked)}
//                 />
//                 <span className="custom-checkbox" />
//                 <span>Remember me</span>
//               </label>

//               <Link href="#" className="forgot-password-link">
//                 Forgot password?
//               </Link>
//             </div>

//             <button type="submit" className="auth-btn-submit">
//               Sign in
//             </button>

//             <div className="auth-divider">
//               <span>or</span>
//             </div>

//             <button
//               type="button"
//               onClick={handleGoogleSignIn}
//               className="auth-btn-google"
//             >
//               <svg className="google-icon" viewBox="0 0 24 24" fill="none">
//                 <path
//                   d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
//                   fill="#4285F4"
//                 />
//                 <path
//                   d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
//                   fill="#34A853"
//                 />
//                 <path
//                   d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
//                   fill="#FBBC05"
//                 />
//                 <path
//                   d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
//                   fill="#EA4335"
//                 />
//               </svg>
//               <span>Continue with Google</span>
//             </button>
//           </form>

//           {/* Footer link */}
//           <div className="auth-footer">
//             <span>New to SellerFlow? </span>
//             <Link href="/signup" className="auth-footer-link">
//               Create a business account
//             </Link>
//           </div>
//         </div>
//       </div>

//       {/* Right Column - Hero Graphic & Stats */}
//       <div className="auth-right">
//         {/* Decorative background shapes */}
//         <div className="auth-bg-blob auth-bg-blob-1" />
//         <div className="auth-bg-blob auth-bg-blob-2" />

//         <div className="auth-hero-content">
//           <h2>Every dirham accounted for.</h2>
//           <p>
//             SellerFlow keeps your caisse, stock, and profit in one place — with
//             numbers calculated from real transactions, never estimates.
//           </p>

//           {/* Translucent metrics card */}
//           <div className="auth-metrics-card">
//             <div className="metric-row">
//               <span className="metric-label">Today&apos;s sales</span>
//               <span className="metric-value">12,450 MAD</span>
//             </div>
//             <div className="metric-row">
//               <span className="metric-label">Cash balance</span>
//               <span className="metric-value">28,650 MAD</span>
//             </div>
//             <div className="metric-row">
//               <span className="metric-label">Estimated profit</span>
//               <span className="metric-value">9,210 MAD</span>
//             </div>
//             <div className="metric-row">
//               <span className="metric-label">Orders</span>
//               <span className="metric-value">148</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


export default function SingupPage() {

    return (
        < main className="grid min-h-screen lg:grid-cols-2">
            <SignupSection />
            <SingupBranding />
        </ main>
    )
}
