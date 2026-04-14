import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiLock, FiArrowRight, FiEye, FiEyeOff } from 'react-icons/fi';

const Register = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('TENANT');
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const endpoint = role === 'OWNER' ? '/auth/register/owner' : '/auth/register/tenant';
      const res = await api.post(endpoint, formData);
      if (res.data.success) {
        if (role === 'OWNER') {
          toast.success(`Registered! Owner Code: ${res.data.data.ownerCode} — Share this with tenants.`, { duration: 10000 });
        } else {
          toast.success('Registration successful! You can now log in.');
        }
        navigate('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  const isOwner = role === 'OWNER';

  return (
    <div className="min-h-screen flex animate-fade-in bg-white">
      {/* Left Pane */}
      <div className={`hidden lg:flex lg:w-1/2 relative justify-center items-center overflow-hidden transition-all duration-700 ${isOwner ? 'bg-gradient-to-br from-violet-600 to-indigo-900' : 'bg-gradient-to-br from-primary-600 to-cyan-700'}`}>
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 w-full max-w-lg p-12 text-white text-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8 text-3xl ${isOwner ? 'bg-violet-400/30' : 'bg-primary-400/30'}`}>
            {isOwner ? '🏢' : '🏠'} 
          </div>
          <h1 className="text-5xl font-extrabold mb-6 tracking-tight leading-tight">
            {isOwner ? 'Become an Owner' : 'Find Your Home'}
          </h1>
          <p className="text-white/80 text-lg leading-relaxed">
            {isOwner
              ? 'List your properties, manage tenants and payments all from one powerful dashboard.'
              : 'Discover verified rentals, onboard seamlessly, and pay rent with ease.'}
          </p>
        </div>
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-white/10 rounded-full filter blur-[80px] animate-pulse-soft"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] bg-white/10 rounded-full filter blur-[80px] animate-pulse-soft" style={{ animationDelay: '1.2s' }}></div>
      </div>

      {/* Right Pane */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-20 bg-gray-50/50">
        <div className="w-full max-w-md animate-slide-up">
          <div className="text-center lg:text-left mb-8">
            <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Create Account</h2>
            <p className="text-gray-500 mt-3 text-lg">Join the platform today</p>
          </div>

          {/* Role Toggle */}
          <div className="flex bg-gray-100 p-1 rounded-xl mb-8 gap-1">
            {['TENANT', 'OWNER'].map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${role === r ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {r === 'TENANT' ? 'Tenant' : 'Owner'}
              </button>
            ))}
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            {[
              { name: 'name', label: 'Full Name', type: 'text', icon: FiUser, placeholder: 'John Doe' },
              { name: 'email', label: 'Email Address', type: 'email', icon: FiMail, placeholder: 'you@example.com' },
              { name: 'phone', label: 'Phone Number', type: 'text', icon: FiPhone, placeholder: '10-digit number', pattern: '^\\d{10}$', title: 'Phone number must be exactly 10 digits' },
              { name: 'password', label: 'Password', type: showPassword ? 'text' : 'password', icon: FiLock, placeholder: '••••••••', pattern: '^(?=.*[A-Za-z])(?=.*\\d)(?=.*[@$!%*#?&])[A-Za-z\\d@$!%*#?&]{8,12}$', title: 'Password must be 8-12 characters, including letters, at least 1 number, and 1 special character' },
            ].map(({ name, label, type, icon: Icon, placeholder, pattern, title }) => (
              <div key={name} className="group">
                <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                    <Icon size={16} />
                  </div>
                  <input
                    name={name}
                    type={type}
                    required
                    pattern={pattern}
                    title={title}
                    placeholder={placeholder}
                    value={formData[name]}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-12 py-3.5 bg-white border border-gray-200 rounded-xl text-gray-900 focus:ring-4 focus:ring-primary-50 focus:border-primary-500 transition-all outline-none shadow-sm hover:border-gray-300"
                  />
                  {name === 'password' && (
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-primary-600 transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="pt-2">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl shadow-lg shadow-primary-500/30 text-base font-bold text-white bg-primary-600 hover:bg-primary-700 hover:-translate-y-0.5 transition-all focus:ring-4 focus:ring-primary-200"
              >
                Register as {isOwner ? 'Owner' : 'Tenant'}
                <FiArrowRight size={18} />
              </button>
            </div>
          </form>

          <p className="mt-8 text-center text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary-600 hover:text-primary-800 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
