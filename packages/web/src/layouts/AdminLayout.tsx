import React, { useEffect } from 'react';
import { Layout, Menu, Button, Dropdown, Avatar } from 'antd';
import {
  DashboardOutlined, UserOutlined, TeamOutlined,
  ShoppingCartOutlined, FileTextOutlined,
  PictureOutlined, SettingOutlined, LogoutOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/auth';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
  { key: '/user', icon: <UserOutlined />, label: '用户管理', children: [
    { key: '/user/list', label: '用户列表' },
  ]},
  { key: '/merchant', icon: <TeamOutlined />, label: '商家管理', children: [
    { key: '/merchant/review', label: '入驻审核' },
    { key: '/merchant/list', label: '商家列表' },
  ]},
  { key: '/order', icon: <ShoppingCartOutlined />, label: '订单管理', children: [
    { key: '/order/list', label: '订单列表' },
  ]},
  { key: '/content', icon: <FileTextOutlined />, label: '内容管理', children: [
    { key: '/content/review', label: '内容审核' },
    { key: '/content/report', label: '举报管理' },
  ]},
  { key: '/operation', icon: <PictureOutlined />, label: '运营管理', children: [
    { key: '/operation/banner', label: 'Banner管理' },
  ]},
  { key: '/system', icon: <SettingOutlined />, label: '系统设置', children: [
    { key: '/system/admin-user', label: '管理员管理' },
    { key: '/system/role', label: '角色管理' },
    { key: '/system/log', label: '操作日志' },
  ]},
];

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, fetchProfile, logout } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token && !profile) {
      fetchProfile();
    }
  }, []);

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: '个人信息' },
      { type: 'divider' as const },
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === 'logout') logout();
    },
  };

  // 选中当前路由的父菜单
  const openKeys = location.pathname.split('/').slice(0, -1).join('/');

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 'bold' }}>
          乌东文旅
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={['/system']}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Dropdown menu={userMenu}>
            <span style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ marginRight: 8 }} />
              {profile?.realName || profile?.username || '管理员'}
            </span>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, background: '#fff', padding: 24, borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
