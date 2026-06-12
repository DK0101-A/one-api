import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { alpha, useTheme } from '@mui/material/styles';
import { Box, Button, Chip, Divider, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import {
  IconActivity,
  IconArrowRight,
  IconChartBar,
  IconCoin,
  IconKey,
  IconNetwork,
  IconReceipt2,
  IconRocket,
  IconWallet
} from '@tabler/icons-react';
import { gridSpacing } from 'store/constant';
import StatisticalBarChart from './component/StatisticalBarChart';
import { generateChartOptions, getLastSevenDays } from 'utils/chart';
import { API } from 'utils/api';
import { showError, calculateQuota, renderNumber } from 'utils/common';
import MainCard from 'ui-component/cards/MainCard';

const Dashboard = () => {
  const theme = useTheme();
  const [isLoading, setLoading] = useState(true);
  const [statisticalData, setStatisticalData] = useState([]);
  const [requestChart, setRequestChart] = useState(null);
  const [quotaChart, setQuotaChart] = useState(null);
  const [tokenChart, setTokenChart] = useState(null);
  const [user, setUser] = useState({});

  const userDashboard = async () => {
    const res = await API.get('/api/user/dashboard');
    const { success, message, data } = res.data;
    if (success) {
      if (data) {
        let lineData = getLineDataGroup(data);
        setRequestChart(getLineCardOption(lineData, 'RequestCount'));
        setQuotaChart(getLineCardOption(lineData, 'Quota'));
        setTokenChart(getLineCardOption(lineData, 'PromptTokens'));
        setStatisticalData(getBarDataGroup(data));
      }
    } else {
      showError(message);
    }
    setLoading(false);
  };

  const loadUser = async () => {
    let res = await API.get(`/api/user/self`);
    const { success, message, data } = res.data;
    if (success) {
      setUser(data);
    } else {
      showError(message);
    }
  };

  useEffect(() => {
    userDashboard();
    loadUser();
  }, []);

  const quotaValue = Number(user?.quota || 0);
  const usedQuotaValue = Number(user?.used_quota || 0);
  const totalQuotaValue = quotaValue + usedQuotaValue;
  const usedPercent = totalQuotaValue > 0 ? Math.min(100, Math.round((usedQuotaValue / totalQuotaValue) * 100)) : 0;
  const statCards = [
    {
      title: '今日请求',
      value: requestChart?.todayValue || '0',
      caption: 'OpenAI-compatible 调用',
      icon: IconActivity,
      color: theme.palette.primary.main
    },
    {
      title: '今日消耗',
      value: quotaChart?.todayValue || '$0',
      caption: '统一额度计费',
      icon: IconCoin,
      color: theme.palette.warning.dark
    },
    {
      title: '今日 Token',
      value: tokenChart?.todayValue || '0',
      caption: 'Prompt + Completion',
      icon: IconChartBar,
      color: theme.palette.success.dark
    }
  ];
  const quickActions = [
    { title: '创建 API Key', desc: '给客户、应用或 Agent 分配访问密钥', url: '/panel/token', icon: IconKey },
    { title: '查看账单', desc: '追踪模型、渠道、Token 和额度消耗', url: '/panel/log', icon: IconReceipt2 },
    { title: '账户充值', desc: '补充 D1Hub 调用额度', url: '/panel/topup', icon: IconWallet }
  ];
  const modelCapabilities = ['Chat Completions', 'DeepSeek', 'Agent Ready', 'OpenAI API'];

  return (
    <Grid container spacing={gridSpacing}>
      <Grid item xs={12}>
        <MainCard
          contentSX={{ p: { xs: 2.25, md: 3 } }}
          sx={{
            borderRadius: 2,
            color: '#f8fafc',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #0b1220 0%, #13233a 54%, #0f766e 130%)'
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={7}>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Chip
                    size="small"
                    icon={<IconNetwork size={16} />}
                    label="AI Access Network"
                    sx={{ bgcolor: alpha('#ffffff', 0.12), color: '#e2e8f0', '& .MuiChip-icon': { color: '#5eead4' } }}
                  />
                  <Typography variant="body2" sx={{ color: '#cbd5e1' }}>
                    Dayone Hub
                  </Typography>
                </Stack>
                <Typography variant="h2" sx={{ color: '#ffffff', fontWeight: 800, letterSpacing: 0 }}>
                  D1Hub AI 多能力聚合网络
                </Typography>
                <Typography variant="body1" sx={{ color: '#cbd5e1', maxWidth: 620 }}>
                  一个 API Key 调用多家主流模型，统一额度、统一账单、统一管理，为人、团队和 Agent 提供稳定的 AI Token 入口。
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ pt: 0.5 }}>
                  <Button
                    component={RouterLink}
                    to="/panel/token"
                    variant="contained"
                    startIcon={<IconKey size={18} />}
                    sx={{ bgcolor: '#2dd4bf', color: '#052e2b', '&:hover': { bgcolor: '#5eead4' } }}
                  >
                    管理 API Key
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/panel/log"
                    variant="outlined"
                    endIcon={<IconArrowRight size={18} />}
                    sx={{ borderColor: alpha('#ffffff', 0.36), color: '#ffffff', '&:hover': { borderColor: '#ffffff' } }}
                  >
                    查看调用账单
                  </Button>
                </Stack>
              </Stack>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  p: 2.25,
                  borderRadius: 2,
                  bgcolor: alpha('#020617', 0.32),
                  border: `1px solid ${alpha('#ffffff', 0.14)}`
                }}
              >
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                        当前余额
                      </Typography>
                      <Typography variant="h2" sx={{ color: '#ffffff', fontWeight: 800, mt: 0.5 }}>
                        ${calculateQuota(quotaValue)}
                      </Typography>
                    </Box>
                    <IconWallet size={34} color="#5eead4" />
                  </Stack>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                      <Typography variant="caption" sx={{ color: '#cbd5e1' }}>
                        已使用额度
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#e2e8f0' }}>
                        {usedPercent}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={usedPercent}
                      sx={{
                        height: 8,
                        borderRadius: 999,
                        bgcolor: alpha('#ffffff', 0.12),
                        '& .MuiLinearProgress-bar': { bgcolor: '#2dd4bf', borderRadius: 999 }
                      }}
                    />
                  </Box>
                  <Divider sx={{ borderColor: alpha('#ffffff', 0.12) }} />
                  <Stack direction="row" justifyContent="space-between">
                    <Box>
                      <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                        累计使用
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#ffffff' }}>
                        ${calculateQuota(usedQuotaValue)}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                        累计调用
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#ffffff' }}>
                        {renderNumber(user?.request_count || 0)}
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>

      {statCards.map((item) => {
        const Icon = item.icon;
        return (
          <Grid item lg={4} md={4} xs={12} key={item.title}>
            <MainCard contentSX={{ p: 2.5 }} sx={{ borderRadius: 2, minHeight: 154 }}>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: alpha(item.color, 0.11),
                      color: item.color
                    }}
                  >
                    <Icon size={24} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    今日
                  </Typography>
                </Stack>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {item.title}
                  </Typography>
                  <Typography variant="h2" sx={{ mt: 0.5, fontWeight: 800, letterSpacing: 0 }}>
                    {item.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.caption}
                  </Typography>
                </Box>
              </Stack>
            </MainCard>
          </Grid>
        );
      })}

      <Grid item xs={12}>
        <Grid container spacing={gridSpacing}>
          <Grid item lg={8} xs={12}>
            <StatisticalBarChart isLoading={isLoading} chartDatas={statisticalData} />
          </Grid>
          <Grid item lg={4} xs={12}>
            <MainCard title="快速入口" contentSX={{ p: 0 }} sx={{ borderRadius: 2 }}>
              <Stack divider={<Divider />}>
                {quickActions.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Button
                      key={item.title}
                      component={RouterLink}
                      to={item.url}
                      color="inherit"
                      sx={{
                        p: 2,
                        justifyContent: 'flex-start',
                        textAlign: 'left',
                        borderRadius: 0,
                        color: 'text.primary'
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: '100%' }}>
                        <Box
                          sx={{
                            flex: '0 0 auto',
                            width: 38,
                            height: 38,
                            borderRadius: 1.5,
                            display: 'grid',
                            placeItems: 'center',
                            bgcolor: alpha(theme.palette.primary.main, 0.09),
                            color: 'primary.main'
                          }}
                        >
                          <Icon size={21} />
                        </Box>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="subtitle1">{item.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.desc}
                          </Typography>
                        </Box>
                        <IconArrowRight size={18} />
                      </Stack>
                    </Button>
                  );
                })}
              </Stack>
            </MainCard>
          </Grid>
        </Grid>
      </Grid>

      <Grid item xs={12}>
        <MainCard title="D1Hub 能力入口" contentSX={{ p: 2.5 }} sx={{ borderRadius: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={7}>
              <Stack spacing={1}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <IconRocket size={22} color={theme.palette.primary.main} />
                  <Typography variant="h4">面向 Human / 餐饮 / Agent 的统一模型采购与分发入口</Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  P0 保证真实调用、额度扣减和日志可查；P1 继续补齐客户套餐、毛利账本与餐饮场景接入文档。
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} md={5}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                {modelCapabilities.map((item) => (
                  <Chip key={item} label={item} sx={{ bgcolor: alpha(theme.palette.primary.main, 0.08), color: 'primary.dark' }} />
                ))}
              </Stack>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
};
export default Dashboard;

function getLineDataGroup(statisticalData) {
  let groupedData = statisticalData.reduce((acc, cur) => {
    if (!acc[cur.Day]) {
      acc[cur.Day] = {
        date: cur.Day,
        RequestCount: 0,
        Quota: 0,
        PromptTokens: 0,
        CompletionTokens: 0
      };
    }
    acc[cur.Day].RequestCount += cur.RequestCount;
    acc[cur.Day].Quota += cur.Quota;
    acc[cur.Day].PromptTokens += cur.PromptTokens;
    acc[cur.Day].CompletionTokens += cur.CompletionTokens;
    return acc;
  }, {});
  let lastSevenDays = getLastSevenDays();
  return lastSevenDays.map((day) => {
    if (!groupedData[day]) {
      return {
        date: day,
        RequestCount: 0,
        Quota: 0,
        PromptTokens: 0,
        CompletionTokens: 0
      };
    } else {
      return groupedData[day];
    }
  });
}

function getBarDataGroup(data) {
  const lastSevenDays = getLastSevenDays();
  const result = [];
  const map = new Map();

  for (const item of data) {
    if (!map.has(item.ModelName)) {
      const newData = { name: item.ModelName, data: new Array(7) };
      map.set(item.ModelName, newData);
      result.push(newData);
    }
    const index = lastSevenDays.indexOf(item.Day);
    if (index !== -1) {
      map.get(item.ModelName).data[index] = calculateQuota(item.Quota, 3);
    }
  }

  for (const item of result) {
    for (let i = 0; i < 7; i++) {
      if (item.data[i] === undefined) {
        item.data[i] = 0;
      }
    }
  }

  return { data: result, xaxis: lastSevenDays };
}

function getLineCardOption(lineDataGroup, field) {
  let todayValue = 0;
  let chartData = null;
  const lastItem = lineDataGroup.length - 1;
  let lineData = lineDataGroup.map((item, index) => {
    let tmp = {
      date: item.date,
      value: item[field]
    };
    switch (field) {
      case 'Quota':
        tmp.value = calculateQuota(item.Quota, 3);
        break;
      case 'PromptTokens':
        tmp.value += item.CompletionTokens;
        break;
      default:
        break;
    }

    if (index === lastItem) {
      todayValue = tmp.value;
    }
    return tmp;
  });

  switch (field) {
    case 'RequestCount':
      chartData = generateChartOptions(lineData, '次');
      todayValue = renderNumber(todayValue);
      break;
    case 'Quota':
      chartData = generateChartOptions(lineData, '美元');
      todayValue = '$' + renderNumber(todayValue);
      break;
    case 'PromptTokens':
      chartData = generateChartOptions(lineData, '');
      todayValue = renderNumber(todayValue);
      break;
    default:
      break;
  }

  return { chartData: chartData, todayValue: todayValue };
}
