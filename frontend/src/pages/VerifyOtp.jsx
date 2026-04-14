import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROLE_REDIRECT = {
    CLIENT: '/dashboard/client',
    LAWYER: '/dashboard/lawyer',
    COURT_USER: '/dashboard/court',
    FINANCIAL_ADMIN: '/dashboard/finance',
    POLICE_STATION: '/dashboard/police',
};

const VerifyOtp = () => {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const aadhaarNumber = location.state?.aadhaarNumber;

    // Guard if user navigated here directly without aadhaar
    if (!aadhaarNumber) {
        navigate('/');
        return null;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!/^\d{4,8}$/.test(otp)) {
            setError('Please enter a valid OTP.');
            return;
        }

        setLoading(true);
        try {
            const { data } = await api.post('/auth/verify-otp', { aadhaarNumber, otp });
            login(data.user, data.token);
            const redirect = ROLE_REDIRECT[data.user.role] || '/dashboard/client';
            navigate(redirect, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError('');
        try {
            await api.post('/auth/request-otp', { aadhaarNumber });
            setError(''); // clear any prior error
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to resend OTP.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-green-100 rounded-full mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">Verify OTP</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        OTP sent to Aadhaar ending in{' '}
                        <span className="font-medium text-gray-700">
                            ****{aadhaarNumber.slice(-4)}
                        </span>
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            One-Time Password
                        </label>
                        <input
                            type="text"
                            maxLength={8}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            placeholder="Enter OTP"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-gray-800 placeholder-gray-400 tracking-widest text-center text-xl"
                            required
                            autoFocus
                        />
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                </svg>
                                Verifying...
                            </span>
                        ) : 'Verify & Login'}
                    </button>
                </form>

                <div className="flex items-center justify-between mt-5">
                    <button
                        onClick={() => navigate('/')}
                        className="text-sm text-gray-400 hover:text-gray-600 transition"
                    >
                        ← Change Aadhaar
                    </button>
                    <button
                        onClick={handleResend}
                        className="text-sm text-indigo-500 hover:text-indigo-700 font-medium transition"
                    >
                        Resend OTP
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VerifyOtp;
