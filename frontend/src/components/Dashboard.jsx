import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Alert, Spin } from 'antd';
import ReactECharts from 'echarts-for-react';
import { getData, getLatest } from '../api';

const Dashboard = () => {
  const [data, setData] = useState([]);
  const [latest, setLatest] = useState({});
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dataRes, latestRes] = await Promise.all([
        getData(),
        getLatest()
      ]);
      setData(dataRes.data);
      setLatest(latestRes.data);
      
      const span = (latestRes.data.COT_Max - latestRes.data.COT_Min).toFixed(1);
      if (span > 8) {
        setAlertMsg(`⚠️ 警告：当前温差 ${span}℃ 超过阈值 8℃！建议检查支路平衡。`);
      } else {
        setAlertMsg('');
      }
    } catch (error) {
      console.error('获取数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 温度曲线图配置
  const tempChartOption = {
    title: { text: '支路温度趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    legend: { data: ['最高温度', '平均温度', '最低温度'], bottom: 0 },
    grid: { top: 50, bottom: 40, left: 50, right: 30 },
    xAxis: { 
      type: 'category', 
      data: data.map(d => d.Timestamp),
      axisLabel: { rotate: 30 }
    },
    yAxis: { type: 'value', name: '温度 (℃)' },
    series: [
      { 
        name: '最高温度', 
        type: 'line', 
        data: data.map(d => d.COT_Max), 
        smooth: true,
        color: '#ff4d4f'
      },
      { 
        name: '平均温度', 
        type: 'line', 
        data: data.map(d => d.COT_Avg), 
        smooth: true,
        color: '#1890ff'
      },
      { 
        name: '最低温度', 
        type: 'line', 
        data: data.map(d => d.COT_Min), 
        smooth: true,
        color: '#52c41a'
      }
    ]
  };

  // 温差趋势图
  const spanChartOption = {
    title: { text: '温差趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    grid: { top: 40, bottom: 30, left: 50, right: 30 },
    xAxis: { 
      type: 'category', 
      data: data.map(d => d.Timestamp),
      axisLabel: { rotate: 30 }
    },
    yAxis: { type: 'value', name: '温差 (℃)' },
    series: [
      { 
        name: '温差', 
        type: 'line', 
        data: data.map(d => (d.COT_Max - d.COT_Min).toFixed(1)), 
        smooth: true, 
        lineStyle: { color: '#ff4d4f', width: 3 },
        areaStyle: { color: 'rgba(255,77,79,0.1)' }
      }
    ]
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  const tempSpan = (latest.COT_Max - latest.COT_Min).toFixed(1);

  return (
    <div style={{ padding: 24 }}>
      {alertMsg && (
        <Alert 
          message={alertMsg} 
          type="warning" 
          showIcon 
          style={{ marginBottom: 16 }} 
          closable
        />
      )}
      
      <Row gutter={[16, 16]}>
        <Col span={4}>
          <Card>
            <Statistic 
              title="平均温度" 
              value={latest.COT_Avg} 
              suffix="℃" 
              precision={1}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic 
              title="最高温度" 
              value={latest.COT_Max} 
              suffix="℃" 
              precision={1}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic 
              title="最低温度" 
              value={latest.COT_Min} 
              suffix="℃" 
              precision={1}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic 
              title="温差" 
              value={tempSpan} 
              suffix="℃" 
              precision={1}
              valueStyle={{ color: tempSpan > 8 ? '#ff4d4f' : '#000' }}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic 
              title="平均压降" 
              value={latest.DeltaP_Avg} 
              suffix="kPa" 
              precision={2}
            />
          </Card>
        </Col>
        <Col span={4}>
          <Card>
            <Statistic 
              title="目标温度" 
              value={latest.COT_Target} 
              suffix="℃" 
              precision={1}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card>
            <ReactECharts option={tempChartOption} style={{ height: 400 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card>
            <ReactECharts option={spanChartOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;