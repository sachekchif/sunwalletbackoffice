import { Control, Controller, FieldError, RegisterOptions } from "react-hook-form";
import { Input, InputProps } from "antd";
import { useState } from "react";
import { EyeInvisibleOutlined, EyeOutlined } from "@ant-design/icons";

interface InputFieldProps extends InputProps {
  control: Control<any>;
  name: string;
  label?: string;
  errors?: FieldError;
  isPassword?: boolean;
  rules?: RegisterOptions; // Add this line
}

export const InputField = ({
  control,
  name,
  label,
  errors,
  isPassword = false,
  rules, // Add this line
  ...rest
}: InputFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={name} className="block text-gray-700 mb-1">
          {label}
        </label>
      )}
      <Controller
        name={name}
        control={control}
        rules={rules} // Pass rules to Controller
        render={({ field }) => (
          <div className="relative">
            {isPassword ? (
              <Input.Password
              size="large"
                {...field}
                {...rest}
                id={name}
                status={errors ? "error" : ""}
                className="w-full !p-3"
                visibilityToggle={{
                  visible: showPassword,
                  onVisibleChange: setShowPassword,
                }}
                iconRender={(visible) =>
                  visible ? (
                    <EyeOutlined className="text-gray-500" />
                  ) : (
                    <EyeInvisibleOutlined className="text-gray-500" />
                  )
                }
              />
            ) : (
              <Input
                {...field}
                {...rest}
                id={name}
                size="large"
                status={errors ? "error" : ""}
                className="w-full !p-3"
              />
            )}
          </div>
        )}
      />
      {errors && (
        <p className="text-red-500 text-xs mt-1">{errors.message}</p>
      )}
    </div>
  );
};