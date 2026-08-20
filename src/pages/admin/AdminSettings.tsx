import React, { useState, useEffect } from 'react';
import { ShieldCheck, RefreshCw, Server, Info, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../../services/apiClient';

export const AdminSettings: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    apiRequest<any[]>('/api/audit-logs')
      .then(data => setLogs(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      
      <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#2C221E] flex items-center gap-2">
          <Server className="w-4 h-4 text-[#8C6D58]" /> Studio System Audit Log
        </h2>

        <div className="bg-[#FAF8F5] p-4 rounded border border-[#E8D8CE] max-h-80 overflow-y-auto space-y-2 font-mono text-[11px]">
          {logs.length === 0 ? (
            <p className="text-gray-500">No logs recorded yet.</p>
          ) : (
            logs.slice(0, 30).map((log, i) => (
              <div key={i} className="flex gap-3 text-[#2C221E] border-b border-gray-200 pb-1">
                <span className="text-[#8C6D58]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                <span className="font-bold">{log.action}:</span>
                <span className="text-gray-600">{JSON.stringify(log.details)}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-[#E8D8CE] space-y-3 text-xs text-[#68584E]">
        <h3 className="font-bold text-[#2C221E] uppercase">Atelier Environment Config</h3>
        <p>• Data Store: In-Memory / Persistent File Sync Enabled</p>
        <p>• Razorpay Integration: Active Sandbox Mock Verification</p>
        <p>• Currency Format: INR (₹ - Pan-India & International Shipping Enabled)</p>
      </div>

    </div>
  );
};
