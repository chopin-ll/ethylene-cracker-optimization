import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor
import os

print("当前工作目录:", os.getcwd())

# 读取数据
data_path = 'data/ethylene_cracker_data.csv'
print(f"读取数据文件: {data_path}")

df = pd.read_csv(data_path)
print(f"数据形状: {df.shape}")
print(f"列名: {df.columns.tolist()}")
print(f"前2行数据:\n{df.head(2)}")

# 特征和标签
features = ['Feed_Total', 'Fuel_Total', 'COT_Max', 'COT_Min', 'COT_Avg', 'DeltaP_Avg']
target = 'COT_Target'

# 检查列是否存在
missing_features = [f for f in features if f not in df.columns]
if missing_features:
    print(f"错误：缺少特征列 {missing_features}")
    exit(1)

if target not in df.columns:
    print(f"错误：缺少目标列 {target}")
    exit(1)

X = df[features]
y = df[target]

print(f"特征数据形状: {X.shape}")
print(f"标签数据形状: {y.shape}")

# 训练简单模型
print("开始训练模型...")
model = RandomForestRegressor(n_estimators=50, random_state=42, n_jobs=-1)
model.fit(X, y)

# 保存模型
model_path = 'model.pkl'
joblib.dump(model, model_path)
print(f"模型训练完成，已保存为 {model_path}")

# 测试预测
test_sample = X.iloc[0:1]
pred = model.predict(test_sample)[0]
print(f"测试预测: {pred:.2f} (实际值: {y.iloc[0]:.2f})")