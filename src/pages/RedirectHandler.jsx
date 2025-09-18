import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadLinks, saveLinks } from '../utils/storage';
import logger from '../utils/logger';

export default function RedirectHandler() {
  const { shortcode } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const links = loadLinks();
      const idx = links.findIndex(l => l.shortcode === shortcode);
      if (idx === -1) {
        logger.log('REDIRECT_NOT_FOUND', { shortcode });
        navigate('/?notfound=1', { replace: true });
        return;
      }
      const link = links[idx];
      const now = Date.now();
      if (link.expiresAt && link.expiresAt < now) {
        logger.log('REDIRECT_EXPIRED', { shortcode });
        navigate('/?expired=1', { replace: true });
        return;
      }

      // record click
      const click = { ts: new Date().toISOString(), referrer: document.referrer || 'direct', location: 'unknown' };
      link.clicks = link.clicks || [];
      link.clicks.push(click);
      links[idx] = link;
      saveLinks(links);
      logger.log('CLICK_RECORDED', { shortcode, click });

      // try to get geolocation and update last click
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          try {
            const links2 = loadLinks();
            const posIdx = links2.findIndex(l => l.shortcode === shortcode);
            if (posIdx !== -1) {
              const clicks = links2[posIdx].clicks || [];
              if (clicks.length) {
                clicks[clicks.length - 1].location = { lat: pos.coords.latitude, lon: pos.coords.longitude };
                saveLinks(links2);
                logger.log('CLICK_LOCATION_UPDATED', { shortcode, lat: pos.coords.latitude, lon: pos.coords.longitude });
              }
            }
          } catch (e) {
            logger.log('GEO_UPDATE_ERROR', { shortcode, err: e.message });
          }
        }, (err) => {
          logger.log('GEO_FAIL', { shortcode, err: err.message });
        }, { timeout: 3000 });
      }

      // final redirect
      window.location.href = link.longUrl;
    })();
  }, [shortcode, navigate]);

  return <div>Redirecting...</div>;
}
