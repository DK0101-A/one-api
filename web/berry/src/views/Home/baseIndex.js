import { Box, Typography, Button, Container, Stack } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { Link as RouterLink } from 'react-router-dom';
import { IconRocket } from '@tabler/icons-react';

const compatibleEcosystem = ['OpenAI', 'DeepSeek', 'Qwen', 'One API'];

const BaseIndex = () => (
  <Box
    sx={{
      minHeight: 'calc(100vh - 136px)',
      background: 'linear-gradient(135deg, #0b1220 0%, #13233a 54%, #0f766e 130%)',
      color: 'white',
      p: 4
    }}
  >
    <Container maxWidth="lg">
      <Grid container columns={12} wrap="nowrap" alignItems="center" sx={{ minHeight: 'calc(100vh - 230px)' }}>
        <Grid md={7} lg={6}>
          <Stack spacing={3}>
            <Typography variant="h1" sx={{ fontSize: { xs: '2.8rem', md: '4rem' }, color: '#fff', lineHeight: 1.2 }}>
              D1Hub
            </Typography>
            <Typography variant="h4" sx={{ fontSize: '1.5rem', color: '#fff', lineHeight: 1.5 }}>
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
            <Box sx={{ pt: 3 }}>
              <Typography
                variant="caption"
                sx={{ display: 'block', mb: 1.5, color: 'rgba(255,255,255,0.56)', letterSpacing: 0 }}
              >
                兼容模型与技术生态
              </Typography>
              <Stack direction="row" spacing={1.25} useFlexGap flexWrap="wrap">
                {compatibleEcosystem.map((name) => (
                  <Box
                    key={name}
                    sx={{
                      minWidth: 104,
                      height: 38,
                      px: 2,
                      border: '1px solid rgba(255,255,255,0.16)',
                      borderRadius: 1,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'rgba(255,255,255,0.06)',
                      color: 'rgba(255,255,255,0.82)',
                      fontSize: 14,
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
      </Grid>
    </Container>
  </Box>
);

export default BaseIndex;
