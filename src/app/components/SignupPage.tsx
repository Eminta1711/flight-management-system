import { Plane, User, Mail, Lock } from 'lucide-react';
import { motion } from 'motion/react';

import type { PageType } from '../App';
interface SignupPageProps {
  onNavigate: (page: PageType, data?: any) => void;
}

export function SignupPage({ onNavigate }: SignupPageProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('flight-search');
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0B3D91 0%, #001a4d 100%)' }}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-blue/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gold-accent/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, delay: 1 }}
        />
      </div>

      {/* Airplane Illustrations */}
      <motion.div
        className="absolute top-20 right-10 text-white/10"
        animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
        transition={{ duration: 20, repeat: Infinity }}
      >
        <Plane className="w-32 h-32 rotate-45" />
      </motion.div>

      {/* Signup Card */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Logo & Title */}
          <div className="text-center mb-8">
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
              style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
              whileHover={{ scale: 1.05 }}
            >
              <Plane className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Montserrat' }}>Join SkyLux</h1>
            <p className="text-sky-blue/80">Create your account</p>
          </div>

          {/* Glass Card */}
          <div className="glass-dark rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-semibold text-white mb-6 text-center" style={{ fontFamily: 'Montserrat' }}>
              Sign Up
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Input */}
              <div>
                <label className="block text-white/90 mb-2 text-sm">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-blue/70" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-white/90 mb-2 text-sm">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-blue/70" />
                  <input
                    type="email"
                    placeholder="your.email@example.com"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-white/90 mb-2 text-sm">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-blue/70" />
                  <input
                    type="password"
                    placeholder="Create a password"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Confirm Password Input */}
              <div>
                <label className="block text-white/90 mb-2 text-sm">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sky-blue/70" />
                  <input
                    type="password"
                    placeholder="Confirm your password"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-sky-blue focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Signup Button */}
              <motion.button
                type="submit"
                className="w-full py-3.5 rounded-xl font-semibold text-white shadow-lg transition-all"
                style={{ background: 'linear-gradient(135deg, #00C2FF 0%, #0B3D91 100%)' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Create Account
              </motion.button>

              {/* Login Link */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="text-sky-blue hover:text-sky-blue/80 text-sm transition-colors"
                >
                  Already have an account? Login
                </button>
              </div>
            </form>
          </div>

          {/* Footer */}
          <p className="text-center text-white/50 mt-6 text-sm">
            © 2026 SkyLux Airlines. All rights reserved.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
