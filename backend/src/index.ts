import 'dotenv/config';
import path from 'path';
import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import supabase from './db/supabase';

import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import skillsRoutes from './routes/skills';
import gigRoutes from './routes/gigs';
import applicationRoutes from './routes/applications';
import dashboardRoutes from './routes/dashboard';
import notificationRoutes from './routes/notifications';
import teamRoutes from './routes/teams';
import internshipRoutes from './routes/internships';
import searchRoutes from './routes/search';
import savedRoutes from './routes/saved';
import adminRoutes from './routes/admin';
import uploadRoutes from './routes/upload';
import reviewsRoutes from './routes/reviews';
import messageRoutes from './routes/messages';

const requiredEnvVars = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing environment variable: ${envVar}`);
    process.exit(1);
  }
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET', 'POST'] } });
app.set('io', io);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/', (_req, res) => res.json({ success: true, message: 'SkillConnect API Running' }));

app.get('/api/health/db', async (_req, res) => {
  try {
    const { error } = await supabase.from('profiles').select('*').limit(1);
    if (error) throw error;
    res.json({ success: true, database: 'Connected' });
  } catch {
    res.status(500).json({ success: false, database: 'Disconnected' });
  }
});

app.get('/socket.io.js', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'node_modules', 'socket.io', 'client-dist', 'socket.io.min.js'));
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/messages', messageRoutes);

const onlineUsers: Record<string, string> = {};

io.on('connection', (socket) => {
  console.log(`🔌 User Connected: ${socket.id}`);

  socket.on('join', (userId: string) => {
    socket.join(userId);
    onlineUsers[userId] = socket.id;
    io.emit('online_users', Object.keys(onlineUsers));
    console.log(`🟢 User ${userId} Online`);
  });

  socket.on('send_message', (data: { receiver_id: string }) => {
    io.to(data.receiver_id).emit('receive_message', data);
  });

  socket.on('typing', (data: { receiver_id: string }) => {
    io.to(data.receiver_id).emit('user_typing');
  });

  socket.on('stop_typing', (data: { receiver_id: string }) => {
    io.to(data.receiver_id).emit('user_stop_typing');
  });

  socket.on('disconnect', () => {
    const userId = Object.keys(onlineUsers).find(id => onlineUsers[id] === socket.id);
    if (userId) {
      delete onlineUsers[userId];
      io.emit('online_users', Object.keys(onlineUsers));
      console.log(`🔴 User ${userId} Offline`);
    }
  });
});

app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log('=================================');
  console.log(`🚀 SkillConnect API Started`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('=================================');
});
