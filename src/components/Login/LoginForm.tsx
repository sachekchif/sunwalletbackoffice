// @ts-nocheck
import { Button } from "antd";
import {
  MailOutlined,
  LockOutlined,
  DashboardOutlined,
} from "@ant-design/icons";
import { InputField } from "../CustomInput/InputField";


interface LoginFormProps {
  control: any;
  errors: any;
  loading: boolean;
  onSubmit: () => void;
  handleSubmit: any;
}

const 
LoginForm = ({
  control,
  errors,
  loading,
  onSubmit,
  handleSubmit,
}: LoginFormProps) => {
  return (
    <>
      <div className="text-start mb-8">
        <h2 className="text-gray-800 text-3xl font-bold mb-1">
          Welcome, Please Login
        </h2>
        <p className="text-gray-500">
          Access your API keys, documentation, and integration tools
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col w-full gap-6">
        <div>
          <div className="flex flex-col gap-4">
            <InputField
              control={control}
              name="email"
              label="Email Address"
              rules={{
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              }}
              errors={errors.email}
              placeholder="your@company.com"
              className="border border-gray-300 rounded-lg px-4 h-12 focus:border-blue-500"
              inputClassName="bg-transparent"
              prefix={<MailOutlined className="text-gray-400 mr-2" />}
            />

            <InputField
              control={control}
              name="password"
              label="Password"
              isPassword={true}
              rules={{
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
              }}
              errors={errors.password}
              placeholder="••••••••"
              className="border border-gray-300 rounded-lg px-4 h-12 focus:border-blue-500"
              inputClassName="bg-transparent"
              prefix={<LockOutlined className="text-gray-400 mr-2" />}
            />
          </div>

          <div className="flex justify-end items-center">
            <a href="/forgot-password" className="!text-green-700 font-medium text-sm !underline">
              Forgot password?
            </a>
          </div>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={loading}
          className="rounded-lg font-medium mt-2 !bg-[#01491d] !p-6"
        >
          {loading ? "Signing in..." : "Login"}
        </Button>
      </form>

      
    </>
  );
};

export default LoginForm;
