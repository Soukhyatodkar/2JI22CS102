import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLinksState, useLinksDispatch } from '../contexts/LinksContext';
import { generateUniqueShortcode } from '../utils/genShortcode';
import { isValidUrl, shortcodeRegex } from '../utils/validate';
import logger from '../utils/logger';
import ShortLinkCard from '../components/ShortLinkCard';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';

const DEFAULT_VALIDITY_MIN = 30;

function emptyRow() {
  return { longUrl: '', validity: '', shortcode: '' };
}

export default function ShortenerPage() {
  const existing = useLinksState();
  const dispatch = useLinksDispatch();
  const [rows, setRows] = useState([emptyRow()]);
  const [error, setError] = useState('');
  const [createdLinks, setCreatedLinks] = useState([]);

  const existingSet = new Set(existing.map(l => l.shortcode));

  function setRow(i, patch) {
    setRows(r => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }

  function addRow() {
    if (rows.length >= 5) return;
    setRows(r => [...r, emptyRow()]);
  }
  function removeRow(i) {
    setRows(r => r.filter((_, idx) => idx !== i));
  }

  function validateAll() {
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!isValidUrl(r.longUrl)) return `Row ${i + 1}: Invalid URL`;
      if (r.shortcode && !shortcodeRegex.test(r.shortcode)) return `Row ${i + 1}: shortcode invalid (alphanumeric 4–12)`;
      if (r.validity && (!Number.isInteger(Number(r.validity)) || Number(r.validity) < 1)) return `Row ${i + 1}: validity must be integer minutes >= 1`;
    }
    return null;
  }

  function submitAll() {
    setError('');
    const vErr = validateAll();
    if (vErr) {
      setError(vErr);
      logger.log('VALIDATION_ERROR', { message: vErr, rows });
      return;
    }

    // prepare links
    const now = Date.now();
    const existingShorts = new Set(existing.map(l => l.shortcode));
    const newLinks = [];

    for (const r of rows) {
      let shortcode = r.shortcode && r.shortcode.trim();
      const validityMins = r.validity ? Number(r.validity) : DEFAULT_VALIDITY_MIN;
      if (shortcode) {
        if (existingShorts.has(shortcode) || newLinks.some(n => n.shortcode === shortcode)) {
          setError(`Custom shortcode "${shortcode}" already taken`);
          logger.log('SHORTCODE_TAKEN', { shortcode, row: r });
          return;
        }
      } else {
        // generate unique
        shortcode = generateUniqueShortcode(existingShorts);
      }
      // mark used
      existingShorts.add(shortcode);

      const link = {
        id: uuidv4(),
        shortcode,
        longUrl: r.longUrl.trim(),
        createdAt: now,
        expiresAt: now + validityMins * 60 * 1000,
        custom: Boolean(r.shortcode),
        clicks: []
      };
      newLinks.push(link);
      logger.log('CREATE_LINK', { shortcode, longUrl: link.longUrl, expiresAt: link.expiresAt });
    }

    // push into context
    dispatch({ type: 'ADD_LINKS', payload: newLinks });
    setCreatedLinks(newLinks);
    setRows([emptyRow()]);
  }

  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>Develop a React URL Shortener Web App — Shorten URLs</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          You can add up to 5 URLs at once. Default validity: 30 minutes.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Stack spacing={2}>
          {rows.map((row, i) => (
            <Paper key={i} sx={{ p: 2 }}>
              <Stack spacing={1}>
                <TextField label="Long URL" value={row.longUrl} onChange={(e) => setRow(i, { longUrl: e.target.value })} fullWidth />
                <Stack direction="row" spacing={2}>
                  <TextField label="Validity (minutes) — optional" value={row.validity} onChange={(e) => setRow(i, { validity: e.target.value })} sx={{ width: 220 }} />
                  <TextField label="Preferred shortcode (optional)" value={row.shortcode} onChange={(e) => setRow(i, { shortcode: e.target.value })} sx={{ width: 260 }} />
                  <Box sx={{ flex: 1 }} />
                  <Button color="error" onClick={() => removeRow(i)} disabled={rows.length === 1}>Remove</Button>
                </Stack>
              </Stack>
            </Paper>
          ))}

          <Stack direction="row" spacing={2}>
            <Button onClick={addRow} disabled={rows.length >= 5}>Add row ({rows.length}/5)</Button>
            <Button variant="contained" onClick={submitAll}>Create short links</Button>
          </Stack>
        </Stack>
      </Paper>

      <Box sx={{ mt: 3 }}>
        {createdLinks.length > 0 && (
          <>
            <Typography variant="h6">Created Links</Typography>
            {createdLinks.map(link => <ShortLinkCard key={link.id} link={link} />)}
          </>
        )}
      </Box>
    </Box>
  );
}
