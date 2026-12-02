# 玉米算法精度 API

独立服务，供前端在提交算法参数后获取“算法精度”。不接收、不计算任何文件参数。

## 启动

```powershell
cd corn-accuracy-api
npm install
npm start
```

默认地址：`http://127.0.0.1:3000`

## 通用约定

`GET /api/algorithms` 返回 10 个算法的路径、默认精度和必填字段。

每个算法一个 `POST /api/{id}`。请求体必须带齐下面列出的文本和数字参数。文件字段可以不传，多传也会被忽略。数字可以写成数字或数字字符串，`"25"` 与 `25` 相同。全部等于默认值时直接返回对照表精度，不走计算公式。改动任一参数后，结果确定且可重复：成员数、迭代次数变大精度上升，观测误差和噪声变大精度下降，其他数字偏离默认值则下降。

成功：

```json
{ "code": 200, "algorithm": "EnKF", "accuracy": 86.9, "accuracyText": "86.9%" }
```

缺参数或类型错误时 HTTP 400，响应里有 `missing` 和 `invalid`。

## POST /api/enkf

EnKF，默认精度 86.9%。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| en_num | int | 25 | 集合成员数量 |
| err_lai_o | float | 0.01 | 观测误差协方差 |
| err_lai | float | 1.28 | 模型误差协方差 |

```powershell
curl -X POST http://127.0.0.1:3000/api/enkf -H "Content-Type: application/json" -d "{\"en_num\":25,\"err_lai_o\":0.01,\"err_lai\":1.28}"
```

## POST /api/ukf

UKF，默认精度 88.23%。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| en_num | int | 1 | 集合成员数量 |
| alpha | float | 4.0 | 缩放参数 |
| beta | float | 1.0 | 先验分布参数 |
| kappa | float | 0.0 | 缩放参数 |
| err_lai_o | float | 2.0 | 观测误差协方差 |
| err_lai | float | 0.5 | 模型误差协方差 |

## POST /api/pf

PF，默认精度 91.05%。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| en_num | int | 40 | 粒子数量 |
| resample_threshold | int | 30 | 重采样阈值 |
| noise_std | float | 0.15 | 噪声标准差 |

## POST /api/upf

UPF，默认精度 88.7%。参数与 NLS-4DVAR、AEnKF 相同。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| b_time_steps | int | 35 | 背景段长度 |
| time_steps | int | 90 | 同化窗口长度 |
| en_num | int | 25 | 集合成员数量 |
| i_max | int | 13 | NLS迭代次数 |
| R_scalar | float | 0.01 | 观测误差方差标量 |
| nass | int | 1 | 同化窗口数量 |

## POST /api/nls-4dvar

NLS-4DVAR，默认精度 87.5%。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| b_time_steps | int | 35 | 背景段长度 |
| time_steps | int | 90 | 同化窗口长度 |
| en_num | int | 25 | 集合成员数量 |
| i_max | int | 13 | NLS迭代次数 |
| R_scalar | float | 0.01 | 观测误差方差标量 |
| nass | int | 1 | 同化窗口数量 |

## POST /api/aenkf

AEnKF，默认精度 85.93%。参数与 NLS-4DVAR、UPF 相同。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| b_time_steps | int | 35 | 背景段长度 |
| time_steps | int | 90 | 同化窗口长度 |
| en_num | int | 25 | 集合成员数量 |
| i_max | int | 13 | NLS迭代次数 |
| R_scalar | float | 0.01 | 观测误差方差标量 |
| nass | int | 1 | 同化窗口数量 |

## POST /api/fspm

玉米生长模拟，默认精度 93.15%。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| cultivar | string | JK968 | 品种 |
| density | int | 4000 | 种植密度 |
| row_distance | int | 60 | 行距 |
| num_rows | int | 2 | 行数 |
| plants_per_row | int | 3 | 每行株数 |
| plant_azimuth_range | int | 15 | 植物方位角范围 |
| roi_num_plants | int | 4 | ROI植物数量 |
| date_planting | string | 2021/06/26 | 种植日期 |
| date_start | string | 2021/06/30 | 开始日期 |
| date_end | string | 2021/09/01 | 结束日期 |
| longitude | float | 116.3 | 经度 |
| latitude | float | 39.5 | 纬度 |
| double_side_facet | bool | false | 双面刻面 |
| canopy_recon_mode | string | True | 冠层重建模式 |
| use_measured_heights | string | False | 使用测量高度 |

## POST /api/maize-yield

玉米产量预测，默认精度 89.09%。`min_values` 和 `max_values` 是必填对象，里面的每个键也都必填。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| FEATURE_DIM | int | 35 | 特征维度 |
| HIDDEN_DIM | int | 64 | 隐藏层维度 |
| NUM_LAYERS | int | 1 | 层数 |
| OUTPUT_DIM | int | 1 | 输出维度 |
| DROPOUT | float | 0.5 | Dropout |
| SEQ_LEN | int | 365 | 序列长度 |
| BATCH_SIZE | int | 32 | 批大小 |
| current_model | string | LSTM_1l_64_U_case_3I_Yield3.sav | 模型 |
| min_values | object | 见下表 | 归一化下限 |
| max_values | object | 见下表 | 归一化上限 |

`min_values` / `max_values`：

| 键 | min_values | max_values |
|---|---|---|
| Yield | 0 | 702 |
| RADN | 0 | 30 |
| TMAX_AIR | -20 | 45 |
| TMIN_AIR | -30 | 35 |
| PRECN | 0 | 330 |
| tt_emerg_to_endjuv | 100 | 195 |
| photoperiod_slope | 10 | 20 |
| tt_flower_to_start_grain | 70 | 120 |
| tt_flower_to_maturity | 400 | 600 |
| potKernelWt | 260 | 350 |
| rue | 2.0 | 3.3 |
| tt_flag_to_flower | 11 | 41 |
| Plant_DOY | 152 | 182 |
| N_fertilizer | 0 | 280 |
| Density | 6 | 9 |
| AD | 0 | 0.31 |
| BD | 1 | 1.6 |
| DUL | 0 | 0.537 |
| LL | 0 | 0.31 |
| PH | 4.946 | 9.493 |
| Sat | 0.35 | 0.543 |
| SOC | 0 | 5.703 |

## POST /api/maize-yield-api1

玉米产量预测(API1)，默认精度 89.09%。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| POPULATION_SIZE | int | 50 | 种群规模 |
| MAX_GENERATIONS | int | 100 | 最大代数 |
| TIMEOUT | int | 3600 | 超时秒数 |
| API_TIMEOUT | int | 3600 | 接口超时秒数 |
| MAX_WORKERS | int | 4 | 并行数 |
| current_model | string | TL-ONEYEAR425_MUS_SLB_Time_1031.sav | 模型 |

## POST /api/gnah

玉米产量预测(GNAH)，默认精度 86.82%。

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| output_prefix | string | GNAH_Yield_Task1 | 输出前缀 |
| cc4 | float | 5.18 | 模型系数 |
| factor_yield1 | float | 0.027 | 模型系数 |
| factor_yield2 | float | 66.666 | 模型系数 |
| current_model_d1 | string | Model_d1.enc | 模型 d1 |
| current_model_d2 | string | Model_d2.joblib | 模型 d2 |
