import { Router } from 'express';
import { google } from 'googleapis';
import { config } from '../config/env.js';
import { getDatabase } from '../config/database.js';
import { logger } from '../config/logger.js';
import type { CalendarAccount, CalendarEvent } from '@family-dashboard/shared';

const router = Router();

// Create OAuth2 client
function getOAuth2Client() {
  return new google.auth.OAuth2(
    config.GOOGLE_CLIENT_ID,
    config.GOOGLE_CLIENT_SECRET,
    config.GOOGLE_REDIRECT_URI
  );
}

// GET /api/calendar/accounts - List connected accounts
router.get('/accounts', async (_req, res, next) => {
  try {
    const db = getDatabase();
    const accounts = db.prepare(`
      SELECT id, account_email as accountEmail, account_name as accountName,
             is_active as isActive, color
      FROM calendar_accounts WHERE is_active = 1
    `).all() as CalendarAccount[];

    res.json({
      success: true,
      data: accounts,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/calendar/connect - Start OAuth flow
router.post('/connect', async (_req, res, next) => {
  try {
    if (!config.GOOGLE_CLIENT_ID || !config.GOOGLE_CLIENT_SECRET) {
      res.status(400).json({
        success: false,
        error: 'Google Calendar not configured',
        message: 'Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file',
      });
      return;
    }

    const oauth2Client = getOAuth2Client();

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: [
        'https://www.googleapis.com/auth/calendar.readonly',
        'https://www.googleapis.com/auth/calendar.events.readonly',
        'https://www.googleapis.com/auth/userinfo.email',
      ],
    });

    res.json({
      success: true,
      data: { authUrl },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/calendar/oauth/callback - OAuth callback
router.get('/oauth/callback', async (req, res, next) => {
  try {
    const { code, error: oauthError } = req.query;

    if (oauthError) {
      res.redirect('http://localhost:5173/admin?error=oauth_denied');
      return;
    }

    if (!code || typeof code !== 'string') {
      res.redirect('http://localhost:5173/admin?error=no_code');
      return;
    }

    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token || !tokens.refresh_token) {
      res.redirect('http://localhost:5173/admin?error=no_tokens');
      return;
    }

    oauth2Client.setCredentials(tokens);

    // Get user info
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    const email = userInfo.data.email;

    if (!email) {
      res.redirect('http://localhost:5173/admin?error=no_email');
      return;
    }

    // Save to database
    const db = getDatabase();

    // Check if account already exists
    const existing = db.prepare('SELECT id FROM calendar_accounts WHERE account_email = ?').get(email);

    if (existing) {
      // Update existing account
      db.prepare(`
        UPDATE calendar_accounts
        SET access_token = ?, refresh_token = ?, token_expiry = ?, is_active = 1
        WHERE account_email = ?
      `).run(
        tokens.access_token,
        tokens.refresh_token,
        tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
        email
      );
    } else {
      // Create new account
      db.prepare(`
        INSERT INTO calendar_accounts (account_email, account_name, access_token, refresh_token, token_expiry, color)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        email,
        userInfo.data.name || email,
        tokens.access_token,
        tokens.refresh_token,
        tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
        '#4285f4'
      );
    }

    logger.info(`Google Calendar connected for ${email}`);
    res.redirect('http://localhost:5173/admin?success=calendar_connected');
  } catch (error) {
    logger.error({ err: error }, 'OAuth callback error');
    res.redirect('http://localhost:5173/admin?error=oauth_failed');
  }
});

// POST /api/calendar/accounts/:id/disconnect - Disconnect account
router.post('/accounts/:id/disconnect', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    db.prepare('UPDATE calendar_accounts SET is_active = 0 WHERE id = ?').run(id);

    res.json({
      success: true,
      message: 'Calendar disconnected',
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/calendar/events - Get events from all connected calendars
router.get('/events', async (req, res, next) => {
  try {
    const db = getDatabase();
    const accounts = db.prepare(`
      SELECT * FROM calendar_accounts WHERE is_active = 1
    `).all() as any[];

    if (accounts.length === 0) {
      res.json({
        success: true,
        data: [],
      });
      return;
    }

    const allEvents: CalendarEvent[] = [];
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    // Get from/to query params or default to today
    const from = req.query.from ? new Date(req.query.from as string) : now;
    const to = req.query.to ? new Date(req.query.to as string) : endOfDay;

    for (const account of accounts) {
      try {
        const oauth2Client = getOAuth2Client();
        oauth2Client.setCredentials({
          access_token: account.access_token,
          refresh_token: account.refresh_token,
        });

        // Refresh token if needed
        const tokenInfo = await oauth2Client.getAccessToken();
        if (tokenInfo.token !== account.access_token) {
          // Token was refreshed, update database
          db.prepare(`
            UPDATE calendar_accounts SET access_token = ? WHERE id = ?
          `).run(tokenInfo.token, account.id);
        }

        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

        const response = await calendar.events.list({
          calendarId: 'primary',
          timeMin: from.toISOString(),
          timeMax: to.toISOString(),
          singleEvents: true,
          orderBy: 'startTime',
          maxResults: 50,
        });

        const events = response.data.items || [];

        for (const event of events) {
          allEvents.push({
            id: event.id || '',
            accountId: account.id,
            title: event.summary || 'Untitled',
            description: event.description,
            location: event.location,
            start: event.start?.dateTime || event.start?.date || '',
            end: event.end?.dateTime || event.end?.date || '',
            allDay: !event.start?.dateTime,
            recurring: !!event.recurringEventId,
            color: account.color,
          });
        }
      } catch (error) {
        logger.error({ err: error, accountId: account.id }, 'Failed to fetch calendar events');
        // Continue with other accounts even if one fails
      }
    }

    // Sort all events by start time
    allEvents.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

    res.json({
      success: true,
      data: allEvents,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/calendar/sync - Trigger manual sync
router.post('/sync', async (_req, res, next) => {
  try {
    // Just invalidate and refetch will happen on next request
    res.json({
      success: true,
      message: 'Sync triggered',
    });
  } catch (error) {
    next(error);
  }
});

export { router as calendarRoutes };
