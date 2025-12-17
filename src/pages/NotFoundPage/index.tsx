import React from "react";
import { Button, Typography } from "antd";
import { FaFlag } from "react-icons/fa";
import { Link } from "react-router-dom";

const { Title, Paragraph } = Typography;

const NotFoundPage: React.FC = () => {
  return (
    <div className="h-screen grid place-items-center text-center px-8 bg-white">
      <div>
        <FaFlag className="text-gray-700 w-20 h-20 mx-auto" />
        <Title
          level={2}
          className="!mt-10 !text-3xl md:!text-4xl !leading-snug"
        >
          Error 404 <br /> It looks like something went wrong.
        </Title>
        <Paragraph className="mt-8 mb-14 text-[18px] text-gray-500 max-w-sm mx-auto">
          Don't worry, our team is already on it. Please try refreshing the page
          or come back later.
        </Paragraph>
        <Button type="default" size="large" className="w-full md:w-32">
          <Link to="/">Back Home</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
