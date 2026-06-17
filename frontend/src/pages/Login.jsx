import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import api from '../services/api';
import { loginSuccess } from '../store/authSlice';
import { BarChart3, Mail, Lock, ArrowRight, UserPlus } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Required'),
      password: Yup.string().min(6, 'Must be 6 characters or more').required('Required'),
      ...(!isLogin && { name: Yup.string().required('Required') }),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const endpoint = isLogin ? '/auth/login' : '/auth/register';
        const payload = isLogin 
          ? { email: values.email, password: values.password }
          : { name: values.name, email: values.email, password: values.password };

        const response = await api.post(endpoint, payload);
        
        if (isLogin) {
          dispatch(loginSuccess(response));
          toast.success('Login successful!');
          navigate('/');
        } else {
          toast.success('Registration successful! Please log in.');
          setIsLogin(true);
        }
      } catch (err) {
        toast.error(err || 'Authentication failed');
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
      <Helmet><title>{isLogin ? 'Login' : 'Register'} | Analytics Portal</title></Helmet>
      
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/20">
            <BarChart3 className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Analytics Portal</h1>
          <p className="text-slate-400">Sign in to access your dashboard</p>
        </div>

        <div className="glass-card rounded-3xl p-8">
          <div className="flex gap-2 p-1 bg-black/30 rounded-xl mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${isLogin ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25' : 'text-slate-400 hover:text-white'}`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${!isLogin ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25' : 'text-slate-400 hover:text-white'}`}
            >
              Register
            </button>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    {...formik.getFieldProps('name')}
                    className="w-full glass-input rounded-xl py-3 pl-4 pr-10 text-sm"
                    placeholder="John Doe"
                  />
                  {formik.touched.name && formik.errors.name && <div className="text-red-400 text-xs mt-1">{formik.errors.name}</div>}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  {...formik.getFieldProps('email')}
                  className="w-full glass-input rounded-xl py-3 pl-4 pr-10 text-sm"
                  placeholder="admin@example.com"
                />
                <Mail className="absolute right-4 top-3.5 w-4 h-4 text-slate-500" />
              </div>
              {formik.touched.email && formik.errors.email && <div className="text-red-400 text-xs mt-1">{formik.errors.email}</div>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">Password</label>
              <div className="relative">
                <input
                  type="password"
                  {...formik.getFieldProps('password')}
                  className="w-full glass-input rounded-xl py-3 pl-4 pr-10 text-sm"
                  placeholder="••••••••"
                />
                <Lock className="absolute right-4 top-3.5 w-4 h-4 text-slate-500" />
              </div>
              {formik.touched.password && formik.errors.password && <div className="text-red-400 text-xs mt-1">{formik.errors.password}</div>}
            </div>

            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 mt-4"
            >
              {formik.isSubmitting ? 'Loading...' : isLogin ? 'Sign In' : 'Create Account'}
              {isLogin ? <ArrowRight className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
