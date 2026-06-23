import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await register(name, email, password, phone);
      toast.success('Registration successful! Welcome to QueueLess.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-4 bg-brand-bgDark relative">
      <div className="absolute top-1/4 left-1/3 w-64 h-64 bg-brand-secondary/5 rounded-full blur-[80px]" />

      <div className="w-full max-w-md glass-card rounded-2xl p-8 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-brand-primary p-3 rounded-xl text-white mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">Create Account</h2>
          <p className="text-sm text-gray-400 mt-1">Get virtual queue numbers instantly</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Input
            id="name"
            type="text"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error && !name ? 'Name is required' : ''}
            required
          />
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
            id="phone"
            type="tel"
            label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={error && !phone ? 'Phone is required' : ''}
            required
          />
          <Input
            id="password"
            type="password"
            label="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error && password.length > 0 && password.length < 6 ? 'Password is too short' : ''}
            required
          />

          {error && name && email && phone && password && (
            <div className="text-xs text-brand-danger text-center animate-shake border border-brand-danger/10 bg-brand-danger/5 py-2 px-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <Button
            type="submit"
            loading={loading}
            className="w-full py-3"
          >
            Sign Up
          </Button>
        </form>

        <p className="text-sm text-gray-400 text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
