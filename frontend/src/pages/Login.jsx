import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        toast.success(res.data.message);
        const { token, role } = res.data.data;
        login(token, res.data.data);
        
        if (role === 'OWNER') {
          navigate('/owner/dashboard');
        } else {
          navigate('/tenant/dashboard');
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex animate-fade-in bg-white">
      {/* Left Pane: Branding / Graphics */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-primary-600 to-indigo-900 justify-center items-center overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 w-full max-w-lg p-12 text-white text-center">
            <h1 className="text-5xl font-extrabold mb-6 tracking-tight leading-tight">Manage Your Properties<br/>with Elegance.</h1>
            <p className="text-primary-100 text-lg mb-8 leading-relaxed">Experience a seamless, intuitive, and extremely fast rental management platform tailored for both owners and tenants.</p>
            <div className="w-24 h-1 bg-primary-400 mx-auto rounded-full opacity-70"></div>
        </div>
        {/* Decorative Animated Orbs */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-60 animate-pulse-soft"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] bg-indigo-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-60 animate-pulse-soft" style={{animationDelay: '1s'}}></div>
      </div>

      {/* Right Pane: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-gray-50/50">
        <div className="w-full max-w-md space-y-8 animate-slide-up">
          <div className="text-center lg:text-left mb-10">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Welcome Back</h2>
            <p className="text-gray-500 mt-3 text-lg">Sign in to your account to continue</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2 transition group-focus-within:text-primary-600">Email Address</label>
              <input 
                type="email" 
                required
                className="block w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-4 focus:ring-primary-50 focus:border-primary-500 transition-all outline-none shadow-sm hover:border-gray-300"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 mb-2 transition group-focus-within:text-primary-600">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  required
                  className="block w-full px-4 py-3.5 pr-12 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-4 focus:ring-primary-50 focus:border-primary-500 transition-all outline-none shadow-sm hover:border-gray-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-primary-600 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>
            
            <div className="pt-2">
              <button 
                type="submit"
                className="w-full flex justify-center py-3.5 px-4 rounded-xl shadow-lg shadow-primary-500/30 text-base font-bold text-white bg-primary-600 hover:bg-primary-700 hover:-translate-y-0.5 transition-all outline-none focus:ring-4 focus:ring-primary-200"
              >
                Sign In
              </button>
            </div>
          </form>
          
          <p className="mt-8 text-center text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-primary-600 hover:text-primary-800 transition-colors">
              Sign up now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
