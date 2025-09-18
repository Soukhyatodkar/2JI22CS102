import React from 'react';
import { useLinksState, useLinksDispatch } from '../contexts/LinksContext';
import { useParams } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Button from '@mui/material/Button';
import logger from '../utils/logger';
import Box from '@mui/material/Box';

function formatTS(ts) {
  try {
    return new Date(ts).toLocaleString();
  } catch { return ts; }
}

export default function StatsPage() {
  const links = useLinksState();
  const dispatch = useLinksDispatch();
  const { shortcode } = useParams();

  const selected = shortcode ? links.find(l => l.shortcode === shortcode) : null;

  function exportCSV(link) {
    const rows = [
      ['shortcode', 'longUrl', 'createdAt', 'expiresAt', 'clicksCount'],
      [link.shortcode, link.longUrl, new Date(link.createdAt).toISOString(), new Date(link.expiresAt).toISOString(), link.clicks.length]
    ];
    rows.push([]);
    rows.push(['click_ts', 'referrer', 'location']);
    for (const c of (link.clicks || [])) {
      rows.push([c.ts, c.referrer || '', JSON.stringify(c.location || '')]);
    }
    const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${link.shortcode}_stats.csv`;
    a.click();
    URL.revokeObjectURL(url);
    logger.log('EXPORT_CSV', { shortcode: link.shortcode });
  }

  if (shortcode && !selected) {
    return <Typography>Shortcode not found.</Typography>;
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Statistics</Typography>

      {selected ? (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6">Shortcode: {selected.shortcode}</Typography>
            <Typography>Original URL: {selected.longUrl}</Typography>
            <Typography>Created: {formatTS(selected.createdAt)}</Typography>
            <Typography>Expires: {formatTS(selected.expiresAt)}</Typography>
            <Typography>Total clicks: {(selected.clicks || []).length}</Typography>
            <Button sx={{ mt: 1 }} onClick={() => exportCSV(selected)}>Export CSV</Button>
          </CardContent>
          <CardContent>
            <Typography variant="subtitle1">Click details</Typography>
            <Table>
              <TableBody>
                {(selected.clicks || []).slice().reverse().map((c, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{formatTS(c.ts)}</TableCell>
                    <TableCell>{c.referrer || 'direct'}</TableCell>
                    <TableCell>{c.location ? (typeof c.location === 'string' ? c.location : `${c.location.lat?.toFixed?.(4)}, ${c.location.lon?.toFixed?.(4)}`) : 'unknown'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <>
          {links.length === 0 && <Typography>No short links created yet.</Typography>}
          {links.map(l => (
            <Card key={l.id} sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="h6">{l.shortcode} — {l.longUrl}</Typography>
                <Typography>Created: {formatTS(l.createdAt)} | Expires: {formatTS(l.expiresAt)} | Clicks: {(l.clicks || []).length}</Typography>
                <Button sx={{ mt: 1 }} onClick={() => exportCSV(l)}>Export CSV</Button>
              </CardContent>
            </Card>
          ))}
        </>
      )}
    </Box>
  );
}
