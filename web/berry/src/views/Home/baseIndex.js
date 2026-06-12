import { Box, Typography, Button, Container, Stack } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { Link as RouterLink } from 'react-router-dom';
import { IconKey, IconRocket } from '@tabler/icons-react';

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
              variant="contained"
              startIcon={<IconKey size={18} />}
              component={RouterLink}
              to="/login"
              sx={{ backgroundColor: '#2dd4bf', color: '#052e2b', width: 'fit-content', boxShadow: 'none', '&:hover': { backgroundColor: '#5eead4' } }}
            >
              登录控制台
            </Button>
            <Button
              variant="outlined"
              startIcon={<IconRocket size={18} />}
              component={RouterLink}
              to="/about"
              sx={{ borderColor: 'rgba(255,255,255,0.36)', color: '#fff', width: 'fit-content', '&:hover': { borderColor: '#fff' } }}
            >
              了解 D1Hub
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  </Box>
);

export default BaseIndex;
