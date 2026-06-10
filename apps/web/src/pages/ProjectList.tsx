import { useQuery } from '@tanstack/react-query';
import { Table, Tag, Button, Typography, Card, Empty } from 'antd';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../api/client';

const statusColors: Record<string, string> = {
  draft: 'default',
  planning: 'processing',
  storyboard_ready: 'blue',
  rendering: 'orange',
  completed: 'success',
  failed: 'error',
};

export default function ProjectList() {
  const navigate = useNavigate();
  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectApi.list,
  });

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: { id: string }) => (
        <Button type="link" onClick={() => navigate(`/projects/${record.id}`)}>
          {text}
        </Button>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status] ?? 'default'}>{status.replace(/_/g, ' ')}</Tag>
      ),
    },
    {
      title: 'Language',
      key: 'language',
      render: (_: unknown, record: { config: { language: string } }) => record.config.language,
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
  ];

  return (
    <div>
      <Typography.Title level={2}>Projects</Typography.Title>
      <Card>
        {projects?.length === 0 && !isLoading ? (
          <Empty description="No projects yet">
            <Button type="primary" onClick={() => navigate('/create')}>
              Create your first story
            </Button>
          </Empty>
        ) : (
          <Table
            dataSource={projects}
            columns={columns}
            rowKey="id"
            loading={isLoading}
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>
    </div>
  );
}
