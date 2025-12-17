import { Alert, Button, Switch, Tag, Tooltip } from "antd";
import { ThunderboltOutlined, ExperimentOutlined } from "@ant-design/icons";
import { useState } from "react";

interface EnvironmentToggleProps {
  currentMode: 'sandbox' | 'live';
  onToggle: (newMode: 'sandbox' | 'live') => Promise<void>;
}

export const EnvironmentToggle = ({ currentMode, onToggle }: EnvironmentToggleProps) => {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      await onToggle(currentMode === 'sandbox' ? 'live' : 'sandbox');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-6">
      <Alert
        message={
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium">Current Environment: </span>
              {currentMode === 'live' ? (
                <Tag icon={<ThunderboltOutlined />} color="green" className="ml-2">
                  Live Mode
                </Tag>
              ) : (
                <Tag icon={<ExperimentOutlined />} color="orange" className="ml-2">
                  Sandbox Mode
                </Tag>
              )}
              <span className="text-gray-500 ml-4">
                {currentMode === 'live'
                  ? 'Processing real transactions'
                  : 'Testing with simulated transactions'}
              </span>
            </div>
            <Tooltip title={`Switch to ${currentMode === 'sandbox' ? 'Live' : 'Sandbox'} mode`}>
              <Switch
                checked={currentMode === 'live'}
                onChange={handleToggle}
                loading={loading}
                checkedChildren="Live"
                unCheckedChildren="Sandbox"
                className="ml-4"
              />
            </Tooltip>
          </div>
        }
        type={currentMode === 'live' ? 'success' : 'warning'}
        showIcon
      />
    </div>
  );
};