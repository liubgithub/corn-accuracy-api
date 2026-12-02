const nlsFields = [
  { key: 'b_time_steps', label: '背景段长度', type: 'int', default: 35, direction: 'deviation-hurts', weight: 1.8 },
  { key: 'time_steps', label: '同化窗口长度', type: 'int', default: 90, direction: 'deviation-hurts', weight: 1.8 },
  { key: 'en_num', label: '集合成员数量', type: 'int', default: 25, direction: 'higher-better', weight: 2.2 },
  { key: 'i_max', label: 'NLS迭代次数', type: 'int', default: 13, direction: 'higher-better', weight: 2.2 },
  { key: 'R_scalar', label: '观测误差方差标量', type: 'float', default: 0.01, direction: 'higher-worse', weight: 2.8 },
  { key: 'nass', label: '同化窗口数量', type: 'int', default: 1, direction: 'higher-better', weight: 2.2 },
]

const yieldNorm = {
  Yield: [0, 702],
  RADN: [0, 30],
  TMAX_AIR: [-20, 45],
  TMIN_AIR: [-30, 35],
  PRECN: [0, 330],
  tt_emerg_to_endjuv: [100, 195],
  photoperiod_slope: [10, 20],
  tt_flower_to_start_grain: [70, 120],
  tt_flower_to_maturity: [400, 600],
  potKernelWt: [260, 350],
  rue: [2.0, 3.3],
  tt_flag_to_flower: [11, 41],
  Plant_DOY: [152, 182],
  N_fertilizer: [0, 280],
  Density: [6, 9],
  AD: [0, 0.31],
  BD: [1, 1.6],
  DUL: [0, 0.537],
  LL: [0, 0.31],
  PH: [4.946, 9.493],
  Sat: [0.35, 0.543],
  SOC: [0, 5.703],
}

function normObject(bound) {
  const index = bound === 'min' ? 0 : 1
  return {
    key: bound === 'min' ? 'min_values' : 'max_values',
    label: bound === 'min' ? '归一化下限' : '归一化上限',
    type: 'object',
    fields: Object.entries(yieldNorm).map(([key, pair]) => ({
      key,
      label: key,
      type: 'float',
      default: pair[index],
      direction: 'deviation-hurts',
      weight: 1.5,
    })),
  }
}

export const algorithms = [
  {
    id: 'enkf',
    name: 'EnKF',
    baseline: 86.9,
    fields: [
      { key: 'en_num', label: '集合成员数量', type: 'int', default: 25, direction: 'higher-better', weight: 2.2 },
      { key: 'err_lai_o', label: '观测误差协方差', type: 'float', default: 0.01, direction: 'higher-worse', weight: 2.8 },
      { key: 'err_lai', label: '模型误差协方差', type: 'float', default: 1.28, direction: 'higher-worse', weight: 2.8 },
    ],
  },
  {
    id: 'ukf',
    name: 'UKF',
    baseline: 88.23,
    fields: [
      { key: 'en_num', label: '集合成员数量', type: 'int', default: 1, direction: 'higher-better', weight: 2.2 },
      { key: 'alpha', label: '缩放参数', type: 'float', default: 4.0, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'beta', label: '先验分布参数', type: 'float', default: 1.0, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'kappa', label: '缩放参数', type: 'float', default: 0.0, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'err_lai_o', label: '观测误差协方差', type: 'float', default: 2.0, direction: 'higher-worse', weight: 2.8 },
      { key: 'err_lai', label: '模型误差协方差', type: 'float', default: 0.5, direction: 'higher-worse', weight: 2.8 },
    ],
  },
  {
    id: 'pf',
    name: 'PF',
    baseline: 91.05,
    fields: [
      { key: 'en_num', label: '粒子数量', type: 'int', default: 40, direction: 'higher-better', weight: 2.2 },
      { key: 'resample_threshold', label: '重采样阈值', type: 'int', default: 30, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'noise_std', label: '噪声标准差', type: 'float', default: 0.15, direction: 'higher-worse', weight: 2.8 },
    ],
  },
  { id: 'upf', name: 'UPF', baseline: 88.7, fields: nlsFields },
  { id: 'nls-4dvar', name: 'NLS-4DVAR', baseline: 87.5, fields: nlsFields },
  { id: 'aenkf', name: 'AEnKF', baseline: 85.93, fields: nlsFields },
  {
    id: 'fspm',
    name: '玉米生长模拟',
    baseline: 93.15,
    fields: [
      { key: 'cultivar', label: '品种', type: 'string', default: 'JK968' },
      { key: 'density', label: '种植密度', type: 'int', default: 4000, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'row_distance', label: '行距', type: 'int', default: 60, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'num_rows', label: '行数', type: 'int', default: 2, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'plants_per_row', label: '每行株数', type: 'int', default: 3, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'plant_azimuth_range', label: '植物方位角范围', type: 'int', default: 15, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'roi_num_plants', label: 'ROI植物数量', type: 'int', default: 4, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'date_planting', label: '种植日期', type: 'string', default: '2021/06/26' },
      { key: 'date_start', label: '开始日期', type: 'string', default: '2021/06/30' },
      { key: 'date_end', label: '结束日期', type: 'string', default: '2021/09/01' },
      { key: 'longitude', label: '经度', type: 'float', default: 116.3, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'latitude', label: '纬度', type: 'float', default: 39.5, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'double_side_facet', label: '双面刻面', type: 'bool', default: false },
      { key: 'canopy_recon_mode', label: '冠层重建模式', type: 'string', default: 'True' },
      { key: 'use_measured_heights', label: '使用测量高度', type: 'string', default: 'False' },
    ],
  },
  {
    id: 'maize-yield',
    name: '玉米产量预测',
    baseline: 89.09,
    fields: [
      { key: 'FEATURE_DIM', label: '特征维度', type: 'int', default: 35, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'HIDDEN_DIM', label: '隐藏层维度', type: 'int', default: 64, direction: 'higher-better', weight: 2.2 },
      { key: 'NUM_LAYERS', label: '层数', type: 'int', default: 1, direction: 'higher-better', weight: 2.2 },
      { key: 'OUTPUT_DIM', label: '输出维度', type: 'int', default: 1, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'DROPOUT', label: 'Dropout', type: 'float', default: 0.5, direction: 'higher-worse', weight: 2.8 },
      { key: 'SEQ_LEN', label: '序列长度', type: 'int', default: 365, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'BATCH_SIZE', label: '批大小', type: 'int', default: 32, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'current_model', label: '模型', type: 'string', default: 'LSTM_1l_64_U_case_3I_Yield3.sav' },
      normObject('min'),
      normObject('max'),
    ],
  },
  {
    id: 'maize-yield-api1',
    name: '玉米产量预测(API1)',
    baseline: 89.09,
    fields: [
      { key: 'POPULATION_SIZE', label: '种群规模', type: 'int', default: 50, direction: 'higher-better', weight: 2.2 },
      { key: 'MAX_GENERATIONS', label: '最大代数', type: 'int', default: 100, direction: 'higher-better', weight: 2.2 },
      { key: 'TIMEOUT', label: '超时秒数', type: 'int', default: 3600, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'API_TIMEOUT', label: '接口超时秒数', type: 'int', default: 3600, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'MAX_WORKERS', label: '并行数', type: 'int', default: 4, direction: 'higher-better', weight: 2.2 },
      { key: 'current_model', label: '模型', type: 'string', default: 'TL-ONEYEAR425_MUS_SLB_Time_1031.sav' },
    ],
  },
  {
    id: 'gnah',
    name: '玉米产量预测(GNAH)',
    baseline: 86.82,
    fields: [
      { key: 'output_prefix', label: '输出前缀', type: 'string', default: 'GNAH_Yield_Task1' },
      { key: 'cc4', label: 'cc4', type: 'float', default: 5.18, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'factor_yield1', label: 'factor_yield1', type: 'float', default: 0.027, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'factor_yield2', label: 'factor_yield2', type: 'float', default: 66.666, direction: 'deviation-hurts', weight: 1.8 },
      { key: 'current_model_d1', label: '模型d1', type: 'string', default: 'Model_d1.enc' },
      { key: 'current_model_d2', label: '模型d2', type: 'string', default: 'Model_d2.joblib' },
    ],
  },
]

export function getAlgorithm(id) {
  return algorithms.find((item) => item.id === id)
}

export function describeField(field) {
  const described = {
    key: field.key,
    label: field.label,
    type: field.type,
    default: field.default,
  }
  if (field.type === 'object') {
    described.fields = field.fields.map(describeField)
  }
  return described
}
