import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Card,
  Typography,
  Button,
  Tag,
  Tabs,
  Progress,
  Space,
  message,
  Descriptions,
  List,
  Image,
  Alert,
  Spin,
} from 'antd';
import {
  PlayCircleOutlined,
  FileTextOutlined,
  TeamOutlined,
  VideoCameraOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { projectApi, jobApi, previewApi } from '../api/client';

const statusColors: Record<string, string> = {
  draft: 'default',
  planning: 'processing',
  storyboard_ready: 'blue',
  rendering: 'orange',
  completed: 'success',
  failed: 'error',
};

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [activeScene, setActiveScene] = useState(1);
  const [previewTime, setPreviewTime] = useState(0);

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectApi.get(id!),
    enabled: !!id,
    refetchInterval: (query) =>
      query.state.data?.status === 'rendering' ? 3000 : false,
  });

  const { data: jobs } = useQuery({
    queryKey: ['jobs', id],
    queryFn: () => jobApi.list(id!),
    enabled: !!id,
    refetchInterval: project?.status === 'rendering' ? 2000 : false,
  });

  const storyboardMutation = useMutation({
    mutationFn: () => projectApi.generateStoryboard(id!),
    onSuccess: () => {
      message.success('Storyboard generated!');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    },
    onError: () => message.error('Failed to generate storyboard'),
  });

  const videoMutation = useMutation({
    mutationFn: () => jobApi.create(id!),
    onSuccess: () => {
      message.success('Video generation started!');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      queryClient.invalidateQueries({ queryKey: ['jobs', id] });
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      message.error(err.response?.data?.message ?? 'Failed to start video generation');
    },
  });

  if (isLoading || !project) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  const latestJob = jobs?.[0];
  const storyboard = project.storyboard;
  const displayCharacters =
    storyboard?.characters.map((c) => ({
      id: c.id,
      name: c.name ?? c.id,
      type: c.type,
      species: c.species,
      appearance: c.appearance ?? {},
    })) ??
    project.characters?.map((c) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      species: c.species,
      appearance: c.appearanceJson,
    })) ??
    [];

  const tabItems = [
    {
      key: 'story',
      label: (
        <span>
          <FileTextOutlined /> Story
        </span>
      ),
      children: (
        <Card>
          <Typography.Paragraph style={{ whiteSpace: 'pre-wrap', fontSize: 16, lineHeight: 1.8 }}>
            {project.content}
          </Typography.Paragraph>
        </Card>
      ),
    },
    {
      key: 'storyboard',
      label: (
        <span>
          <PlayCircleOutlined /> Storyboard
        </span>
      ),
      children: storyboard ? (
        <div>
          <Descriptions bordered size="small" style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Title">{storyboard.title}</Descriptions.Item>
            <Descriptions.Item label="Theme">{storyboard.theme}</Descriptions.Item>
            <Descriptions.Item label="Music">{storyboard.music_category}</Descriptions.Item>
            <Descriptions.Item label="Scenes">{storyboard.scenes.length}</Descriptions.Item>
          </Descriptions>
          <List
            dataSource={storyboard.scenes}
            renderItem={(scene) => (
              <List.Item
                actions={[
                  <Button
                    key="preview"
                    size="small"
                    onClick={() => {
                      setActiveScene(scene.scene_id);
                      setPreviewTime(0);
                    }}
                  >
                    Preview
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  title={`Scene ${scene.scene_id}: ${scene.background} (${scene.duration}s)`}
                  description={
                    <div>
                      <div><strong>Camera:</strong> {scene.camera}</div>
                      <div><strong>Narration:</strong> {scene.narration}</div>
                      <div>
                        <strong>Actions:</strong>{' '}
                        {scene.actions.map((a) => `${a.actor}: ${a.animation}`).join(', ')}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </div>
      ) : (
        <Alert
          message="No storyboard yet"
          description="Generate a storyboard from your story using AI."
          type="info"
          showIcon
          action={
            <Button
              type="primary"
              loading={storyboardMutation.isPending}
              onClick={() => storyboardMutation.mutate()}
            >
              Generate Storyboard
            </Button>
          }
        />
      ),
    },
    {
      key: 'characters',
      label: (
        <span>
          <TeamOutlined /> Characters
        </span>
      ),
      children: (
        <List
          grid={{ gutter: 16, column: 3 }}
          dataSource={displayCharacters}
          renderItem={(char) => (
            <List.Item>
              <Card size="small" title={char.name}>
                <p><strong>Type:</strong> {char.type}</p>
                {char.species && <p><strong>Species:</strong> {char.species}</p>}
                <p>
                  <strong>Appearance:</strong>{' '}
                  {JSON.stringify(char.appearance)}
                </p>
              </Card>
            </List.Item>
          )}
        />
      ),
    },
    {
      key: 'preview',
      label: (
        <span>
          <VideoCameraOutlined /> Scene Preview
        </span>
      ),
      children: storyboard ? (
        <div style={{ textAlign: 'center' }}>
          <Space style={{ marginBottom: 16 }}>
            {storyboard.scenes.map((s) => (
              <Button
                key={s.scene_id}
                type={activeScene === s.scene_id ? 'primary' : 'default'}
                onClick={() => {
                  setActiveScene(s.scene_id);
                  setPreviewTime(0);
                }}
              >
                Scene {s.scene_id}
              </Button>
            ))}
          </Space>
          <div>
            <Image
              src={previewApi.sceneImageUrl(id!, activeScene, previewTime)}
              alt={`Scene ${activeScene}`}
              style={{ maxHeight: 600, borderRadius: 8 }}
            />
          </div>
          <div style={{ marginTop: 16 }}>
            <Typography.Text>Time: {previewTime.toFixed(1)}s</Typography.Text>
            <br />
            <input
              type="range"
              min={0}
              max={storyboard.scenes.find((s) => s.scene_id === activeScene)?.duration ?? 4}
              step={0.1}
              value={previewTime}
              onChange={(e) => setPreviewTime(parseFloat(e.target.value))}
              style={{ width: 400, marginTop: 8 }}
            />
          </div>
        </div>
      ) : (
        <Alert message="Generate a storyboard first to preview scenes" type="info" />
      ),
    },
    {
      key: 'video',
      label: (
        <span>
          <DownloadOutlined /> Video
        </span>
      ),
      children: (
        <div>
          {latestJob && (
            <Card style={{ marginBottom: 16 }}>
              <Descriptions title="Latest Job" bordered size="small">
                <Descriptions.Item label="Status">
                  <Tag color={statusColors[latestJob.status] ?? 'default'}>
                    {latestJob.status}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Progress">
                  <Progress percent={Math.round(latestJob.progress)} style={{ width: 200 }} />
                </Descriptions.Item>
                {latestJob.error && (
                  <Descriptions.Item label="Error">
                    <Typography.Text type="danger">{latestJob.error}</Typography.Text>
                  </Descriptions.Item>
                )}
              </Descriptions>
              {latestJob.status === 'completed' && latestJob.videoPath && (
                <div style={{ marginTop: 16, textAlign: 'center' }}>
                  <video
                    controls
                    style={{ maxWidth: '100%', maxHeight: 500, borderRadius: 8 }}
                    src={previewApi.videoDownloadUrl(latestJob.id)}
                  />
                  <br />
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    href={previewApi.videoDownloadUrl(latestJob.id)}
                    style={{ marginTop: 16 }}
                  >
                    Download MP4
                  </Button>
                </div>
              )}
            </Card>
          )}
          {!latestJob && (
            <Alert message="No video jobs yet" type="info" style={{ marginBottom: 16 }} />
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
        <div>
          <Typography.Title level={2} style={{ margin: 0 }}>
            {project.title}
          </Typography.Title>
          <Tag color={statusColors[project.status] ?? 'default'} style={{ marginTop: 8 }}>
            {project.status.replace(/_/g, ' ')}
          </Tag>
        </div>
        <Space>
          {!storyboard && (
            <Button
              type="primary"
              icon={<FileTextOutlined />}
              loading={storyboardMutation.isPending}
              onClick={() => storyboardMutation.mutate()}
            >
              Generate Storyboard
            </Button>
          )}
          {storyboard && project.status !== 'rendering' && (
            <Button
              type="primary"
              icon={<VideoCameraOutlined />}
              loading={videoMutation.isPending}
              onClick={() => videoMutation.mutate()}
            >
              Generate Video
            </Button>
          )}
        </Space>
      </Space>

      <Tabs items={tabItems} />
    </div>
  );
}
