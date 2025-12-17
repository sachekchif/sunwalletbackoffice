import { Card } from "antd";
import { ReactNode } from "react";

interface SummaryCardProps {
  title: string;
  value: string | number;
  description?: ReactNode;
  className?: string;
}

export const SummaryCard = ({
  title,
  value,
  description,
  className = "",
}: SummaryCardProps) => {
  return (
    <Card className={`h-full shadow-sm hover:shadow-md transition-shadow ${className}`}>
      <div className="flex flex-col">
        <div className="text-gray-500 font-bold">{title}</div>
        <div className="text-2xl font-bold text-gray-800 my-2">{value}</div>
        {description && <div className="text-sm">{description}</div>}
      </div>
    </Card>
  );
};