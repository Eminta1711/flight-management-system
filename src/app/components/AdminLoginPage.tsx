import { Plane, Mail, Lock, Shield } from 'lucide-react';
import { motion } from 'motion/react';

import type { PageType } from '../App';
interface AdminLoginPageProps {
  onNavigate: (page: PageType, data?: any) => void;
}

export function AdminLoginPage({ onNavigate }: AdminLoginPageProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('admin-dashboard');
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

      {/* Back Link */}
      <div className="absolute top-8 left-8 z-20">
        <button
          onClick={() => onNavigate('login')}
          className="text-white/80 hover:text-white transition-colors flex items-center space-x-2"
        >
          <span>← Back to User Login</span>
        </button>
      </div>

      {/* Login Card */}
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
              style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}
              whileHover={{ scale: 1.05 }}
            >
              <Shield className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Montserrat' }}>
              Admin Portal
            </h1>
            <p className="text-sky-blue/80">SkyLux Airlines Management System</p>
          </div>

          {/* Glass Card */}
          <div className="glass-dark rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-semibold text-white mb-6 text-center" style={{ fontFamily: 'Montserrat' }}>
              Administrator Login
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Input */}
              <div>
                <label className="block text-white/90 mb-2 text-sm">Admin Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-accent/70" />
                  <input
                    type="email"
                    placeholder="admin@skylux.com"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-gold-accent focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-white/90 mb-2 text-sm">Admin Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-accent/70" />
                  <input
                    type="password"
                    placeholder="Enter your admin password"
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-gold-accent focus:border-transparent transition-all"
                    required
                  />
                </div>
              </div>

              {/* Login Button */}
              <motion.button
                type="submit"
                className="w-full py-3.5 rounded-xl font-semibold text-white shadow-lg transition-all"
                style={{ background: 'linear-gradient(135deg, #FFB703 0%, #FF8C00 100%)' }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Access Admin Panel
              </motion.button>
            </form>

            <div className="mt-6 p-4 rounded-xl" style={{ backgroundColor: 'rgba(255, 183, 3, 0.1)' }}>
              <div className="flex items-start space-x-2">
                <Shield className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: '#FFB703' }} />
                <p className="text-white/80 text-sm">
                  This is a secure area. All access attempts are logged and monitored.
                </p>
              </div>
            </div>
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
