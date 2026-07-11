import { Request, Response } from 'express';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  subject: z.string().min(1).max(300),
  message: z.string().min(1).max(2000),
});

export async function submitContact(req: Request, res: Response) {
  const data = contactSchema.parse(req.body);
  console.log('Contact form submission:', data);
  res.status(200).json({ message: 'Message received. We will get back to you within 24 hours.' });
}
