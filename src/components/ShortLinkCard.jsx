import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import { useNavigate } from 'react-router-dom';

export default function ShortLinkCard({ link }) {
  const navigate = useNavigate();
  const shortUrl = `${window.location.origin}/${link.shortcode}`;

  function copy() {
    navigator.clipboard?.writeText(shortUrl);
  }

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="subtitle2" color="text.secondary">Shortcode</Typography>
        <Typography variant="h6" sx={{ wordBreak: 'break-all' }}>{shortUrl}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Original: {link.longUrl}
        </Typography>

        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button size="small" variant="contained" onClick={() => (window.open(shortUrl, '_blank'))}>
            Open
          </Button>
          <Button size="small" variant="outlined" startIcon={<FileCopyIcon />} onClick={copy}>
            Copy
          </Button>
          <Button size="small" onClick={() => navigate(`/stats/${link.shortcode}`)}>
            View Stats
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
