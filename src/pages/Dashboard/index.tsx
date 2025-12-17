import React, { JSX, useState } from "react";
import { Select } from "antd";
import {
  FaArrowTrendDown,
  FaArrowTrendUp,
  FaArrowRight,
  FaArrowUp,
} from "react-icons/fa6";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

// Type definitions
interface TransactionDataItem {
  type: "successful" | "pending" | "failed";
  value: number;
  color: string;
}

interface RecentTransaction {
  id: number;
  name: string;
  amount: string;
  type: "successful" | "pending" | "failed";
  date: string;
}

interface RecentCustomer {
  id: number;
  name: string;
  accountNum: string;
  email: string;
}

interface PercentageChange {
  value: string;
  trend: "increase" | "decrease";
}

// Enhanced chart data interface
interface ChartDataItem {
  name: string;
  balance: number;
  period: string;
  fullLabel: string;
  trend?: "up" | "down";
  change?: number;
}

const Dashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<
    "annually" | "quarterly" | "biquarterly"
  >("annually");
  const [selectedQuarter, setSelectedQuarter] = useState("1");
  const [selectedMonth, setSelectedMonth] = useState<string>("january");
  const [selectedYear, setSelectedYear] = useState<string>("2024");
  const [activeBar, setActiveBar] = useState<number | null>(null);

  // Enhanced chart data with full figures
  const enhancedChartData = [
    { value: 45230, trend: "up", change: 12 },
    { value: 39850, trend: "down", change: 8 },
    { value: 51200, trend: "up", change: 15 },
    { value: 52800, trend: "up", change: 5 },
    { value: 36500, trend: "down", change: 10 },
    { value: 35800, trend: "down", change: 3 },
    { value: 29500, trend: "down", change: 18 },
    { value: 48500, trend: "up", change: 22 },
    { value: 58200, trend: "up", change: 25 },
    { value: 54800, trend: "down", change: 7 },
    { value: 45200, trend: "down", change: 12 },
    { value: 61200, trend: "up", change: 30 },
  ];

  const accountBalance = 45230.5;
  const originalMaxY = Math.max(...enhancedChartData.map(item => item.value)) * 1.2;
  const yAxisSteps = 4;
  const roundedInterval = Math.ceil(originalMaxY / yAxisSteps / 1000) * 1000;
  const niceMaxY = roundedInterval * yAxisSteps;
  const ticks = Array.from(
    { length: yAxisSteps + 1 },
    (_, i) => i * roundedInterval
  );

  // Enhanced period labels
  const getPeriodLabels = (): { name: string; period: string; fullLabel: string }[] => {
    switch (selectedPeriod) {
      case "annually":
        return [
          { name: "JAN", period: "January", fullLabel: "January 2024" },
          { name: "FEB", period: "February", fullLabel: "February 2024" },
          { name: "MAR", period: "March", fullLabel: "March 2024" },
          { name: "APR", period: "April", fullLabel: "April 2024" },
          { name: "MAY", period: "May", fullLabel: "May 2024" },
          { name: "JUN", period: "June", fullLabel: "June 2024" },
          { name: "JUL", period: "July", fullLabel: "July 2024" },
          { name: "AUG", period: "August", fullLabel: "August 2024" },
          { name: "SEP", period: "September", fullLabel: "September 2024" },
          { name: "OCT", period: "October", fullLabel: "October 2024" },
          { name: "NOV", period: "November", fullLabel: "November 2024" },
          { name: "DEC", period: "December", fullLabel: "December 2024" },
        ];
      case "quarterly":
        return Array.from({ length: 12 }, (_, i) => ({
          name: `W${i + 1}`,
          period: `Week ${i + 1}`,
          fullLabel: `Week ${i + 1}, Q${selectedQuarter} 2024`,
        }));
      case "biquarterly":
        return Array.from({ length: 12 }, (_, i) => ({
          name: `D${i + 1}`,
          period: `Day ${i + 1}`,
          fullLabel: `Day ${i + 1}, Bi-quarter ${selectedQuarter} 2024`,
        }));
      default:
        return Array.from({ length: 12 }, (_, i) => ({
          name: `P${i + 1}`,
          period: `Period ${i + 1}`,
          fullLabel: `Period ${i + 1} 2024`,
        }));
    }
  };

  const periodLabels = getPeriodLabels();
  const data: ChartDataItem[] = enhancedChartData.map((item, index) => ({
    ...periodLabels[index],
    balance: item.value,
    trend: item.trend as "up" | "down",
    change: item.change,
  }));

  const transactionData: TransactionDataItem[] = [
    { type: "successful", value: 65, color: "bg-green-600" },
    { type: "pending", value: 20, color: "bg-amber-500" },
    { type: "failed", value: 15, color: "bg-red-500" },
  ];

  const recentTransactions: RecentTransaction[] = [
    {
      id: 1,
      name: "Netflix Subscription",
      amount: "-15.99",
      type: "successful",
      date: "2 hours ago",
    },
    {
      id: 2,
      name: "Salary Deposit",
      amount: "+3500.00",
      type: "successful",
      date: "1 day ago",
    },
    {
      id: 3,
      name: "Amazon Purchase",
      amount: "-89.50",
      type: "pending",
      date: "2 days ago",
    },
    {
      id: 4,
      name: "Transfer to John",
      amount: "-200.00",
      type: "failed",
      date: "3 days ago",
    },
  ];

  // Additional mock data for pending and failed transactions
  const pendingTransactions: RecentTransaction[] = [
    {
      id: 5,
      name: "Grocery Purchase",
      amount: "-45.67",
      type: "pending",
      date: "4 hours ago",
    },
    {
      id: 6,
      name: "Utility Bill",
      amount: "-120.00",
      type: "pending",
      date: "1 day ago",
    },
    {
      id: 7,
      name: "Online Order",
      amount: "-75.30",
      type: "pending",
      date: "2 days ago",
    },
    {
      id: 8,
      name: "Online Order",
      amount: "-75.30",
      type: "pending",
      date: "2 days ago",
    },
  ];

  const failedTransactions: RecentTransaction[] = [
    {
      id: 9,
      name: "Bank Transfer",
      amount: "-500.00",
      type: "failed",
      date: "5 hours ago",
    },
    {
      id: 10,
      name: "Subscription Renewal",
      amount: "-29.99",
      type: "failed",
      date: "2 days ago",
    },
    {
      id: 11,
      name: "International Payment",
      amount: "-150.00",
      type: "failed",
      date: "3 days ago",
    },
    {
      id: 12,
      name: "International Payment",
      amount: "-150.00",
      type: "failed",
      date: "3 days ago",
    },
  ];

  const recentCustomers: RecentCustomer[] = [
    {
      id: 1,
      name: "John Doe",
      accountNum: "123456789",
      email: "john@example.com",
    },
    {
      id: 2,
      name: "Jane Smith",
      accountNum: "987654321",
      email: "jane@example.com",
    },
    {
      id: 3,
      name: "Alice Johnson",
      accountNum: "456789123",
      email: "alice@example.com",
    },
    {
      id: 4,
      name: "Bob Brown",
      accountNum: "789123456",
      email: "bob@example.com",
    },
  ];

  // Mock percentage change data based on filters
  const getPercentageChange = (): PercentageChange => {
    return {
      value: "12.5%",
      trend: "increase",
    };
  };

  const percentageChange = getPercentageChange();

  // Enhanced Custom Tooltip with proper weight
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataItem = data.find(item => item.name === label);
      return (
        <div className="custom-tooltip bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-semibold text-gray-800 mb-2">
            {dataItem?.fullLabel}
          </p>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">
              Balance:
            </span>
            <span className="text-base font-semibold text-green-600 ml-3">
              ${payload[0].value.toLocaleString("en-US", { 
                minimumFractionDigits: 2, 
                maximumFractionDigits: 2 
              })}
            </span>
          </div>
          {dataItem?.change && (
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Change:</span>
              <div className={`flex items-center ${dataItem.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                {dataItem.trend === 'up' ? (
                  <FaArrowTrendUp className="mr-1 text-sm" />
                ) : (
                  <FaArrowTrendDown className="mr-1 text-sm" />
                )}
                <span className="font-semibold text-sm">
                  {dataItem.change}%
                </span>
              </div>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // Custom XAxis tick component with proper weight
  const CustomXAxisTick = ({ x, y, payload }: any) => {
    return (
      <g transform={`translate(${x},${y})`}>
        <text 
          x={0} 
          y={0} 
          dy={16} 
          textAnchor="middle" 
          fill="#374151" 
          className="text-sm font-semibold"
          fontWeight="600"
        >
          {payload.value}
        </text>
      </g>
    );
  };

  // Custom YAxis tick component with full figures and proper weight
  const CustomYAxisTick = ({ x, y, payload }: any) => {
    const value = payload.value;
    
    return (
      <g transform={`translate(${x},${y})`}>
        <text 
          x={-10} 
          y={0} 
          textAnchor="end" 
          fill="#374151" 
          className="text-sm font-semibold"
          fontWeight="600"
        >
          ${value.toLocaleString('en-US')}
        </text>
        <line 
          x1={0} 
          y1={0} 
          x2={-5} 
          y2={0} 
          stroke="#e5e7eb" 
          strokeWidth={1}
        />
      </g>
    );
  };

  // Format currency with large amount and small decimals
  const formatCurrency = (amount: number): JSX.Element => {
    const formatted = amount.toFixed(2);
    const [dollars, cents] = formatted.split(".");
    const dollarsWithComma = parseInt(dollars, 10).toLocaleString("en-US");

    return (
      <span className="flex account-balance">
        <span className="text-xl font-bold text-gray-900">$</span>
        <div>
          <span className="text-4xl font-bold text-gray-900">
            {dollarsWithComma}
          </span>
          <span className="text-md text-gray-400">.{cents}</span>
        </div>
      </span>
    );
  };

  // Format transaction amount with proper styling
  const formatTransactionAmount = (
    amount: string,
    type: "successful" | "pending" | "failed"
  ): JSX.Element => {
    const isPositive = amount.startsWith("+");
    const cleanedAmount = amount.replace("+", "").replace("-", "");
    const parts = cleanedAmount.split(".");
    const dollars = parts[0];
    const cents = parts[1] || "00";
    const dollarsWithComma = parseInt(dollars, 10).toLocaleString("en-US");

    const amountColor =
      type === "successful"
        ? isPositive
          ? "text-green-600"
          : "text-gray-900"
        : type === "pending"
        ? "text-amber-600"
        : "text-red-600";

    return (
      <span className={`font-semibold ${amountColor}`}>
        {isPositive ? "+" : "-"}
        <span className="text-xs">$</span>
        <span className="text-md">{dollarsWithComma}</span>
        <span className="text-xs">.{cents}</span>
      </span>
    );
  };

  const getTypeColor = (type: "successful" | "pending" | "failed"): string => {
    switch (type) {
      case "successful":
        return "text-green-600 bg-green-100 border border-green-200";
      case "pending":
        return "text-amber-600 bg-amber-50 border border-amber-200";
      case "failed":
        return "text-red-600 bg-red-50 border border-red-200";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getViewAllButtonColor = (): string => {
    return "bg-green-500";
  };

  const getEscalateButtonColor = (type: "pending" | "failed"): string => {
    switch (type) {
      case "pending":
        return "bg-amber-500";
      case "failed":
        return "bg-red-500";
      default:
        return "bg-blue-500";
    }
  };

  // Render transaction list with escalate button
  const renderTransactionList = (
    transactions: RecentTransaction[],
    title: string,
    type: "pending" | "failed"
  ) => (
    <div className="bg-white rounded-lg shadow-sm p-4 overflow-hidden">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-md font-semibold text-gray-900">{title}</h3>
        <button className="relative overflow-hidden text-green-500 hover:text-green-600 font-semibold underline text-sm px-3 py-1 rounded">
          <span className="relative z-10">View All</span>
          <div
            className={`absolute inset-0 ${getViewAllButtonColor()} w-0 group-hover:w-full transition-all duration-300 ease-out`}
          ></div>
        </button>
      </div>
      <div className="space-y-0">
        {transactions.map((transaction, index) => (
          <div key={transaction.id}>
            <div className="flex justify-between items-center py-3 hover:bg-gray-50 rounded-lg transition-colors duration-200">
              <div className="flex items-center gap-3">
                <div>
                  <div className="font-medium text-sm text-gray-900">
                    {transaction.name}
                  </div>
                   <div className="text-xs text-gray-500">
                    {transaction.date}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div>
                    {formatTransactionAmount(
                      transaction.amount,
                      transaction.type
                    )}
                  </div>
                </div>
                <div className="relative group inline-block">
                  <button className="relative overflow-hidden border border-gray-300 text-gray-600 hover:text-white text-xs p-1 rounded-md flex items-center justify-center w-8 h-8 hover:shadow-md transition-shadow duration-200">
                    <span className="flex items-center justify-center z-10">
                      <FaArrowUp className="w-4 h-4" />
                    </span>
                    <div
                      className={`absolute inset-0 ${getEscalateButtonColor(
                        type
                      )} w-0 group-hover:w-full transition-all duration-300 ease-out`}
                    ></div>
                    <div
                      className={`absolute inset-0  opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out`}
                    ></div>
                  </button>
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-gray-800 text-white text-xs font-medium rounded-md shadow-lg hidden group-hover:block whitespace-nowrap">
                    Escalate
                  </span>
                </div>
              </div>
            </div>
            {index < transactions.length - 1 && (
              <div className="border-t border-gray-200"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // Get initials from name
  const getInitials = (name: string): string => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="min-h-screen flex flex-col gap-6">
      {/* Existing Top Sections */}
      <div className="flex gap-6">
        {/* Left Section - 70% */}
        <div className="flex flex-col w-[70%]">
          <h3 className="text-xl font-bold text-gray-900 my-2">
            Balance Overview
          </h3>

          <div className="flex flex-col justify-between pt-4 bg-white rounded-lg p-4 h-full shadow-sm">
            {/* Top Section - Account Balance and Filters */}
            <div className="flex flex-wrap justify-between items-center">
              <div className="">
                <div className="flex items-center gap-3 mt-1">
                  <div className=" ">{formatCurrency(accountBalance)}</div>
                  {/* Percentage Change Tag */}
                  <div className="h-full">
                    <div
                      className={`flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        percentageChange.trend === "increase"
                          ? "bg-green-100 border !border-green-700 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      <span
                        className={
                          percentageChange.trend === "increase"
                            ? "mr-1"
                            : "mr-1 transform rotate-180"
                        }
                      >
                        {percentageChange.trend === "increase" ? (
                          <FaArrowTrendUp />
                        ) : (
                          <FaArrowTrendDown />
                        )}
                      </span>
                      {percentageChange.value}{" "}
                      {selectedPeriod === "annually"
                        ? "vs last year"
                        : selectedPeriod === "quarterly"
                        ? "vs last quarter"
                        : "vs last period"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="flex gap-3">
                {/* Period Filter */}
                <div className="flex gap-2">
                  <Select
                    value={selectedPeriod}
                    onChange={(value) =>
                      setSelectedPeriod(
                        value as "annually" | "quarterly" | "biquarterly"
                      )
                    }
                    className="!text-green-700"
                  >
                    <Select.Option value="annually">Annually</Select.Option>
                    <Select.Option value="quarterly">Quarterly</Select.Option>
                    <Select.Option value="biquarterly">
                      Biquarterly
                    </Select.Option>
                  </Select>
                  {selectedPeriod === "quarterly" && (
                    <Select
                      value={selectedQuarter}
                      onChange={setSelectedQuarter}
                    >
                      <Select.Option value="1">Quarter 1</Select.Option>
                      <Select.Option value="2">Quarter 2</Select.Option>
                      <Select.Option value="3">Quarter 3</Select.Option>
                      <Select.Option value="4">Quarter 4</Select.Option>
                    </Select>
                  )}
                </div>

                {/* Month Filter */}
                <Select value={selectedMonth} onChange={setSelectedMonth}>
                  <Select.Option value="january">January</Select.Option>
                  <Select.Option value="february">February</Select.Option>
                  <Select.Option value="march">March</Select.Option>
                  <Select.Option value="april">April</Select.Option>
                  <Select.Option value="may">May</Select.Option>
                  <Select.Option value="june">June</Select.Option>
                  <Select.Option value="july">July</Select.Option>
                  <Select.Option value="august">August</Select.Option>
                  <Select.Option value="september">September</Select.Option>
                  <Select.Option value="october">October</Select.Option>
                  <Select.Option value="november">November</Select.Option>
                  <Select.Option value="december">December</Select.Option>
                </Select>

                {/* Year Filter */}
                <Select value={selectedYear} onChange={setSelectedYear}>
                  <Select.Option value="2024">2024</Select.Option>
                  <Select.Option value="2023">2023</Select.Option>
                  <Select.Option value="2022">2022</Select.Option>
                  <Select.Option value="2021">2021</Select.Option>
                </Select>
              </div>
            </div>

            {/* Enhanced Bar Chart with proper spacing */}
            <div className="h-full w-full" style={{ height: '510px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={data} 
                  barGap={4} 
                  barCategoryGap={15}
                  margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                  onMouseMove={(state) => {
                    if (state.activeTooltipIndex !== undefined) {
                      setActiveBar(state.activeTooltipIndex);
                    }
                  }}
                  onMouseLeave={() => setActiveBar(null)}
                >
                  <defs>
                    <linearGradient
                      id="barGradient"
                      x1="0"
                      y1="1"
                      x2="0"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#005d30" stopOpacity={1} />
                      <stop offset="100%" stopColor="#02934b" stopOpacity={1} />
                    </linearGradient>
                    <linearGradient
                      id="barGradientHover"
                      x1="0"
                      y1="1"
                      x2="0"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#004a26" stopOpacity={1} />
                      <stop offset="100%" stopColor="#017a3f" stopOpacity={1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid 
                    vertical={false} 
                    stroke="#e5e7eb" 
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    fontSize={12}
                    tick={<CustomXAxisTick />}
                    height={50}
                  />
                  <YAxis
                    domain={[0, niceMaxY]}
                    ticks={ticks}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    width={80}
                    tick={<CustomYAxisTick />}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: "rgba(0, 93, 48, 0.1)" }}
                    animationDuration={300}
                  />
                  <Bar
                    dataKey="balance"
                    radius={[4, 4, 0, 0]}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  >
                    {data.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={activeBar === index ? "url(#barGradientHover)" : "url(#barGradient)"}
                        style={{
                          transition: 'all 0.3s ease',
                          transform: activeBar === index ? 'scale(1.05)' : 'scale(1)',
                        }}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Section - 30% */}
        <div className="w-[30%]">
          <h3 className="text-xl font-bold text-gray-900 my-2">
           Transactions Overview
          </h3>
          <div className="flex flex-col justify-between bg-white rounded-lg shadow-sm pt-4">
            {/* Pie Chart Section */}
            <div className="mb-4 pt-4 px-5">
              {/* Pie Chart Visualization */}
              <div className="flex items-center justify-center mb-6">
                <div
                  className="relative w-40 h-40 rounded-full"
                  style={{
                    background: `conic-gradient(
                      green 0% ${transactionData[0].value}%,
                      orange ${transactionData[0].value}% ${
                      transactionData[0].value + transactionData[1].value
                    }%,
                      red ${
                         transactionData[0].value + transactionData[1].value
                       }% 100%
                    )`,
                  }}
                >
                  <div className="absolute inset-4 bg-white rounded-full"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">
                        100%
                      </div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legends */}
              <div className="space-y-1">
                {transactionData.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-1 hover:bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-2 h-2 rounded-full ${item.color} mr-3`}
                      ></div>
                      <span className="text-xs font-medium text-gray-700 capitalize">
                        {item.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${getTypeColor(
                          item.type
                        )}`}
                      >
                        {item.value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-200 mb-4"></div>

            {/* Recent Transactions */}
            <div className="h-full px-5">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-md font-semibold text-gray-900 ">
                  Recents
                </h3>
                <button className="relative overflow-hidden border border-gray-400 text-gray-700 text-sm px-3 py-1 rounded group hover:text-white">
                  <span className="relative z-10 ">View All</span>
                  <div
                    className={`absolute inset-0 ${getViewAllButtonColor()} w-0 group-hover:w-full transition-all duration-300 ease-out`}
                  ></div>
                </button>
              </div>
              <div className="space-y-0">
                {recentTransactions.map((transaction, index) => (
                  <div key={transaction.id}>
                    <div className="flex justify-between items-start py-3 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium text-sm text-gray-900">
                            {transaction.name}
                          </div>
                          <div
                            className={`text-xs w-fit mt-0.5 px-2 py-0.5 rounded-full capitalize ${getTypeColor(
                              transaction.type
                            )}`}
                          >
                            {transaction.type}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="">
                          {formatTransactionAmount(
                            transaction.amount,
                            transaction.type
                          )}
                        </div>
                        <div className="text-xs text-gray-500">
                          {transaction.date}
                        </div>
                      </div>
                    </div>
                    {/* Divider line - don't show after last item */}
                    {index < recentTransactions.length - 1 && (
                      <div className="border-t border-gray-200"></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Bottom Sections */}
      <div className="flex gap-6">
        {/* New Left Section - 70%, divided into two */}
        <div className="w-[70%] flex gap-6">
          {/* Recent Pending Transactions */}
          <div className="w-1/2">
            {renderTransactionList(
              pendingTransactions,
              "Pending Transactions",
              "pending"
            )}
          </div>

          {/* Recent Failed Transactions */}
          <div className="w-1/2">
            {renderTransactionList(
              failedTransactions,
              "Failed Transactions",
              "failed"
            )}
          </div>
        </div>

        {/* New Right Section - 30%, Recent Customers */}
        <div className="w-[30%]">
          <div className="bg-white rounded-lg shadow-sm pt-4 px-4 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-md font-semibold text-gray-900">
                Recent Customers
              </h3>
            </div>
            <div className="space-y-0">
              {recentCustomers.map((customer, index) => (
                <div key={customer.id}>
                  <div className="flex justify-between items-center py-3 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-700 flex items-center justify-center text-white font-medium">
                        {getInitials(customer.name)}
                      </div>
                      <div className="flex flex-col">
                        <div className="font-medium text-sm text-gray-900">
                          {customer.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          Account: {customer.accountNum}
                        </div>
                      </div>
                    </div>
                    <button className="relative overflow-hidden border border-gray-400 text-gray-700 rounded p-1 group">
                      <span className="relative z-10">
                        <FaArrowRight />
                      </span>
                      <div
                        className={`absolute inset-0 bg-green-500 w-0 group-hover:w-full transition-all duration-300 ease-out`}
                      ></div>
                    </button>
                  </div>
                  {index < recentCustomers.length - 1 && (
                    <div className="border-t border-gray-200"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;