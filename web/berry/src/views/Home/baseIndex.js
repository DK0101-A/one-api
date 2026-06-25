import { Box, Typography, Button, Container, Stack, Card, CardContent, Chip } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { Link as RouterLink } from 'react-router-dom';
import { IconRocket, IconPencil } from '@tabler/icons-react';

const compatibleEcosystem = ['OpenAI', 'DeepSeek', 'Qwen', 'One API'];

const BaseIndex = () => (
  <Box
    sx={{
      minHeight: 'calc(100vh - 136px)',
      background: 'linear-gradient(135deg, #0b1220 0%, #13233a 54%, #0f766e 130%)',
      color: 'white',
      p: { xs: 2, md: 4 }
    }}
  >
    <Container maxWidth="lg">
      <Grid container columns={12} alignItems="center" sx={{ minHeight: 'calc(100vh - 230px)' }}>
        <Grid xs={12} md={7} lg={6}>
          <Stack spacing={{ xs: 2, md: 3 }}>
            <Typography variant="h1" sx={{ fontSize: { xs: '2rem', sm: '2.6rem', md: '4rem' }, color: '#fff', lineHeight: 1.2 }}>
              D1Hub
            </Typography>
            <Typography variant="h4" sx={{ fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' }, color: '#fff', lineHeight: 1.6 }}>
              AI 多能力聚合网络 <br />
              更多适应性场景，为你的 AI 时代保驾护航 <br />
              统一额度，统一账单，统一管理
            </Typography>
            <Button
              variant="outlined"
              startIcon={<IconRocket size={18} />}
              component={RouterLink}
              to="/about"
              sx={{ borderColor: 'rgba(255,255,255,0.36)', color: '#fff', width: 'fit-content', '&:hover': { borderColor: '#fff' } }}
            >
              了解 D1Hub
            </Button>
            <Box sx={{ pt: { xs: 1, md: 3 } }}>
              <Typography
                variant="caption"
                sx={{ display: 'block', mb: 1.5, color: 'rgba(255,255,255,0.56)', letterSpacing: 0, fontSize: { xs: '0.7rem', md: '0.75rem' } }}
              >
                兼容模型与技术生态
              </Typography>
              <Stack direction="row" spacing={1.25} useFlexGap flexWrap="wrap">
                {compatibleEcosystem.map((name) => (
                  <Box
                    key={name}
                    sx={{
                      minWidth: { xs: 80, md: 104 },
                      height: { xs: 32, md: 38 },
                      px: { xs: 1.5, md: 2 },
                      border: '1px solid rgba(255,255,255,0.16)',
                      borderRadius: 1,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'rgba(255,255,255,0.06)',
                      color: 'rgba(255,255,255,0.82)',
                      fontSize: { xs: 12, md: 14 },
                      fontWeight: 700
                    }}
                  >
                    {name}
                  </Box>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Grid>

        {/* 转记入口 */}
        <Grid xs={12} md={5} lg={4} offset={{ md: 0, lg: 2 }} sx={{ mt: { xs: 3, md: 0 } }}>
          <Card
            component="a"
            href="/easytrans/"
            target="_blank"
            rel="noopener noreferrer"
            sx={{
              textDecoration: 'none',
              bgcolor: 'rgba(255,255,255,0.06)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 2,
              transition: 'all 0.2s',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.24)' }
            }}
          >
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 1.5,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'rgba(0,212,255,0.2)',
                      color: '#00d4ff'
                    }}
                  >
                    <IconPencil size={22} stroke={1.8} />
                  </Box>
                  <Typography variant="h4" color="#fff" sx={{ fontSize: { xs: '1.2rem', md: '1.5rem' } }}>D1 转记</Typography>
                  <Chip label="NEW" size="small" sx={{ bgcolor: 'rgba(0,212,255,0.2)', color: '#00d4ff', fontWeight: 700, fontSize: 11 }} />
                </Box>
                <Typography variant="body2" color="rgba(255,255,255,0.7)" sx={{ lineHeight: 1.7, fontSize: { xs: '0.85rem', md: '0.875rem' } }}>
                  粘贴短视频链接，AI 自动生成逐字稿、结构化笔记和思维导图。支持抖音、B站、YouTube 等 14 个平台。
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {['抖音', 'B站', 'YouTube', '小红书'].map((p) => (
                    <Chip
                      key={p}
                      label={p}
                      size="small"
                      variant="outlined"
                      sx={{
                        color: 'rgba(255,255,255,0.6)',
                        borderColor: 'rgba(255,255,255,0.16)',
                        fontSize: 12
                      }}
                    />
                  ))}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  </Box>
);

export default BaseIndex;
