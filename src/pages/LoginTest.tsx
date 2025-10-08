import React, { useState } from 'react';
import { authService } from '../services/authService';

const LoginTest: React.FC = () => {
  const [username, setUsername] = useState('prof_anderson');
  const [password, setPassword] = useState('password123');
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testLogin = async () => {
    setLoading(true);
    setResult('');
    
    try {
      console.log('Testing login with:', { username, password });
      
      const response = await authService.login({ username, password });
      console.log('Login successful:', response);
      
      setResult(`✅ Login successful! 
Role: ${response.role}
User ID: ${response.userId}
Name: ${response.name}
Token: ${response.token.substring(0, 20)}...`);
      
    } catch (error: any) {
      console.error('Login failed:', error);
      setResult(`❌ Login failed: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testAPI = async () => {
    try {
      const response = await fetch('http://localhost:8085/api/auth/check');
      const text = await response.text();
      setResult(`API Check: ${response.status} - ${text}`);
    } catch (error: any) {
      setResult(`❌ API Check failed: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-6 text-center">Login Test</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={testLogin}
              disabled={loading}
              className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-blue-300"
            >
              {loading ? 'Testing...' : 'Test Login'}
            </button>
            
            <button
              onClick={testAPI}
              className="flex-1 bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600"
            >
              Test API
            </button>
          </div>
          
          {result && (
            <div className="mt-4 p-4 bg-gray-50 rounded-md">
              <pre className="text-sm whitespace-pre-wrap">{result}</pre>
            </div>
          )}
        </div>
        
        <div className="mt-6 text-sm text-gray-600">
          <h3 className="font-semibold mb-2">Bootstrap Users:</h3>
          <ul className="space-y-1">
            <li>• admin / admin123 (Admin)</li>
            <li>• john_doe / password123 (Professor)</li>
            <li>• jane_smith / password123 (Professor)</li>
            <li>• prof_anderson / password123 (Professor)</li>
            <li>• dr_thomas / password123 (Professor)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginTest;

