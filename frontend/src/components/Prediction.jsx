import React, { useState } from 'react';
import { Form, InputNumber, Button, Card, Row, Col, Alert, message } from 'antd';
import { predict } from '../api';

const Prediction = () => {
  const [form] = Form.useForm();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await predict(values);
      setResult(res.data.COT_Target);
      message.success('预测成功');
    } catch (error) {
      message.error('预测失败：' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={24}>
        <Col span={14}>
          <Card title="输入当前工况参数">
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              initialValues={{
                Feed_Total: 48.0,
                Fuel_Total: 3250,
                COT_Max: 825.0,
                COT_Min: 815.0,
                COT_Avg: 820.0,
                DeltaP_Avg: 35.0
              }}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item 
                    name="Feed_Total" 
                    label="总进料 (t/h)" 
                    rules={[{ required: true, message: '请输入总进料' }]}
                  >
                    <InputNumber min={0} max={100} step={0.1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item 
                    name="Fuel_Total" 
                    label="总燃料 (Nm³/h)" 
                    rules={[{ required: true, message: '请输入总燃料' }]}
                  >
                    <InputNumber min={0} max={5000} step={1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item 
                    name="COT_Max" 
                    label="最高温度 (℃)" 
                    rules={[{ required: true, message: '请输入最高温度' }]}
                  >
                    <InputNumber min={800} max={850} step={0.1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item 
                    name="COT_Min" 
                    label="最低温度 (℃)" 
                    rules={[{ required: true, message: '请输入最低温度' }]}
                  >
                    <InputNumber min={800} max={850} step={0.1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item 
                    name="COT_Avg" 
                    label="平均温度 (℃)" 
                    rules={[{ required: true, message: '请输入平均温度' }]}
                  >
                    <InputNumber min={800} max={850} step={0.1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item 
                name="DeltaP_Avg" 
                label="平均压降 (kPa)" 
                rules={[{ required: true, message: '请输入平均压降' }]}
              >
                <InputNumber min={20} max={60} step={0.1} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} size="large" block>
                  预测最优温度
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
        
        <Col span={10}>
          <Card title="预测结果" style={{ height: '100%' }}>
            {result !== null ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <Alert
                  message="最优目标温度"
                  description={
                    <span style={{ fontSize: 48, fontWeight: 'bold', color: '#1890ff' }}>
                      {result} ℃
                    </span>
                  }
                  type="success"
                  showIcon
                />
                <div style={{ marginTop: 24, color: '#666' }}>
                  建议将平均温度设定为此值，在保证安全的前提下提高收率
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>
                请输入参数并点击预测按钮
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Prediction;

