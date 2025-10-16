import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { otpVerificationSchema, insertLeadSchema } from "@shared/schema";
import multer from "multer";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Ensure uploads directory exists
  const uploadsDir = join(process.cwd(), 'uploads');
  await mkdir(uploadsDir, { recursive: true });

  // Serve uploaded files
  app.use('/uploads', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    next();
  });
  app.use('/uploads', express.static(uploadsDir));

  // Send OTP (mock implementation)
  app.post('/api/otp/send', async (req, res) => {
    try {
      const { mobile } = req.body;
      
      if (!mobile || !/^\d{10}$/.test(mobile)) {
        return res.status(400).json({ error: 'Invalid mobile number' });
      }

      // Mock OTP - in production, integrate with SMS service
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      storage.storeOTP(mobile, otp);

      console.log(`[OTP] Sent to ${mobile}: ${otp}`);
      
      res.json({ success: true, message: 'OTP sent successfully' });
    } catch (error) {
      console.error('OTP send error:', error);
      res.status(500).json({ error: 'Failed to send OTP' });
    }
  });

  // Verify OTP
  app.post('/api/otp/verify', async (req, res) => {
    try {
      const result = otpVerificationSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors[0].message });
      }

      const { mobile, otp } = result.data;
      const isValid = storage.verifyOTP(mobile, otp);

      if (isValid) {
        res.json({ success: true, verified: true });
      } else {
        res.status(400).json({ error: 'Invalid or expired OTP' });
      }
    } catch (error) {
      console.error('OTP verify error:', error);
      res.status(500).json({ error: 'Failed to verify OTP' });
    }
  });

  // Upload image
  app.post('/api/upload', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const fileExt = req.file.mimetype.split('/')[1];
      const filename = `${randomUUID()}.${fileExt}`;
      const filepath = join(uploadsDir, filename);

      await writeFile(filepath, req.file.buffer);

      const url = `/uploads/${filename}`;
      res.json({ success: true, url });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Failed to upload file' });
    }
  });

  // Submit lead form
  app.post('/api/leads', async (req, res) => {
    try {
      const result = insertLeadSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors[0].message });
      }

      // Create lead in storage
      const lead = await storage.createLead(result.data);

      // Send to webhook if configured
      const webhookUrl = process.env.WEBHOOK_URL;
      if (webhookUrl) {
        try {
          const payload = {
            full_name: lead.fullName,
            mobile: lead.mobile,
            otp_verified: lead.otpVerified,
            salon_name: lead.salonName,
            google_maps_url: lead.googleMapsUrl || '',
            city: lead.city,
            pincode: lead.pincode,
            address: lead.address || '',
            menu_card_url: lead.menuCardUrl,
            gallery_urls: lead.galleryUrls,
            source: lead.source,
            client_ts: lead.createdAt.toISOString(),
            user_agent: lead.userAgent || '',
            consent: lead.consent,
          };

          const webhookResponse = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          });

          console.log('[Webhook] Response:', webhookResponse.status);
        } catch (webhookError) {
          console.error('[Webhook] Error:', webhookError);
          // Continue even if webhook fails
        }
      }

      res.json({ success: true, leadId: lead.id });
    } catch (error) {
      console.error('Lead submission error:', error);
      res.status(500).json({ error: 'Failed to submit lead' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
