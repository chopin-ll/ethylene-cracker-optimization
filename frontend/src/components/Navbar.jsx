import React from 'react';
import { Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { DashboardOutlined, LineChartOutlined, DatabaseOutlined } from '@ant-design/icons';

const Navbar = () => {
  const location = useLocation();
  
  return (
    <Menu mode="horizontal" selectedKeys={[location.pathname]} style={{ lineHeight: '64px' }}>
      <Menu.Item key="/" icon={<DashboardOutlined />}>
        <Link to="/">监控看板</Link>
      </Menu.Item>
      <Menu.Item key="/prediction" icon={<LineChartOutlined />}>
        <Link to="/prediction">温度预测</Link>
      </Menu.Item>
      <Menu.Item key="/data" icon={<DatabaseOutlined />}>
        <Link to="/data">数据管理</Link>
      </Menu.Item>
    </Menu>
  );
};

export default Navbar;