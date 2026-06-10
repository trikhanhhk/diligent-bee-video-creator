import { Layout, Typography, Button, Space } from 'antd';
import { PlusOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header } = Layout;

export default function AppHeader() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#1a1a2e',
        padding: '0 48px',
      }}
    >
      <Space
        style={{ cursor: 'pointer' }}
        onClick={() => navigate('/')}
      >
        <VideoCameraOutlined style={{ fontSize: 24, color: '#f5a623' }} />
        <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
          StoryStick AI
        </Typography.Title>
      </Space>
      <Space>
        {location.pathname !== '/create' && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/create')}
          >
            New Project
          </Button>
        )}
      </Space>
    </Header>
  );
}
