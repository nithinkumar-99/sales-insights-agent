import React, { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

const ConnectionTest: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'failed'>('testing');
  const [error, setError] = useState<string | null>(null);
  const [healthData, setHealthData] = useState<any>(null);

  useEffect(() => {
    testConnection();
  }, []);

  const testConnection = async () => {
    setConnectionStatus('testing');
    setError(null);
    
    try {
      const isConnected = await apiClient.testConnection();
      if (isConnected) {
        const health = await apiClient.healthCheck();
        setHealthData(health);
        setConnectionStatus('connected');
      } else {
        setConnectionStatus('failed');
        setError('Connection test failed');
      }
    } catch (err) {
      setConnectionStatus('failed');
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'testing': return 'text-yellow-600';
      case 'connected': return 'text-green-600';
      case 'failed': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'testing': return '🔄';
      case 'connected': return '✅';
      case 'failed': return '❌';
      default: return '❓';
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-2">Backend Connection Status</h3>
      
      <div className={`flex items-center gap-2 mb-2 ${getStatusColor()}`}>
        <span className="text-xl">{getStatusIcon()}</span>
        <span className="font-medium">
          {connectionStatus === 'testing' && 'Testing connection...'}
          {connectionStatus === 'connected' && 'Connected to backend'}
          {connectionStatus === 'failed' && 'Connection failed'}
        </span>
      </div>

      {healthData && (
        <div className="text-sm text-gray-600 mb-2">
          <p><strong>Status:</strong> {healthData.status}</p>
          <p><strong>Version:</strong> {healthData.version}</p>
          <p><strong>Environment:</strong> {healthData.environment}</p>
        </div>
      )}

      {error && (
        <div className="text-sm text-red-600 mb-2">
          <p><strong>Error:</strong> {error}</p>
        </div>
      )}

      <button
        onClick={testConnection}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
        disabled={connectionStatus === 'testing'}
      >
        {connectionStatus === 'testing' ? 'Testing...' : 'Test Connection'}
      </button>
    </div>
  );
};

export default ConnectionTest; 