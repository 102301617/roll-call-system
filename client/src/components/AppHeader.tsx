import { Layout, Menu } from 'antd';
import { HomeOutlined, BarChartOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header } = Layout;

const AppHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '点名系统'
    },
    {
      key: '/ranking',
      icon: <BarChartOutlined />,
      label: '积分排名'
    }
  ];

  return (
    <Header style={{ background: '#fff', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
        <h1 style={{ margin: 0, marginRight: '40px', color: '#1890ff' }}>
          课堂随机点名系统
        </h1>
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ flex: 1, borderBottom: 'none' }}
        />
      </div>
    </Header>
  );
};

export default AppHeader;

