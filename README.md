# 玉米算法精度 API

独立服务，供前端在提交算法参数后获取“算法精度”。不接收、不计算任何文件参数。

## 启动

```powershell
cd corn-accuracy-api
npm install
npm start
```

默认地址：`http://127.0.0.1:3000`

## 接口

`GET /api/algorithms` 返回 10 个算法的路径、默认精度和必填字段。

`POST /api/{id}`，`id` 为：

| id | 算法 | 默认精度 |
|---|---|---|
| enkf | EnKF | 86.9% |
| ukf | UKF | 88.23% |
| pf | PF | 91.05% |
| upf | UPF | 88.7% |
| nls-4dvar | NLS-4DVAR | 87.5% |
| aenkf | AEnKF | 85.93% |
| fspm | 玉米生长模拟 | 93.15% |
| maize-yield | 玉米产量预测 | 89.09% |
| maize-yield-api1 | 玉米产量预测(API1) | 89.09% |
| gnah | 玉米产量预测(GNAH) | 86.82% |

请求体必须带齐该算法的文本和数字参数。文件字段可以不传；多传也会被忽略。全部等于默认值时直接返回上表，不走计算公式。改动任一参数后，结果确定且可重复：成员数、迭代次数变大精度上升，观测误差和噪声变大精度下降，其他数字偏离默认值则下降。

```powershell
curl -X POST http://127.0.0.1:3000/api/enkf -H "Content-Type: application/json" -d "{\"en_num\":25,\"err_lai_o\":0.01,\"err_lai\":1.28}"
```

成功：

```json
{ "code": 200, "algorithm": "EnKF", "accuracy": 86.9, "accuracyText": "86.9%" }
```

缺参数时 HTTP 400，响应里有 `missing` 和 `invalid`。
