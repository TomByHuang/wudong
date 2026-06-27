import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AdminLayout from './layouts/AdminLayout';
import LoginPage from './pages/login';

// 占位页面（待 Phase 2-4 实现）
const Placeholder = ({ title }: { title: string }) => (
  <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>{title} - 开发中</div>
);

const App: React.FC = () => {
  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Placeholder title="仪表盘" />} />
            <Route path="user/list" element={<Placeholder title="用户列表" />} />
            <Route path="merchant/review" element={<Placeholder title="入驻审核" />} />
            <Route path="merchant/list" element={<Placeholder title="商家列表" />} />
            <Route path="order/list" element={<Placeholder title="订单列表" />} />
            <Route path="content/review" element={<Placeholder title="内容审核" />} />
            <Route path="content/report" element={<Placeholder title="举报管理" />} />
            <Route path="operation/banner" element={<Placeholder title="Banner管理" />} />
            <Route path="system/admin-user" element={<Placeholder title="管理员管理" />} />
            <Route path="system/role" element={<Placeholder title="角色管理" />} />
            <Route path="system/log" element={<Placeholder title="操作日志" />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
