import React from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import { Link as RouterLink } from 'react-router-dom';

export default function Header() {
  return (
    <AppBar position="static" color="default" elevation={1}>
      <Toolbar>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" component="div" color="primary">
            AFFORDMED — URL Shortener (Frontend)
          </Typography>
        </Box>
        <Link component={RouterLink} to="/" underline="none" sx={{ mr: 2 }}>
          Shorten
        </Link>
        <Link component={RouterLink} to="/stats" underline="none">
          Stats
        </Link>
      </Toolbar>
    </AppBar>
  );
}
