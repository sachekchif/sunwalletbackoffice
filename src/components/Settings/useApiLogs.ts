// @ts-nocheck
import { useState } from 'react';
import { message } from 'antd';
import { ApiLog } from '../../types/api.types';

interface Filters {
  dateRange?: [string, string];
  endpoint?: string;
  statusCode?: string;
  requestId?: string;
}

export const useApiLogs = () => {
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<Filters>({});

  // Mock data - in a real app this would come from an API
  const mockLogs: ApiLog[] = [
    {
      requestId: 'req_1234567890abcdef',
      endpoint: '/v1/charges',
      method: 'POST',
      statusCode: 200,
      timestamp: '2023-06-20T14:30:22Z',
      duration: 125,
      ipAddress: '192.168.1.1',
      requestHeaders: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer sk_test_...',
      },
      requestBody: {
        amount: 1000,
        currency: 'usd',
        source: 'tok_visa',
      },
      responseHeaders: {
        'Content-Type': 'application/json',
      },
      responseBody: {
        id: 'ch_123',
        amount: 1000,
        currency: 'usd',
        status: 'succeeded',
      },
    },
    // More mock logs...
  ];

  const fetchLogs = async (filters: Filters = {}) => {
    setLoading(true);
    try {
      // Simulate API call with filters
      await new Promise(resolve => setTimeout(resolve, 800));
      
      let filteredLogs = [...mockLogs];
      
      if (filters.dateRange) {
        filteredLogs = filteredLogs.filter(log => {
          const logDate = new Date(log.timestamp).getTime();
          return (
            logDate >= new Date(filters?.dateRange[0]).getTime() &&
            logDate <= new Date(filters?.dateRange[1]).getTime()
          );
        });
      }
      
      if (filters.endpoint) {
        filteredLogs = filteredLogs.filter(log => 
          log.endpoint.toLowerCase().includes(filters.endpoint!.toLowerCase())
        );
      }
      
      if (filters.statusCode) {
        filteredLogs = filteredLogs.filter(log => 
          log.statusCode.toString() === filters.statusCode
        );
      }
      
      if (filters.requestId) {
        filteredLogs = filteredLogs.filter(log => 
          log.requestId.includes(filters.requestId!)
        );
      }
      
      setLogs(filteredLogs);
    } catch (error) {
      message.error('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (values: Filters) => {
    setFilters(values);
    fetchLogs(values);
  };

  const handleReset = () => {
    setFilters({});
    fetchLogs();
  };

  const refreshLogs = () => {
    fetchLogs(filters);
  };

  const downloadLogs = () => {
    // In a real app, this would generate a CSV or call an export API
    message.success('Export started - check your downloads');
  };

  // Load initial data
  useState(() => {
    fetchLogs();
  }, []);

  return {
    logs,
    loading,
    filters,
    handleFilter,
    handleReset,
    refreshLogs,
    downloadLogs,
  };
};