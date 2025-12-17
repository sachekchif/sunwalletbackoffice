// @ts-nocheck
import { useNavigate } from "react-router-dom";
import { Table, Tag, Dropdown, Button, Input, Space } from "antd";
import {
  FilterOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { FaArrowRight } from "react-icons/fa6";
import dayjs from "dayjs";
import { useState } from "react";

interface Transaction {
  id: number;
  amount: number;
  status: "successful" | "pending" | "failed";
  date: string;
  customer: string;
  type: string;
  reference: string;
}

interface TransactionsTableProps {
  transactions: Transaction[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: string[];
  onStatusFilterChange: (filters: string[]) => void;
  expanded: boolean;
}

const TransactionsTable: React.FC<TransactionsTableProps> = ({
  transactions,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  expanded,
}) => {
  const navigate = useNavigate();

  const getStatusColor = (status: string): string => {
    const colors: { [key: string]: string } = {
      successful: "#13a348",
      pending: "#f4ab00",
      failed: "#d11212",
    };
    return colors[status] || "#d9d9d9";
  };

  // Filter transactions based on status and search
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesStatus =
      statusFilter.length === 0 || statusFilter.includes(transaction.status);
    const matchesSearch =
      transaction.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.reference.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const statusFilterItems = [
    {
      key: "successful",
      label: "Successful",
    },
    {
      key: "pending",
      label: "Pending",
    },
    {
      key: "failed",
      label: "Failed",
    },
  ];

  const handleStatusFilterChange = ({ key }: { key: string }) => {
    if (statusFilter.includes(key)) {
      onStatusFilterChange(statusFilter.filter((item) => item !== key));
    } else {
      onStatusFilterChange([...statusFilter, key]);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(e.target.value);
  };

  const transactionColumns = [
    {
      title: "Customer",
      dataIndex: "customer",
      key: "customer",
      width: 150,
      render: (customer: string) => (
        <span className="font-medium text-gray-900">{customer}</span>
      ),
    },
    {
      title: "Reference",
      dataIndex: "reference",
      key: "reference",
      width: 120,
      render: (reference: string) => (
        <span className="text-gray-600 font-mono text-sm">{reference}</span>
      ),
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      width: 100,
      render: (type: string) => (
        <Tag
          color={type === "Payment" ? "blue" : "orange"}
          className="capitalize !m-0 !rounded-full !text-xs !font-medium"
        >
          {type}
        </Tag>
      ),
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      render: (amount: number) => (
        <span className="font-semibold text-gray-900">
          ₦{amount.toLocaleString()}
        </span>
      ),
      width: 120,
      align: "right" as const,
      sorter: (a: Transaction, b: Transaction) => a.amount - b.amount,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag
          color={getStatusColor(status)}
          className="capitalize !m-0 !rounded-full !text-xs !font-medium !border-0 !px-3 !py-1"
        >
          {status}
        </Tag>
      ),
      width: 120,
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      width: 120,
      render: (date: string) => (
        <span className="text-gray-600 text-sm">
          {dayjs(date).format("MMM D, YYYY")}
        </span>
      ),
      sorter: (a: Transaction, b: Transaction) =>
        dayjs(a.date).unix() - dayjs(b.date).unix(),
      defaultSortOrder: "descend" as const,
    },
    {
      title: "Actions",
      key: "action",
      render: (_: any, record: Transaction) => (
        <div className="flex items-center gap-2">
          {/* View Button */}
          <button
            onClick={() => navigate(`/transactions/${record.id}`)}
            className="relative overflow-hidden flex items-center justify-center p-1.5 rounded-md 
               bg-transparent text-black border border-gray-300 group transition-all duration-300 hover:border-blue-500"
          >
            {/* Sliding blue background */}
            <span
              className="absolute inset-0 bg-blue-600 scale-x-0 group-hover:scale-x-100 origin-left 
                 transition-transform duration-500 ease-out rounded-md"
            ></span>

            {/* Icon */}
            <FaArrowRight
              size={16}
              className="relative z-10 transition-all duration-300 group-hover:text-white"
            />
          </button>

          {/* Report Button */}
          {(record.status === "failed" || record.status === "pending") && (
            <button
              onClick={() => console.log("Report issue:", record.id)}
              className="relative overflow-hidden flex items-center justify-center p-2 rounded-md 
                bg-transparent text-black border border-gray-300 group transition-all duration-300 hover:border-red-500"
            >
              {/* Sliding red background */}
              <span
                className="absolute inset-0 bg-red-600 scale-x-0 group-hover:scale-x-100 origin-left 
                   transition-transform duration-500 ease-out rounded-md"
              ></span>

              {/* Icon */}
              <ExclamationCircleOutlined className="relative z-10 transition-all duration-300 group-hover:!text-white" />
            </button>
          )}
        </div>
      ),
      width: 150,
    },
  ];

  if (!expanded) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm custom-transactions-table">
      {/* Table Header with Search and Filters */}
      <div className="p-4 border-b border-gray-200 bg-gray-100">
        <Space className="w-full justify-between">
          <Input
            placeholder="Search by customer or reference"
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-64"
          />
          
          <Space>
            <Dropdown
              menu={{
                items: statusFilterItems,
                selectable: true,
                multiple: true,
                selectedKeys: statusFilter,
                onSelect: handleStatusFilterChange,
                onDeselect: handleStatusFilterChange,
              }}
              trigger={["click"]}
            >
              <Button
                icon={<FilterOutlined />}
                className="flex items-center gap-2 !border-gray-300 !text-gray-700 hover:!border-blue-500 hover:!text-blue-600"
              >
                Status {statusFilter.length > 0 && `(${statusFilter.length})`}
              </Button>
            </Dropdown>

            <button
              onClick={() => navigate("/transactions")}
              className="relative overflow-hidden border border-gray-300 text-black px-3 py-1.5 rounded-md ml-2 font-normal 
                 transition-all duration-300 ease-out group shadow-none bg-white hover:border-green-600"
            >
              {/* Sliding background */}
              <span
                className="absolute inset-0 bg-green-700 scale-x-0 group-hover:scale-x-100 origin-left 
                   transition-transform duration-500 ease-out rounded-md"
              ></span>

              {/* Text and icon */}
              <span className="relative text-sm flex items-center justify-center hover:pr-5 z-10 transition-all duration-300 group-hover:text-white">
                <span className="relative inline-flex items-center">
                  View More
                </span>
                <FaArrowRight
                  className="absolute right-0 top-1/2 -translate-y-1/2 opacity-0 translate-x-[-6px] 
                     group-hover:translate-x-0 group-hover:opacity-100 
                     transition-all duration-300 ease-out z-20"
                  size={14}
                />
              </span>
            </button>
          </Space>
        </Space>
      </div>

      {/* Table */}
      <Table
        columns={transactionColumns}
        dataSource={filteredTransactions}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total: number, range: [number, number]) =>
            `${range[0]}-${range[1]} of ${total} transactions`,
          className: "px-4",
        }}
        size="middle"
        scroll={{ x: 800 }}
        className="w-full"
        rowKey="id"
        rowClassName={(record, index) =>
          `hover:bg-gray-50 transition-colors duration-150 ${
            index % 2 === 0 ? "bg-white" : "bg-gray-50"
          }`
        }
        summary={() => (
          <Table.Summary>
            <Table.Summary.Row className="bg-gray-100 font-semibold border-t border-gray-200">
              <Table.Summary.Cell index={0} colSpan={3} className="!border-r border-gray-200">
                <span className="text-gray-900">Total</span>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3} align="right" className="!border-r border-gray-200">
                <span className="text-gray-900 font-bold">
                  ₦
                  {filteredTransactions
                    .reduce((sum, t) => sum + t.amount, 0)
                    .toLocaleString()}
                </span>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={4} colSpan={3} />
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />
    </div>
  );
};

export default TransactionsTable;