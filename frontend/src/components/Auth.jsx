
import { useState } from 'react';

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle registration and login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');
    setLoading(true);

    const endpoint = isLogin
      ? 'http://127.0.0.1:8000/api/auth/login'
      : 'http://127.0.0.1:8000/api/auth/register';

    const data = isLogin
      ? {
          username: formData.username,
          password: formData.password,
        }
      : formData;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMessage = Object.values(result)
          .flat()
          .join(' ');

        throw new Error(errorMessage || 'Something went wrong');
      }

      if (isLogin) {
        localStorage.setItem('access', result.access);
        localStorage.setItem('refresh', result.refresh);

        onLogin(result.access);
      } else {
        setMessage('Registration successful! Please login.');

        setIsLogin(true);

        setFormData({
          username: formData.username,
          email: '',
          password: '',
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">

        <h2 className="text-3xl font-bold text-center text-violet-400">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>

        <p className="text-slate-400 text-center mt-3">
          {isLogin
            ? 'Login to continue to Eventify'
            : 'Register to discover and book events'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">

          <div>
            <label className="block mb-2 text-slate-300">
              Username
            </label>

            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-violet-500"
              placeholder="Enter username"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block mb-2 text-slate-300">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-violet-500"
                placeholder="Enter email"
              />
            </div>
          )}

          <div>
            <label className="block mb-2 text-slate-300">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-violet-500"
              placeholder="Enter password"
            />
          </div>

          {message && (
            <p className="text-green-400 text-sm">
              {message}
            </p>
          )}

          {error && (
            <p className="text-red-400 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-lg py-3 font-semibold"
          >
            {loading
              ? 'Please wait...'
              : isLogin
                ? 'Login'
                : 'Register'}
          </button>

        </form>

        <p className="text-center text-slate-400 mt-6">
          {isLogin
            ? "Don't have an account?"
            : 'Already have an account?'}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage('');
              setError('');
            }}
            className="text-violet-400 ml-2 hover:underline"
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>

      </div>
    </div>
  );
}

export default Auth;
