import express from 'express';
import type { Request, Response } from 'express';
import { DEFAULT_STORE_SETTINGS } from './db.ts';
import { getMailConfigStatus, sendEnquiryEmails } from './mailer.ts';
import {
  countUrls,
  createAdminToken,
  createRateLimiter,
  extractBearerToken,
  hashPassword,
  isSafeHttpUrl,
  isValidEmail,
  isValidPhone,
  requireAdminAuth,
  sanitizeText,
  verifyAdminToken,
  verifyConstantTime,
  verifyPassword,
} from './security.ts';
import {
  claimAdminHash,
  deleteEnquiry,
  getAdminHash,
  getDatabaseStatus,
  getEffectiveStoreSettings,
  getEnquiryById,
  insertEnquiry,
  listEnquiries,
  saveStoreSettings,
  updateEnquiryEmailStatus,
  updateEnquiryStatus,
} from './storage.ts';
import type { EnquiryStatus } from './storage.ts';

export function createApiApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  const contactLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 5,
    message:
      'Too many enquiry submissions from this address. Please wait a few minutes or reach us directly via WhatsApp.',
  });

  const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
    message:
      'Too many authentication attempts. Please wait 15 minutes before retrying.',
  });

  app.get('/api/health', async (_req: Request, res: Response) => {
    const dbStatus = await getDatabaseStatus();
    res.json({
      ok: true,
      databaseBackend: dbStatus.backend,
      supabaseTableReady: dbStatus.supabase.tableReady,
    });
  });

  app.get('/api/public-config', async (_req: Request, res: Response) => {
    try {
      const settings = await getEffectiveStoreSettings();
      const mapsKeyConfigured = Boolean(
        process.env.VITE_GOOGLE_MAPS_API_KEY?.trim()
      );
      const cleanWhatsapp = settings.whatsappNumber.replace(/\D/g, '');

      res.json({
        phone: settings.phone,
        whatsappNumber: cleanWhatsapp,
        email: settings.email,
        address: settings.address,
        lat: settings.lat ? Number(settings.lat) : null,
        lng: settings.lng ? Number(settings.lng) : null,
        hours: settings.hours,
        instagramUrl: settings.instagramUrl,
        facebookUrl: settings.facebookUrl,
        status: {
          whatsappConfigured: cleanWhatsapp.length >= 7,
          addressConfigured: Boolean(settings.address),
          coordinatesConfigured:
            Boolean(settings.lat && settings.lng) &&
            Number.isFinite(Number(settings.lat)) &&
            Number.isFinite(Number(settings.lng)),
          mapsKeyConfigured,
        },
      });
    } catch (err) {
      console.error('Failed to load public config:', err);
      res.status(500).json({ error: 'Unable to load store configuration.' });
    }
  });

  app.post('/api/contact', contactLimiter, async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;

    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Invalid submission detected.' });
      return;
    }

    if (typeof body.formLoadedAt === 'number') {
      const elapsedMs = Date.now() - body.formLoadedAt;
      if (elapsedMs >= 0 && elapsedMs < 1200) {
        res.status(400).json({
          error: 'Please take a moment to review your message before submitting.',
        });
        return;
      }
    }

    const fullName = sanitizeText(body.fullName, 120);
    const email = sanitizeText(body.email, 254).toLowerCase();
    const phone = sanitizeText(body.phone, 25);
    const subject = sanitizeText(body.subject, 160);
    const message = sanitizeText(body.message, 2500, true);

    const fieldErrors: Record<string, string> = {};

    if (!fullName || fullName.length < 2) {
      fieldErrors.fullName =
        'Please enter your full name (at least 2 characters).';
    }
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidPhone(phone)) {
      fieldErrors.phone = 'Please enter a valid phone number (7–15 digits).';
    }
    if (!subject || subject.length < 3) {
      fieldErrors.subject =
        'Please enter an enquiry subject (at least 3 characters).';
    }
    if (!message || message.length < 10) {
      fieldErrors.message = 'Please enter a message of at least 10 characters.';
    } else if (countUrls(message) > 3) {
      fieldErrors.message = 'Please limit links in your enquiry message.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please review the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    try {
      const enquiry = await insertEnquiry({
        fullName,
        email,
        phone,
        subject,
        message,
        ipAddress: req.ip || '',
      });

      const mailResult = await sendEnquiryEmails(enquiry);
      await updateEnquiryEmailStatus(
        enquiry.id,
        mailResult.customerStatus,
        mailResult.ownerStatus
      );

      res.status(201).json({
        success: true,
        enquiryId: enquiry.id,
        referenceCode: `VF-${String(enquiry.id).padStart(4, '0')}`,
        emailStatus: {
          customer: mailResult.customerStatus,
          owner: mailResult.ownerStatus,
        },
      });
    } catch (err) {
      console.error('Failed to process contact enquiry:', err);
      res.status(503).json({
        error:
          'Unable to save your enquiry to the database right now. Please verify database tables and credentials.',
      });
    }
  });

  app.get('/api/admin/auth-status', async (req: Request, res: Response) => {
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const dbHash = await getAdminHash();
    const mode = envPass ? 'env' : dbHash ? 'claimed' : 'unclaimed';
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifyAdminToken(token));

    res.json({ mode, authenticated });
  });

  app.post(
    '/api/admin/setup',
    authLimiter,
    async (req: Request, res: Response) => {
      if (process.env.ADMIN_PASSWORD?.trim()) {
        res.status(403).json({
          error: 'Admin password is already configured via environment secrets.',
        });
        return;
      }

      if (await getAdminHash()) {
        res.status(409).json({
          error: 'Admin password has already been claimed. Please sign in.',
        });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({
          error: 'Choose a strong password between 8 and 128 characters.',
        });
        return;
      }

      const hashed = hashPassword(password);
      const claimed = await claimAdminHash(hashed);
      if (!claimed) {
        res.status(409).json({
          error: 'Admin password has already been claimed. Please sign in.',
        });
        return;
      }

      const token = createAdminToken();
      res.status(201).json({ token });
    }
  );

  app.post(
    '/api/admin/login',
    authLimiter,
    async (req: Request, res: Response) => {
      const body = (req.body || {}) as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';

      if (!password) {
        res.status(400).json({ error: 'Password is required.' });
        return;
      }

      const envPass = process.env.ADMIN_PASSWORD?.trim();
      let isValid = false;

      if (envPass) {
        isValid = verifyConstantTime(password, envPass);
      } else {
        const dbHash = await getAdminHash();
        if (!dbHash) {
          res.status(400).json({
            error:
              'Admin access has not been initialized yet. Set up your admin password first.',
          });
          return;
        }
        isValid = verifyPassword(password, dbHash);
      }

      if (!isValid) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }

      const token = createAdminToken();
      res.json({ token });
    }
  );

  app.get(
    '/api/admin/enquiries',
    requireAdminAuth,
    async (req: Request, res: Response) => {
      try {
        const search =
          typeof req.query.q === 'string' ? req.query.q : undefined;
        const rawStatus =
          typeof req.query.status === 'string' ? req.query.status : 'all';
        const statusFilter: 'all' | EnquiryStatus =
          rawStatus === 'pending' || rawStatus === 'resolved'
            ? rawStatus
            : 'all';

        const [result, mailStatus, settings, dbStatus] = await Promise.all([
          listEnquiries(search, statusFilter),
          getMailConfigStatus(),
          getEffectiveStoreSettings(),
          getDatabaseStatus(),
        ]);

        res.json({
          enquiries: result.items,
          counts: result.counts,
          settings,
          envLocks: {
            phone: Boolean(process.env.BUSINESS_PHONE?.trim()),
            whatsappNumber: Boolean(
              process.env.BUSINESS_WHATSAPP_NUMBER?.trim()
            ),
            email: Boolean(process.env.BUSINESS_EMAIL?.trim()),
            address: Boolean(process.env.BUSINESS_ADDRESS?.trim()),
            lat: Boolean(process.env.BUSINESS_LAT?.trim()),
            lng: Boolean(process.env.BUSINESS_LNG?.trim()),
            hours: Boolean(process.env.BUSINESS_HOURS?.trim()),
            instagramUrl: Boolean(process.env.BUSINESS_INSTAGRAM_URL?.trim()),
            facebookUrl: Boolean(process.env.BUSINESS_FACEBOOK_URL?.trim()),
          },
          systemStatus: {
            databaseConnected: true,
            databaseBackend: dbStatus.backend,
            databaseFile: dbStatus.databaseLabel,
            supabase: dbStatus.supabase,
            smtpConfigured: mailStatus.smtpConfigured,
            ownerEmailConfigured: mailStatus.ownerEmailConfigured,
            whatsappConfigured:
              settings.whatsappNumber.replace(/\D/g, '').length >= 7,
            addressConfigured: Boolean(settings.address),
          },
        });
      } catch (err) {
        console.error('Failed to load admin enquiries:', err);
        res.status(503).json({
          error:
            'Unable to load enquiries from database. If using Supabase, ensure supabase/schema.sql has been executed.',
        });
      }
    }
  );

  app.get(
    '/api/admin/enquiries/:id',
    requireAdminAuth,
    async (req: Request, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid enquiry ID.' });
        return;
      }

      try {
        const record = await getEnquiryById(id);
        if (!record) {
          res.status(404).json({ error: 'Enquiry not found.' });
          return;
        }

        res.json({ enquiry: record });
      } catch (err) {
        console.error('Failed to load enquiry details:', err);
        res.status(500).json({ error: 'Unable to load enquiry details.' });
      }
    }
  );

  app.patch(
    '/api/admin/enquiries/:id',
    requireAdminAuth,
    async (req: Request, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid enquiry ID.' });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
      const status = body.status;
      if (status !== 'pending' && status !== 'resolved') {
        res
          .status(400)
          .json({ error: 'Status must be "pending" or "resolved".' });
        return;
      }

      try {
        const updated = await updateEnquiryStatus(id, status);
        if (!updated) {
          res.status(404).json({ error: 'Enquiry not found.' });
          return;
        }

        res.json({ enquiry: updated });
      } catch (err) {
        console.error('Failed to update enquiry status:', err);
        res.status(500).json({ error: 'Unable to update enquiry status.' });
      }
    }
  );

  app.delete(
    '/api/admin/enquiries/:id',
    requireAdminAuth,
    async (req: Request, res: Response) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid enquiry ID.' });
        return;
      }

      try {
        const deleted = await deleteEnquiry(id);
        if (!deleted) {
          res.status(404).json({ error: 'Enquiry not found.' });
          return;
        }

        res.json({ deleted: true });
      } catch (err) {
        console.error('Failed to delete enquiry:', err);
        res.status(500).json({ error: 'Unable to delete enquiry.' });
      }
    }
  );

  app.put(
    '/api/admin/settings',
    requireAdminAuth,
    async (req: Request, res: Response) => {
      const body = (req.body || {}) as Record<string, unknown>;
      const phone = sanitizeText(body.phone, 40);
      const whatsappNumber = sanitizeText(body.whatsappNumber, 25).replace(
        /\D/g,
        ''
      );
      const email = sanitizeText(body.email, 254);
      const address = sanitizeText(body.address, 300);
      const lat = sanitizeText(body.lat, 32);
      const lng = sanitizeText(body.lng, 32);
      const hours = sanitizeText(body.hours, 160);
      const instagramUrl = sanitizeText(body.instagramUrl, 300);
      const facebookUrl = sanitizeText(body.facebookUrl, 300);

      if (email && !isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid business email.' });
        return;
      }
      if (phone && !isValidPhone(phone)) {
        res.status(400).json({ error: 'Please enter a valid phone number.' });
        return;
      }
      if (
        whatsappNumber &&
        (whatsappNumber.length < 7 || whatsappNumber.length > 15)
      ) {
        res.status(400).json({
          error: 'WhatsApp number should include country code (7–15 digits).',
        });
        return;
      }
      if (
        (lat && !Number.isFinite(Number(lat))) ||
        (lng && !Number.isFinite(Number(lng)))
      ) {
        res
          .status(400)
          .json({ error: 'Latitude and longitude must be valid numbers.' });
        return;
      }
      if (!isSafeHttpUrl(instagramUrl) || !isSafeHttpUrl(facebookUrl)) {
        res.status(400).json({
          error: 'Social media URLs must start with http:// or https://.',
        });
        return;
      }

      try {
        const saved = await saveStoreSettings({
          phone,
          whatsappNumber,
          email,
          address,
          lat,
          lng,
          hours,
          instagramUrl: instagramUrl || DEFAULT_STORE_SETTINGS.instagramUrl,
          facebookUrl: facebookUrl || DEFAULT_STORE_SETTINGS.facebookUrl,
        });

        res.json({ settings: saved });
      } catch (err) {
        console.error('Failed to save store settings:', err);
        res.status(500).json({ error: 'Unable to save store settings.' });
      }
    }
  );

  return app;
}
