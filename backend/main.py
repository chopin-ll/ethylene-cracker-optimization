import os
import pandas as pd
import joblib
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
from datetime import datetime
import uvicorn

app = FastAPI(title="乙烯裂解炉支路温度均衡预测系统")

# 允许跨域
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 全局变量
DATA_PATH = 'data/ethylene_cracker_data.csv'
MODEL_PATH = 'model.pkl'
df = None
model = None

# 特征列名
FEATURE_COLS = ['Feed_Total', 'Fuel_Total', 'COT_Max', 'COT_Min', 'COT_Avg', 'DeltaP_Avg']
TARGET_COL = 'COT_Target'

@app.on_event("startup")
def load_data_and_model():
    """启动时加载数据和模型"""
    global df, model
    
    # 加载数据
    if os.path.exists(DATA_PATH):
        df = pd.read_csv(DATA_PATH)
        df['Timestamp'] = pd.to_datetime(df['Timestamp']).dt.strftime('%Y-%m-%d')
        print(f"数据加载成功，共 {len(df)} 条记录")
    else:
        print(f"警告：数据文件 {DATA_PATH} 不存在")
        df = pd.DataFrame()
    
    # 加载模型
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print("模型加载成功")
    else:
        print(f"警告：模型文件 {MODEL_PATH} 不存在")

# 请求模型
class PredictInput(BaseModel):
    Feed_Total: float
    Fuel_Total: float
    COT_Max: float
    COT_Min: float
    COT_Avg: float
    DeltaP_Avg: float

@app.get("/")
def root():
    return {"message": "乙烯裂解炉支路温度均衡预测系统 API"}

@app.get("/api/data")
def get_data():
    """返回所有历史数据"""
    global df
    if df is None or df.empty:
        return []
    return df.to_dict(orient='records')

@app.get("/api/latest")
def get_latest():
    """返回最新一条记录"""
    global df
    if df is None or df.empty:
        return {}
    latest = df.iloc[-1].to_dict()
    return latest

@app.post("/api/predict")
def predict(input_data: PredictInput):
    """根据输入预测最优目标温度"""
    global model
    
    if model is None:
        raise HTTPException(status_code=503, detail="模型未加载")
    
    # 准备输入数据
    X = [[
        input_data.Feed_Total,
        input_data.Fuel_Total,
        input_data.COT_Max,
        input_data.COT_Min,
        input_data.COT_Avg,
        input_data.DeltaP_Avg
    ]]
    
    # 预测
    pred = model.predict(X)[0]
    
    return {
        "COT_Target": round(pred, 1),
        "input": input_data.dict()
    }

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """上传CSV文件替换现有数据"""
    global df
    
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="只支持CSV文件")
    
    # 保存临时文件
    temp_path = f"data/temp_{datetime.now().timestamp()}.csv"
    try:
        # 确保data目录存在
        os.makedirs('data', exist_ok=True)
        
        # 保存上传的文件
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # 读取并验证CSV
        new_df = pd.read_csv(temp_path)
        
        # 检查必要的列
        required_cols = ['Timestamp'] + FEATURE_COLS + [TARGET_COL]
        missing_cols = [col for col in required_cols if col not in new_df.columns]
        
        if missing_cols:
            raise HTTPException(
                status_code=400, 
                detail=f"CSV缺少必要列: {missing_cols}"
            )
        
        # 处理时间戳
        new_df['Timestamp'] = pd.to_datetime(new_df['Timestamp']).dt.strftime('%Y-%m-%d')
        
        # 替换全局数据
        df = new_df
        
        # 保存到原数据文件
        df.to_csv(DATA_PATH, index=False)
        
        return {
            "message": "上传成功",
            "rows": len(df),
            "columns": df.columns.tolist()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"处理文件时出错: {str(e)}")
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)