import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      const loggedUser = await login(email, password);
      toast.success('Logged in successfully!');
      if (loggedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 bg-brand-bgDark relative">
      <div className="absolute top-1/4 left-1/3 w-64 h-64 bg-brand-primary/5 rounded-full blur-[80px]" />
      
      <div className="w-full max-w-md glass-card rounded-2xl p-8 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-brand-primary p-3 rounded-xl text-white mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
          <p className="text-sm text-gray-400 mt-1">Sign in to track your active queue tickets</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            id="email"
            type="email"
            label="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error && !email ? 'Email is required' : ''}
            required
          />
          <Input
            id="password"
            type="password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error && !password ? 'Password is required' : ''}
            required
          />
          
          {error && email && password && (
            <div className="text-xs text-brand-danger text-center animate-shake border border-brand-danger/10 bg-brand-danger/5 py-2 px-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <Button
            type="submit"
            loading={loading}
            className="w-full py-3"
          >
            Sign In
          </Button>
        </form>

        <p className="text-sm text-gray-400 text-center mt-6">
          New to QueueLess?{' '}
          <Link to="/register" className="text-brand-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
