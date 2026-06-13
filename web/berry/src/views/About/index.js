import React, { useEffect, useState } from 'react';
import { API } from 'utils/api';
import { showError } from 'utils/common';
import { marked } from 'marked';
import { Box, Button, Chip, Container, Divider, Grid, Link, Stack, Typography, useTheme } from '@mui/material';
import MainCard from 'ui-component/cards/MainCard';
import dayoneaiLogo from 'assets/images/ecosystem/dayoneai-icon.png';
import d1sportsLogo from 'assets/images/ecosystem/d1sports-icon.png';
import d1alphaLogo from 'assets/images/ecosystem/d1alpha.svg';
import {
  IconApi,
  IconArrowRight,
  IconBrain,
  IconBuildingStore,
  IconChartLine,
  IconCoin,
  IconExternalLink,
  IconNetwork,
  IconShieldCheck
} from '@tabler/icons-react';
import { Link as RouterLink } from 'react-router-dom';

const ecosystemLinks = [
  {
    title: 'DayOneAI',
    description: 'DayOne 生态门户与品牌入口',
    href: 'https://www.dayoneai.net',
    logo: dayoneaiLogo,
    icon: IconNetwork
  },
  {
    title: 'D1Sports',
    description: 'AI 运动教练与视频分析场景',
    href: 'https://www.dayoneai.net/d1sports/',
    logo: d1sportsLogo,
    icon: IconBuildingStore
  },
  {
    title: 'D1Alpha',
    description: '量化策略与第二行业验证方向',
    href: 'https://d1alpha.cn/',
    logo: d1alphaLogo,
    icon: IconChartLine,
  },
  {
    title: 'C-World Core',
    description: 'Agent 身份、任务、钱包与交易协议',
    icon: IconShieldCheck,
    disabled: true
  },
  {
    title: 'D1DAO Genesis',
    description: 'DayOne 未来组织与贡献证明方向',
    icon: IconBrain,
    disabled: true
  },
  {
    title: '行业解决方案',
    description: '从餐饮 AI 运营开始，连接更多真实业务场景',
    href: '/about',
    icon: IconCoin
  }
];

const capabilities = [
  'OpenAI-compatible API',
  '多模型渠道聚合',
  '统一 API Key',
  '额度与用量账本',
  '业务线能源层预留',
  'Agent 结算方向'
];

const technologyEcosystem = [
  {
    label: 'Open Source',
    mark: 'OS',
    description: '开源底座'
  },
  {
    label: 'OpenAI API',
    mark: 'API',
    description: '兼容协议'
  },
  {
    label: 'Model Providers',
    mark: 'AI',
    description: '模型生态'
  },
  {
    label: 'Cloud & Ops',
    mark: 'Ops',
    description: '云端部署'
  }
];

const AboutCard = ({ item }) => {
  const Icon = item.icon;

  return (
    <Grid item xs={12} sm={6} md={4}>
      <MainCard
        contentSX={{
          height: '100%',
          p: 2.5
        }}
        sx={{
          height: '100%',
          '& .MuiCardContent-root': {
            display: 'flex',
            flexDirection: 'column',
            gap: 1
          }
        }}
      >
        <Stack spacing={1.5} sx={{ height: '100%' }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 1.5,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'primary.light',
              color: 'primary.main'
            }}
          >
            {item.logo ? (
              <Box
                component="img"
                src={item.logo}
                alt={`${item.title} icon`}
                sx={{ width: 26, height: 26, objectFit: 'contain' }}
              />
            ) : (
              <Icon size={21} stroke={1.8} />
            )}
          </Box>
          <Typography variant="h4">{item.title}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
            {item.description}
          </Typography>
          {item.disabled ? (
            <Chip label="规划中" size="small" sx={{ width: 'fit-content' }} />
          ) : (
            <Link
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              underline="none"
              sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, fontWeight: 600 }}
            >
              查看入口 <IconExternalLink size={16} />
            </Link>
          )}
        </Stack>
      </MainCard>
    </Grid>
  );
};

const DefaultAbout = () => {
  const theme = useTheme();

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg">
        <Stack spacing={5}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
              gap: { xs: 3, md: 6 },
              alignItems: 'center'
            }}
          >
            <Stack spacing={2.5}>
              <Chip label="AI Token Energy Hub" color="primary" variant="outlined" sx={{ width: 'fit-content', fontWeight: 600 }} />
              <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 52 }, lineHeight: 1.08 }}>
                D1Hub
              </Typography>
              <Typography variant="h3" color="text.secondary" sx={{ lineHeight: 1.5, fontWeight: 500 }}>
                DayOne 生态的 AI 能源入口，为人、团队和 Agent 提供统一模型接入、额度管理和用量账本。
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button component={RouterLink} to="/login" variant="contained" size="large" endIcon={<IconArrowRight size={18} />}>
                  登录 / 注册
                </Button>
                <Button component={RouterLink} to="/" variant="outlined" size="large">
                  返回首页
                </Button>
              </Stack>
            </Stack>

            <MainCard
              sx={{
                border: `1px solid ${theme.palette.divider}`,
                boxShadow: 'none'
              }}
              contentSX={{ p: { xs: 2.5, md: 3 } }}
            >
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: 1.5,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText'
                    }}
                  >
                    <IconApi size={24} stroke={1.8} />
                  </Box>
                  <Box>
                    <Typography variant="h3">一个入口，多种能力</Typography>
                    <Typography variant="body2" color="text.secondary">
                      One API compatible · Dayone Hub
                    </Typography>
                  </Box>
                </Stack>
                <Divider />
                <Grid container spacing={1}>
                  {capabilities.map((item) => (
                    <Grid item xs={12} sm={6} key={item}>
                      <Chip label={item} variant="outlined" sx={{ width: '100%', justifyContent: 'flex-start', borderRadius: 1 }} />
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </MainCard>
          </Box>

          <Box>
            <Stack spacing={1} sx={{ mb: 2.5 }}>
              <Typography variant="h2">DayOne Ecosystem</Typography>
              <Typography variant="body1" color="text.secondary">
                D1Hub 先服务真实客户和业务场景，再逐步连接 D1Sports、D1Alpha、C-World 与未来 D1DAO。
              </Typography>
            </Stack>
            <Grid container spacing={2}>
              {ecosystemLinks.map((item) => (
                <AboutCard key={item.title} item={item} />
              ))}
            </Grid>
          </Box>

          <MainCard
            sx={{
              border: `1px solid ${theme.palette.divider}`,
              boxShadow: 'none'
            }}
            contentSX={{ p: { xs: 2.5, md: 3 } }}
          >
            <Stack spacing={1.25}>
              <Typography variant="h3">当前优先级</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                D1Hub 当前重点是 To Human 商业 MVP：让客户能注册、获取 API Key、调用模型、查看用量，并逐步补齐价格、文档和毛利账本。
                C-World 与 D1DAO 会作为长期方向接入，但不会早于真实业务和真实账本。
              </Typography>
            </Stack>
          </MainCard>

          <Box>
            <Stack spacing={1} sx={{ mb: 2 }}>
              <Typography variant="h3">技术生态与开源基础</Typography>
              <Typography variant="body2" color="text.secondary">
                Compatible technology ecosystem · 底层技术栈、开源项目与兼容模型生态会统一在这里呈现，后续可替换为正式授权素材。
              </Typography>
            </Stack>
            <Grid container spacing={1.5}>
              {technologyEcosystem.map((item) => (
                <Grid item xs={6} md={3} key={item.label}>
                  <Box
                    sx={{
                      minHeight: 86,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      px: 2,
                      bgcolor: 'background.paper'
                    }}
                  >
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: 1,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: 'primary.light',
                        color: 'primary.main',
                        fontWeight: 700,
                        fontSize: 13
                      }}
                    >
                      {item.mark}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" noWrap>
                        {item.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.description}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 2, lineHeight: 1.8, textAlign: 'center', px: { xs: 1, md: 6 } }}
            >
              开源项目声明：D1Hub 在成熟开源项目能力基础上进行二次开发与品牌化集成，当前兼容 OpenAI API
              调用规范，并结合 DayOne 生态需求扩展客户接入、模型聚合、额度管理和业务场景能力。
            </Typography>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

const About = () => {
  const [about, setAbout] = useState('');
  const [aboutLoaded, setAboutLoaded] = useState(false);

  const displayAbout = async () => {
    const cachedAbout = localStorage.getItem('about') || '';
    setAbout(cachedAbout);
    try {
      const res = await API.get('/api/about');
      const { success, message, data } = res.data;
      if (success) {
        let aboutContent = data;
        if (data && !data.startsWith('https://')) {
          aboutContent = marked.parse(data);
        }
        setAbout(aboutContent);
        localStorage.setItem('about', aboutContent);
      } else {
        showError(message);
        setAbout(cachedAbout);
      }
    } catch (error) {
      setAbout(cachedAbout);
    } finally {
      setAboutLoaded(true);
    }
  };

  useEffect(() => {
    displayAbout().then();
  }, []);

  return (
    <>
      {aboutLoaded && about === '' ? (
        <DefaultAbout />
      ) : (
        <>
          <Box>
            {about.startsWith('https://') ? (
              <iframe title="about" src={about} style={{ width: '100%', height: '100vh', border: 'none' }} />
            ) : (
              <>
                <Container>
                  <div style={{ fontSize: 'larger' }} dangerouslySetInnerHTML={{ __html: about }}></div>
                </Container>
              </>
            )}
          </Box>
        </>
      )}
    </>
  );
};

export default About;
