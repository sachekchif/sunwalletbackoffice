import { useState } from "react";
import { Button, Typography, Space, Alert } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import CustomOtpInput from "../CustomInput/otpInput";

const { Text } = Typography;

interface OtpVerificationProps {
  email: string;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  loading: boolean;
  error?: string;
}

 const OtpVerification = ({
  onVerify,
  onResend,
  loading,
  error,
}: OtpVerificationProps) => {
  const [otp, setOtp] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onVerify(otp);
  };

  return (
    <div className="bg-white">
      <div className="text-center mb-6">
        <h2 className="text-gray-800 text-3xl font-bold mb-1">
          Verify Your Identity
        </h2>
        <p className="text-gray-500">
          We've sent a 4-digit code to <span className="font-semibold text-gray-6=700">samuelchif1245@gmail.com </span>
        </p>
      </div>

      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          className="!mb-6"
          closable
        />
      )}

      <form onSubmit={handleSubmit}>
        <Space direction="vertical" size="large" className="w-full">
          <div>
            <CustomOtpInput
              value={otp}
              onChange={setOtp}
              length={4}
              inputProps={{
                className: "!w-14 !h-14 flex justify-center !text-2xl", // Larger boxes
              }}
            />
          </div>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            disabled={otp.length !== 4}
            className="h-12 font-medium text-base !bg-green-800"
          >
            Verify
          </Button>

          <div className="text-center">
            <Text type="secondary">Didn't receive code?</Text>
            <Button
              type="link"
              onClick={onResend}
              icon={<ReloadOutlined />}
              className="p-0"
              disabled={loading}
            >
              Resend OTP
            </Button>
          </div>
        </Space>
      </form>
    </div>
  );
};

export default OtpVerification;