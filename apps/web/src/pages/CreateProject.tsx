import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  Card,
  Form,
  Input,
  Select,
  Button,
  Typography,
  Slider,
  message,
  Space,
} from 'antd';
import { MUSIC_CATEGORIES, type MusicCategory } from '@storystick/shared';
import { projectApi } from '../api/client';

const { TextArea } = Input;

const VOICE_OPTIONS = [
  { value: 'vi_female_01', label: 'Female Vietnamese 01' },
  { value: 'vi_male_01', label: 'Male Vietnamese 01' },
  { value: 'Thanh Bình (nam miền Bắc)', label: 'Thanh Bình (North Male)' },
  { value: 'Mai Ngọc (nữ miền Nam)', label: 'Mai Ngọc (South Female)' },
];

export default function CreateProject() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [speechSpeed, setSpeechSpeed] = useState(1.0);

  const createMutation = useMutation({
    mutationFn: projectApi.create,
    onSuccess: (project) => {
      message.success('Project created!');
      navigate(`/projects/${project.id}`);
    },
    onError: () => message.error('Failed to create project'),
  });

  const handleSubmit = (values: {
    title: string;
    content: string;
    voiceId: string;
    language: string;
    theme?: string;
    musicCategory?: MusicCategory;
  }) => {
    createMutation.mutate({ ...values, speechSpeed });
  };

  return (
    <div>
      <Typography.Title level={2}>Create New Story</Typography.Title>
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            voiceId: 'vi_female_01',
            language: 'vi',
            musicCategory: 'adventure',
          }}
        >
          <Form.Item
            name="title"
            label="Title"
            rules={[{ required: true, message: 'Please enter a title' }]}
          >
            <Input placeholder="My Story" size="large" />
          </Form.Item>

          <Form.Item
            name="content"
            label="Story Content"
            rules={[{ required: true, message: 'Please paste your story' }]}
          >
            <TextArea
              rows={12}
              placeholder="Paste your story, script, novel chapter, or fairy tale here..."
            />
          </Form.Item>

          <Space size="large" style={{ width: '100%' }} wrap>
            <Form.Item name="voiceId" label="Voice" style={{ minWidth: 220 }}>
              <Select options={VOICE_OPTIONS} />
            </Form.Item>

            <Form.Item name="language" label="Language" style={{ minWidth: 120 }}>
              <Select
                options={[
                  { value: 'vi', label: 'Vietnamese' },
                  { value: 'en', label: 'English' },
                ]}
              />
            </Form.Item>

            <Form.Item name="theme" label="Theme" style={{ minWidth: 180 }}>
              <Input placeholder="adventure, horror, comedy..." />
            </Form.Item>

            <Form.Item name="musicCategory" label="Music" style={{ minWidth: 160 }}>
              <Select options={MUSIC_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            </Form.Item>
          </Space>

          <Form.Item label={`Speech Speed: ${speechSpeed}x`}>
            <Slider
              min={0.5}
              max={2.0}
              step={0.1}
              value={speechSpeed}
              onChange={setSpeechSpeed}
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={createMutation.isPending}
            >
              Create Project
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
