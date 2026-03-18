import React, { useState, useEffect } from 'react';
import { Upload, Button, Table, message, Card } from 'antd';
import { UploadOutlined, ReloadOutlined } from '@ant-design/icons';
import { getData, uploadFile } from '../api';

const DataManagement = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getData();
      setData(res.data);
    } catch (error) {
      message.error('加载数据失败：' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpload = async (file) => {
    try {
      const res = await uploadFile(file);
      message.success(`上传成功，共 ${res.data.rows} 条记录`);
      fetchData(); // 刷新表格
    } catch (error) {
      message.error('上传失败：' + (error.response?.data?.detail || error.message));
    }
    return false; // 阻止自动上传
  };

  const columns = [
    { title: '时间', dataIndex: 'Timestamp', key: 'Timestamp', width: 100 },
    { title: '总进料', dataIndex: 'Feed_Total', key: 'Feed_Total', width: 80 },
    { title: '总燃料', dataIndex: 'Fuel_Total', key: 'Fuel_Total', width: 80 },
    { title: '最高温度', dataIndex: 'COT_Max', key: 'COT_Max', width: 80 },
    { title: '最低温度', dataIndex: 'COT_Min', key: 'COT_Min', width: 80 },
    { title: '平均温度', dataIndex: 'COT_Avg', key: 'COT_Avg', width: 80 },
    { title: '平均压降', dataIndex: 'DeltaP_Avg', key: 'DeltaP_Avg', width: 80 },
    { title: '目标温度', dataIndex: 'COT_Target', key: 'COT_Target', width: 80 },
    { title: '温差', dataIndex: 'Temp_Span', key: 'Temp_Span', width: 60 },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', gap: 16 }}>
          <Upload beforeUpload={handleUpload} accept=".csv" showUploadList={false}>
            <Button icon={<UploadOutlined />} type="primary">
              上传CSV文件
            </Button>
          </Upload>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>
            刷新数据
          </Button>
          <span style={{ marginLeft: 'auto', color: '#666' }}>
            共 {data.length} 条记录
          </span>
        </div>
        
        <Table
          dataSource={data}
          columns={columns}
          rowKey="Timestamp"
          loading={loading}
          scroll={{ x: 'max-content', y: 400 }}
          pagination={{ 
            pageSize: 10,
            showTotal: (total) => `共 ${total} 条`
          }}
          size="small"
        />
      </Card>
    </div>
  );
};

export default DataManagement;